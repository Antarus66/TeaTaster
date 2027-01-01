"""Keep untrusted code out of privileged Actions jobs."""

import re
from hashlib import sha256
import json
import subprocess
from copy import deepcopy
from pathlib import Path

import yaml


def check(document):
    required = {
        "architecture",
        "backend",
        "contract",
        "journeys",
        "policy",
        "production",
    }
    if document["permissions"] != {"contents": "read"}:
        raise ValueError("CI must be read only")
    events = document["on"]
    if events != {"push": {"branches": ["main"]}}:
        raise ValueError("Run full CI on each push to main")
    jobs = document["jobs"]
    if (
        set(jobs) != required | {"required"}
        or set(jobs["required"]["needs"]) != required
    ):
        raise ValueError("Missing check")
    if jobs["required"]["if"] != "always()":
        raise ValueError("Missing aggregate")
    for name, commands in {
        "architecture": {"npm run verify:output"},
        "policy": {
            "cd frontend && npm ci && npm run verify:source",
            "python3 -B testing/deployment/privacy.py",
        },
        "contract": {
            "bash testing/deployment/journeys.sh 1/2",
            "cd frontend && npm ci && TEA_TEST_FLAGS=on npm run api:verify",
            "node --test testing/transition/inventory.test.mjs testing/recovery/protection.test.mjs",
            "cd frontend && TEA_TEST_FLAGS=off npm run api:verify",
            "cd frontend && node ../testing/deployment/contract.mjs",
        },
        "journeys": {
            "node --test testing/deployment/free-wheel.test.cjs",
            "bash testing/deployment/journeys.sh 2/2",
            "cd frontend && node ../testing/deployment/free-journey.cjs",
        },
        "production": {
            'python3 -B testing/deployment/managed_tls.py "$image"',
            'python3 -B testing/deployment/managed_roles.py "$image"',
            'python3 -B testing/deployment/test_recovery.py --offline "$image"',
            "python3 -B testing/deployment/rehearse.py",
            "python3 -B testing/deployment/restore_privacy.py",
            "python3 -B testing/deployment/rehearse_retention.py",
            'exit "$failed"',
        },
    }.items():
        lines = {
            line.strip()
            for step in jobs[name]["steps"]
            if "if" not in step and "continue-on-error" not in step
            for line in step.get("run", "").splitlines()
        }
        if not commands <= lines:
            raise ValueError("Missing required launch check")
        if name == "production":
            for task in ("database", "retention", "recovery"):
                if not any(
                    line.startswith(f'wait "${task}" || {{ ')
                    and line.endswith("failed=1; }")
                    for line in lines
                ):
                    raise ValueError("Missing rehearsal result")
    for job in jobs.values():
        if {"permissions", "environment", "secrets", "uses"} & job.keys() or job[
            "runs-on"
        ] != "ubuntu-24.04":
            raise ValueError("Unsafe CI job")
        for step in job["steps"]:
            pin(step)
            if step.get("with", {}).get("path", "").endswith("tea-release/"):
                if (
                    step.get("if")
                    != "github.event_name == 'push' && github.ref == 'refs/heads/main' && steps.images.outputs.eligible == 'true'"
                ):
                    raise ValueError("PR releases are forbidden")


def check_pull_request(document):
    if document["permissions"] != {"contents": "read"}:
        raise ValueError("Pull request checks must be read only")
    events = document["on"]
    if set(events) != {"pull_request", "merge_group"} or events["pull_request"] != {
        "types": ["opened", "reopened", "synchronize", "ready_for_review"]
    }:
        raise ValueError("Pull request check must run for every pull request")
    jobs = document["jobs"]
    commands = {
        "smoke": "bash testing/deployment/pr-smoke.sh",
        "frontend-unit": "npm test",
        "backend-unit": "PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests",
    }
    if jobs.keys() != commands.keys() | {"required"}:
        raise ValueError("Unexpected pull request jobs")
    required = jobs["required"]
    if jobs["smoke"]["name"] != "Frontend architecture" or required["name"] != "Tea Taster CI":
        raise ValueError("Required status names changed")
    if required["if"] != "always()" or sorted(required["needs"]) != sorted(commands):
        raise ValueError("Require the smoke and both unit results")
    gate = required["steps"]
    if (
        len(gate) != 1
        or gate[0].get("env") != {"RESULTS": "${{ toJSON(needs) }}"}
        or gate[0].get("run", "").strip()
        != """echo "$RESULTS" | jq -e 'keys == ["backend-unit","frontend-unit","smoke"] and all(.[]; .result == "success")'"""
    ):
        raise ValueError("Any unsuccessful check must fail the required check")
    for name, command in commands.items():
        job = jobs[name]
        if {"if", "needs"} & job.keys():
            raise ValueError("Run all three checks in parallel")
        if job["steps"][-1].get("run") != command:
            raise ValueError(f"Missing test command in {name}")
    for job in jobs.values():
        if (
            {"permissions", "environment", "secrets", "uses", "continue-on-error"} & job.keys()
            or job["runs-on"] != "ubuntu-24.04"
        ):
            raise ValueError("Unsafe pull request job")
        for step in job["steps"]:
            if {"if", "continue-on-error"} & step.keys():
                raise ValueError("Every pull request step must pass")
            pin(step)
            if "uses" in step and step["uses"].split("@")[0] not in {
                "actions/checkout", "actions/setup-node", "actions/setup-python"
            }:
                raise ValueError("Unexpected pull request action")


def pin(step):
    if "uses" in step and not re.fullmatch(
        r"[a-zA-Z0-9._/-]+@[0-9a-f]{40}", step["uses"]
    ):
        raise ValueError("Pin actions to a full SHA")


OFF = (
    "(vars.TEA_RELEASE_ENABLED == '' || vars.TEA_RELEASE_ENABLED == 'false') && "
    "(vars.TEA_RECOVERY_ENABLED == '' || vars.TEA_RECOVERY_ENABLED == 'false') && "
    "(vars.TEA_RECOVERY_SCHEDULE_ENABLED == '' || vars.TEA_RECOVERY_SCHEDULE_ENABLED == 'false')"
)
IDENTITY_OWNER = (
    "github.event_name == 'workflow_dispatch' && github.run_attempt == 1 && "
    "github.repository == 'Antarus66/TeaTaster' && github.repository_id == '451509933' && "
    "github.repository_owner_id == '7629380' && github.ref == 'refs/heads/main' && "
    "github.ref_protected && github.actor_id == '7629380' && "
    "github.actor == 'Antarus66' && github.actor == github.triggering_actor"
)
CALLERS = {
    name: f"github.workflow_ref == 'Antarus66/TeaTaster/.github/workflows/{name}.yml@refs/heads/main'"
    for name in ("prepare", "deploy", "recovery")
}
RELEASE_OPERATIONS = (
    "(github.event_name == 'workflow_dispatch' && github.event.inputs.operation == 'release' && "
    "github.event.inputs.revision == '' && github.event.inputs.candidate == '' && "
    f"{CALLERS['deploy']} && inputs.revision == github.sha && "
    "((inputs.action == 'prepare' && inputs.maintenance && inputs.candidate == '') || "
    "((inputs.action == 'observe' || inputs.action == 'publish') && !inputs.maintenance && inputs.candidate != ''))) || "
    "(github.event_name == 'workflow_dispatch' && "
    "((inputs.action == 'prepare' && github.event.inputs.identity_only == 'false' && "
    "inputs.maintenance && github.event.inputs.maintenance == 'true') || "
    "((inputs.action == 'publish' || inputs.action == 'rollback') && "
    "inputs.action == github.event.inputs.operation && inputs.candidate != 'identity-only' && "
    "inputs.candidate == github.event.inputs.candidate)))"
)


def identity_callers(flows):
    prepare = flows["prepare"]
    deploy = flows["deploy"]
    recovery = flows["recovery"]
    selected = prepare["on"]["workflow_dispatch"]["inputs"]["identity_only"]
    if (
        {k: v for k, v in selected.items() if k != "description"}
        != {"type": "boolean", "required": "true", "default": "false"}
        or prepare["jobs"]["prepare"]["with"]
        != {
            "revision": "${{ inputs.revision }}",
            "maintenance": "${{ inputs.maintenance }}",
            "action": "${{ inputs.identity_only && 'check-prepare' || 'prepare' }}",
        }
        or deploy["jobs"]["admit"]["with"]
        != {
            "revision": "${{ inputs.revision }}",
            "candidate": "${{ inputs.candidate }}",
            "action": "${{ inputs.operation }}",
        }
    ):
        raise ValueError("Mismatched identity dispatch")
    for caller, choices in (
        (deploy, ["release", "publish", "rollback", "check-identity"]),
        (recovery, ["backup", "drill", "check-backup", "check-drill"]),
    ):
        operation = caller["on"]["workflow_dispatch"]["inputs"]["operation"]
        if operation["type"] != "choice" or operation["options"] != choices:
            raise ValueError("Unknown identity operation")
    titles = (
        (
            prepare,
            "inputs.identity_only && format('tea identity tea-prepare {0}', github.sha) || "
            "format('tea prepare {0} {1}', inputs.revision, inputs.maintenance && 'maintenance' || 'declined')",
        ),
        (
            deploy,
            "inputs.operation == 'release' && format('tea release {0}', github.sha) || "
            "inputs.operation == 'check-identity' && format('tea identity tea-admission {0}', github.sha) || "
            "format('tea {0} {1} {2}', inputs.operation, inputs.revision, inputs.candidate)",
        ),
        (
            recovery,
            "inputs.operation == 'check-backup' && format('tea identity tea-backup {0}', github.sha) || "
            "inputs.operation == 'check-drill' && format('tea identity tea-drill {0}', github.sha) || 'Protected recovery'",
        ),
    )
    for caller, expression in titles:
        if caller.get("run-name") != "${{ " + expression + " }}":
            raise ValueError("Ambiguous dispatch title")


def identity(flows, source):
    """Keep probes isolated even when repository and environment switches differ."""
    identity_callers(flows)
    if any("env" in flow or "defaults" in flow for flow in flows.values()):
        raise ValueError("Unexpected shared workflow environment")
    if not source.endswith(b"\n") or b"${{" in source:
        raise ValueError("Invalid inline probe")
    release = flows["protected-release"]["jobs"]
    recovery = flows["protected-recovery"]["jobs"]
    if (
        set(release) != {"guard", "dispatch", "identity"}
        or set(recovery) != {"recovery", "identity"}
        or release["guard"].get("if") != RELEASE_OPERATIONS
        or release["dispatch"].get("needs") != "guard"
        or "if" in release["dispatch"]
    ):
        raise ValueError("Operational jobs must exclude identity checks")
    cases = (
        (
            release,
            "${{ inputs.action == 'check-prepare' && 'tea-prepare' || 'tea-admission' }}",
            "inputs.revision == github.sha && github.event.inputs.revision == github.sha && "
            "inputs.maintenance == false && "
            f"(({CALLERS['prepare']} && inputs.action == 'check-prepare' && "
            "github.event.inputs.identity_only == 'true' && github.event.inputs.maintenance == 'false' && "
            "inputs.candidate == '') || "
            f"({CALLERS['deploy']} && inputs.action == 'check-identity' && "
            "github.event.inputs.operation == 'check-identity' && "
            "inputs.candidate == 'identity-only' && github.event.inputs.candidate == 'identity-only'))",
        ),
        (
            recovery,
            "${{ github.event.inputs.operation == 'check-drill' && 'tea-drill' || 'tea-backup' }}",
            CALLERS["recovery"]
            + " && (github.event.inputs.operation == 'check-backup' || "
            "github.event.inputs.operation == 'check-drill')",
        ),
    )
    for jobs, environment, operation in cases:
        expected = {
            "if": f"{IDENTITY_OWNER} && {OFF} && {operation}",
            "environment": environment,
            "runs-on": "ubuntu-24.04",
            "timeout-minutes": "5",
            "permissions": {"id-token": "write"},
            "steps": [
                {
                    "if": OFF,
                    "env": {
                        "TEA_ENVIRONMENT": environment,
                        "TEA_REGION": "${{ vars.TEA_REGION }}",
                        "TEA_AWS_ACCOUNT": "${{ vars.TEA_AWS_ACCOUNT }}",
                    },
                    "shell": "python3 -I {0}",
                    "run": source.decode(),
                }
            ],
        }
        if jobs["identity"] != expected:
            raise ValueError("Unreviewed identity job")


def identity_denials(flows, source):
    for name in ("protected-release", "protected-recovery"):
        for mutate in (
            lambda job: job.update({"if": "true"}),
            lambda job: job.update({"if": job["if"].replace(" && " + OFF, "")}),
            lambda job: job.update(
                {"if": job["if"].replace("workflow_dispatch", "push")}
            ),
            lambda job: job.update(
                {"if": job["if"].replace("refs/heads/main", "refs/heads/other")}
            ),
            lambda job: job.update(
                {"if": job["if"].replace("github.run_attempt == 1", "true")}
            ),
            lambda job: job.update(environment="tea-other"),
            lambda job: job["permissions"].update(contents="read"),
            lambda job: job["steps"].append({"uses": "actions/checkout@main"}),
            lambda job: job["steps"][0].pop("if"),
            lambda job: job["steps"][0]["env"].update(TOKEN="${{ secrets.TOKEN }}"),
            lambda job: job["steps"][0].update(shell="bash"),
            lambda job: job["steps"][0].update(run="pass\n"),
        ):
            modified = deepcopy(flows)
            mutate(modified[name]["jobs"]["identity"])
            try:
                identity(modified, source)
            except ValueError:
                continue
            raise ValueError("Unsafe identity check accepted")


def pinned_release(jobs):
    """Validate how the filters tested in test_pinned_workflow.py receive their inputs."""
    guard = jobs["guard"]["steps"][0]
    history, push, credentials, invoke = jobs["dispatch"]["steps"]
    revision = "${{ inputs.revision }}"
    reader = {"GH_TOKEN": "${{ github.token }}", "REVISION": revision}
    if (
        guard["env"]["REVISION"] != revision
        or '[[ "$REVISION" =~ ^[0-9a-f]{40}$ ]]' not in guard["run"]
        or 'test "$MAINTENANCE" = true' not in guard["run"]
        or "GITHUB_SHA" in guard["run"]
        or set(history) != {"name", "env", "run"}
        or set(push) != {"name", "env", "run", "if"}
        or push["if"] != "inputs.action == 'prepare'"
        or history["env"] != reader
        or push["env"] != reader
        or not credentials.get("uses", "").startswith(
            "aws-actions/configure-aws-credentials@"
        )
        or invoke["env"]["REVISION"] != revision
        or '--arg revision "$REVISION"' not in invoke["run"]
        or "--slurpfile ci ci.json" not in invoke["run"]
    ):
        raise ValueError("Missing or reordered release checks")
    ancestry = history["run"]
    build = push["run"]
    if (
        not all(
            script.startswith("set -euo pipefail\n") for script in (ancestry, build)
        )
        or 'gh api "$api/branches/main"' not in ancestry
        or 'gh api "$api/compare/$base...$head"' not in ancestry
        or 'if [[ "$base" == "$head" ]]; then return 0; fi' not in ancestry
        or ancestry.splitlines()[-2:]
        != [
            'require_ancestor "$REVISION" "$GITHUB_SHA"',
            'require_ancestor "$GITHUB_SHA" "$tip"',
        ]
        or "GITHUB_SHA" in build
        or 'frontend-architecture.yml/runs?branch=main&event=push&head_sha=$REVISION"'
        not in build
        or build.count('--arg sha "$REVISION"') != 3
        or build.count('--argjson run "$id"') != 2
        or any(
            f'gh api "$api/actions/runs/$id/{path}?per_page=100"' not in build
            for path in ("jobs", "artifacts")
        )
        or not build.rstrip().endswith('> "$RUNNER_TEMP/ci.json"')
    ):
        raise ValueError("Unpinned release evidence")



def one_click(flow, permissions):
    jobs = flow["jobs"]
    inputs = flow["on"]["workflow_dispatch"]["inputs"]
    stages = ("register", "close", "replace", "publish","restore","reopen")
    if (
        set(jobs) != {"admit", "eligible", *(name + "-release" for name in stages)}
        or inputs["operation"].get("default") != "release"
        or any(inputs[field].get("required") != "false" for field in ("revision", "candidate"))
        or jobs["admit"].get("if") != "inputs.operation != 'release'"
        or jobs["eligible"].get("if") != "inputs.operation == 'release'"
        or jobs["eligible"].get("permissions") != {"actions": "read"}
        or "head_sha=$GITHUB_SHA" not in jobs["eligible"]["steps"][-1]["run"]
    ):
        raise ValueError("Invalid one-click release selection")
    previous = "eligible"
    for stage in stages:
        name = stage + "-release"
        extra = {}
        if stage == "restore":
            previous = ["close-release", "replace-release", "publish-release"]
            extra["if"] = ("always() && !cancelled() && needs.close-release.result == 'success' && "
                           "(needs.replace-release.result == 'failure' || needs.publish-release.result == 'failure')")
        elif stage == "reopen":
            extra["if"] = "always() && !cancelled() && needs.restore-release.result == 'success'"
        if jobs[name] != {
            **extra,
            "needs": previous,
            "uses": "./.github/workflows/hosted-release.yml",
            "permissions": permissions,
            "with": {"stage": stage},
        }:
            raise ValueError("Invalid one-click release stage")
        previous = name


def hosted(flow):
    # Review the owner predicate, runner, checkout, code pin and credential
    # boundary together. Reject added steps and overrides anywhere in the job.
    reviewed = "708628bde9141661c116ccdfe1ceb435130229c5140fceec19dd0074033d2363"
    if sha256(json.dumps(flow, sort_keys=True).encode()).hexdigest() != reviewed:
        raise ValueError("Unreviewed privileged release workflow")


def privileged(flows, source):
    identity(flows, source)
    recovery_permissions = {"contents": "read", "id-token": "write"}
    release_permissions = recovery_permissions | {"actions": "read"}
    for name in ("prepare", "deploy", "recovery"):
        backup = name == "recovery"
        target = "protected-recovery" if backup else "protected-release"
        job = flows[name]["jobs"][{"deploy": "admit", "prepare": "prepare", "recovery": "recovery"}[name]]
        if (
            job.get("uses") != f"./.github/workflows/{target}.yml"
            or "secrets" in job
            or job.get("permissions")
            != (recovery_permissions if backup else release_permissions)
        ):
            raise ValueError("Unexpected caller privileges")
    for name in ("prepare", "deploy", "recovery"):
        if flows[name]["concurrency"] != {
            "group": "tea-production",
            "cancel-in-progress": "false",
        }:
            raise ValueError("Maintenance must be serialized")
    if "concurrency" in flows["protected-release"]:
        raise ValueError("Nested release stages would contend with their caller")
    one_click(flows["deploy"], release_permissions)
    hosted(flows["hosted-release"])
    dispatch = flows["protected-release"]["jobs"]["dispatch"]
    pinned_release(flows["protected-release"]["jobs"])
    if (
        dispatch["permissions"] != release_permissions
        or dispatch["environment"]
        != "${{ inputs.action == 'prepare' && 'tea-prepare' || 'tea-admission' }}"
        or any("checkout" in step.get("uses", "") for step in dispatch["steps"])
    ):
        raise ValueError("Unexpected controller invocation permissions")
    worker = flows["protected-recovery"]["jobs"]["recovery"]
    if (
        worker["permissions"] != recovery_permissions
        or worker["environment"]
        != "${{ (github.event.schedule == '17 4 1 * *' || github.event.inputs.operation == 'drill') && 'tea-drill' || 'tea-backup' }}"
        or worker["steps"][0]["with"].get("persist-credentials") != "false"
        or [v["cron"] for v in flows["recovery"]["on"]["schedule"]]
        != ["17 3 * * *", "17 4 1 * *"]
    ):
        raise ValueError("Unexpected recovery job")
    check = worker["steps"][-2]
    if check.get("run") != 'python3 -B deployment/recovery.py "$MODE"' or any(
        check["env"].get(key) != "${{ vars." + key + " }}"
        for key in ("TEA_SERVICE", "TEA_RELEASE_BUCKET", "TEA_AWS_ACCOUNT")
    ):
        raise ValueError("Missing recovery coordination target")
    # Match the full expression so a misplaced OR cannot bypass either switch.
    expected = (
        "github.repository == 'Antarus66/TeaTaster' && github.repository_id == '451509933' && "
        "github.repository_owner_id == '7629380' && github.ref == 'refs/heads/main' && "
        "github.workflow_ref == 'Antarus66/TeaTaster/.github/workflows/recovery.yml@refs/heads/main' && "
        "github.ref_protected && github.run_attempt == 1 && "
        "vars.TEA_RECOVERY_ENABLED == 'true' && "
        "((github.event_name == 'schedule' && vars.TEA_RECOVERY_SCHEDULE_ENABLED == 'true' && "
        "(github.event.schedule == '17 3 * * *' || github.event.schedule == '17 4 1 * *')) || "
        "(github.event_name == 'workflow_dispatch' && "
        "(github.event.inputs.operation == 'drill' || github.event.inputs.operation == 'backup') && "
        "github.actor_id == '7629380' && github.actor == github.triggering_actor && "
        "github.actor == 'Antarus66'))"
    )
    if worker["if"].strip() != expected:
        raise ValueError("Unexpected recovery authority")


def summary_checks(command):
    """Run only the output filter against synthetic replies. Never execute a workflow shell."""
    selector = command.rsplit('--arg run "$GITHUB_RUN_ID"', 1)[1].split("'")[1]
    revision, candidate = "a" * 40, "b" * 64
    pending = "private-recovery-pending"
    instructions = (
        "Keep public access closed",
        "Wait for this workflow to finish",
        "authorized backup",
        "independent attestation of the removal journal head",
        "authorized restore drill",
        "recovery monitor and alarm",
        "Request admission only after all four checks pass",
    )
    for action, state, checks, age in (
        ("prepare", "private", pending, None),
        ("prepare", "private", "private-ready", 0),
        ("prepare", "private", "private-ready", 14),
        ("rollback", "public", "admission-verified", 14),
        ("publish", "public", "admission-verified", 14),
        ("rollback", "public", "admission-verified", None),
        ("publish", "public", "admission-verified", None),
    ):
        result = dict(
            action=action,
            state=state,
            run="1",
            revision=revision,
            candidate=candidate,
            checks=checks,
            verified=True,
            migrations="verified",
            risk="single-node",
            rollback="c" * 64,
            within_plan=True,
            monthly_cents=1950,
            initial_cents=2700,
            backup_age_seconds=age,
            protected="never-print-this",
        )
        denied = [
            result | {"verified": False},
            result | {"state": "closed"},
            result | {"run": "7"},
            result | {"within_plan": False},
            result | {"backup_age_seconds": "unknown"},
            result | {"checks": "private-ready" if checks == pending else pending},
        ]
        if action == "prepare":
            denied.extend(
                [
                    result | {"state": "public"},
                    result | {"backup_age_seconds": 14 if age is None else None},
                    {k: v for k, v in result.items() if k != "backup_age_seconds"},
                ]
            )
        for reply in [result, *denied]:
            output = subprocess.run(
                [
                    "jq",
                    "-er",
                    "--arg",
                    "action",
                    action,
                    "--arg",
                    "revision",
                    revision,
                    "--arg",
                    "id",
                    "" if action == "prepare" else candidate,
                    "--arg",
                    "run",
                    "1",
                    selector,
                ],
                text=True,
                input=json.dumps(reply),
                capture_output=True,
                timeout=5,
            )
            if reply is not result:
                if output.returncode == 0 or output.stdout:
                    raise ValueError("Unsafe release summary")
            elif (
                output.returncode
                or "never-print-this" in output.stdout
                or candidate not in output.stdout
                or checks not in output.stdout
                or any(
                    (step in output.stdout) != (checks == pending)
                    for step in instructions
                )
                or ("### First install" in output.stdout) != (checks == pending)
            ):
                raise ValueError("Invalid owner summary")


if __name__ == "__main__":
    directory = Path(".github/workflows")
    for path in directory.glob("*.yml"):
        flow = yaml.load(path.read_text(), Loader=yaml.BaseLoader)
        for job in flow["jobs"].values():
            for step in job.get("steps", []):
                pin(step)
    ci = yaml.load(
        (directory / "frontend-architecture.yml").read_text(), Loader=yaml.BaseLoader
    )
    check(ci)
    smoke = yaml.load(
        (directory / "pull-request-smoke.yml").read_text(), Loader=yaml.BaseLoader
    )
    check_pull_request(smoke)
    for mutate in (
        lambda d: d["jobs"]["required"]["needs"].remove("backend-unit"),
        lambda d: d["jobs"]["frontend-unit"].update(needs=["smoke"]),
        lambda d: d["jobs"]["backend-unit"]["steps"].pop(),
        lambda d: d["jobs"]["required"]["steps"][0].update(run="true"),
        lambda d: d["on"].update(pull_request_target={}),
        lambda d: d["jobs"]["smoke"].update(permissions={"contents": "write"}),
        lambda d: d["jobs"]["smoke"].update({"if": "false"}),
        lambda d: d["jobs"]["smoke"]["steps"][-1].update({"continue-on-error": True}),
        lambda d: d["jobs"]["required"]["steps"][0].update({"if": "false"}),
        lambda d: d["jobs"]["smoke"]["steps"][0].update(
            uses="actions/upload-artifact@" + "a" * 40
        ),
    ):
        modified = deepcopy(smoke)
        mutate(modified)
        try:
            check_pull_request(modified)
        except ValueError:
            continue
        raise SystemExit("Unsafe pull request check accepted")
    for mutate in (
        lambda d: d["jobs"].pop("backend"),
        lambda d: d["jobs"]["production"].update(environment="production"),
        lambda d: d["permissions"].update({"id-token": "write"}),
        lambda d: d["jobs"]["production"]["steps"][-1].pop("if"),
        lambda d: d["on"].update(pull_request_target={}),
        lambda d: d["on"]["push"].update(paths=["frontend/**"]),
        lambda d: d["jobs"]["journeys"]["steps"].pop(),
        lambda d: d["jobs"]["journeys"]["steps"].pop(-3),
        lambda d: d["jobs"]["contract"]["steps"][-2].update(
            run="bash testing/deployment/journeys.sh 2/2"
        ),
        lambda d: d["jobs"]["journeys"]["steps"][-2].update({"if": "false"}),
        lambda d: d["jobs"]["policy"]["steps"].pop(),
        lambda d: d["jobs"]["policy"]["steps"].pop(-2),
        lambda d: d["jobs"]["architecture"]["steps"][-2].update(
            {"continue-on-error": "true"}
        ),
        lambda d: d["jobs"]["production"]["steps"][-3].update({"if": "false"}),
        lambda d: d["jobs"]["production"]["steps"][-3].update(
            run=ci["jobs"]["production"]["steps"][-3]["run"].replace(
                'wait "$recovery"', 'wait "$database"'
            )
        ),
    ):
        modified = deepcopy(ci)
        mutate(modified)
        try:
            check(modified)
        except ValueError:
            continue
        raise SystemExit("Unsafe workflow accepted")
    print("Workflow policy and denial cases passed")

    release = {}
    for name, triggers in {
        "prepare": {"workflow_dispatch"},
        "deploy": {"workflow_dispatch"},
        "protected-release": {"workflow_call"},
        "hosted-release": {"workflow_call"},
        "recovery": {"schedule", "workflow_dispatch"},
        "protected-recovery": {"workflow_call"},
    }.items():
        flow = yaml.load(
            (directory / (name + ".yml")).read_text(), Loader=yaml.BaseLoader
        )
        if set(flow["on"]) != triggers or flow["permissions"]:
            raise ValueError("Unexpected privileged workflow trigger or permissions")
        release[name] = flow
    source = Path("deployment/identity_probe.py").read_bytes()
    privileged(release, source)
    identity_denials(release, source)
    condition = release["protected-recovery"]["jobs"]["recovery"]["if"]
    schedule = "vars.TEA_RECOVERY_SCHEDULE_ENABLED == 'true' && "
    for mutate in (
        lambda d: d["prepare"]["jobs"]["prepare"].update(secrets="inherit"),
        lambda d: d["prepare"]["jobs"]["prepare"]["with"].update(action="prepare"),
        lambda d: d["deploy"]["jobs"]["admit"]["with"].update(action="publish"),
        lambda d: d["deploy"].update({"run-name": "tea publish"}),
        lambda d: d["hosted-release"]["jobs"]["run"].update({"if": "true"}),
        lambda d: d["hosted-release"]["jobs"]["run"].update(environment="tea-prepare"),
        lambda d: d["hosted-release"]["jobs"]["run"]["steps"].pop(1),
        lambda d: d["hosted-release"]["jobs"]["run"]["steps"][0]["with"].update(
            {"persist-credentials": "true"}
        ),
        lambda d: d["deploy"]["jobs"]["replace-release"]["with"].update(stage="publish"),
        lambda d: d["deploy"]["jobs"]["publish-release"].update(needs="prepare-release"),
        lambda d: d["deploy"]["jobs"]["publish-release"]["with"].update(
            candidate="${{ inputs.candidate }}"
        ),
        lambda d: d["recovery"]["on"]["workflow_dispatch"]["inputs"]["operation"][
            "options"
        ].pop(),
        lambda d: d["protected-release"]["jobs"]["guard"].update({"if": "true"}),
        lambda d: d["protected-release"]["jobs"]["dispatch"]["steps"][0].update(
            {"if": "false"}
        ),
        lambda d: d["protected-release"]["jobs"]["dispatch"]["steps"][1]["env"].update(
            REVISION="${{ github.sha }}"
        ),
        lambda d: d["protected-release"]["jobs"]["dispatch"]["steps"][1].update(
            run=d["protected-release"]["jobs"]["dispatch"]["steps"][1]["run"].replace(
                "head_sha=$REVISION", "head_sha=$GITHUB_SHA"
            )
        ),
        lambda d: d["protected-release"]["jobs"]["dispatch"].update({"if": "always()"}),
        lambda d: d["protected-recovery"].update(env={"TOKEN": "${{ secrets.TOKEN }}"}),
        lambda d: d["recovery"]["concurrency"].update({"cancel-in-progress": "true"}),
        lambda d: d["protected-recovery"]["jobs"]["recovery"].update({"if": "true"}),
        lambda d: d["protected-recovery"]["jobs"]["recovery"]["steps"][-2]["env"].pop(
            "TEA_SERVICE"
        ),
        lambda d: d["protected-recovery"]["jobs"]["recovery"].update(
            {"if": condition.replace(schedule, "")}
        ),
        lambda d: d["protected-recovery"]["jobs"]["recovery"].update(
            {"if": condition.replace(schedule, schedule.replace("&&", "||"))}
        ),
        lambda d: d["protected-recovery"]["jobs"]["recovery"].update(
            {"if": condition.replace("vars.TEA_RECOVERY_ENABLED == 'true' && ", "")}
        ),
        lambda d: d["protected-release"]["jobs"]["dispatch"].update(
            environment="tea-admission"
        ),
        lambda d: d["protected-recovery"]["jobs"]["recovery"]["permissions"].update(
            contents="write"
        ),
        lambda d: d["protected-release"]["jobs"]["dispatch"]["steps"].append(
            {"uses": "actions/checkout@main"}
        ),
    ):
        modified = deepcopy(release)
        mutate(modified)
        try:
            privileged(modified, source)
        except ValueError:
            continue
        raise SystemExit("Unsafe privileged workflow accepted")
    jobs = release["protected-release"]["jobs"]
    if jobs["guard"].get("permissions") or "environment" in jobs["guard"]:
        raise ValueError("Privileged guard")
    policy = jobs["guard"]["steps"][0]["env"]["AUTHORIZED"]
    for clause in (
        "github.ref_protected",
        "github.run_attempt == 1",
        "github.event_name == 'workflow_dispatch'",
        "github.actor_id == '7629380'",
        "github.repository_id == '451509933'",
        "github.repository_owner_id == '7629380'",
        "github.actor == github.triggering_actor",
        "github.ref == 'refs/heads/main'",
        "vars.TEA_RELEASE_ENABLED == 'true'",
    ):
        if clause not in policy or "||" in policy:
            raise ValueError("Owner control missing")
    summary_checks(jobs["dispatch"]["steps"][-1]["run"])
    print(
        "Identity isolation, release owner, dispatch, protection, recovery policy and summaries passed"
    )
