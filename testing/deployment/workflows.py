"""Keep untrusted code out of privileged Actions jobs."""

import re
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
    if (
        set(events) != {"pull_request", "merge_group", "push"}
        or events["push"] != {"branches": ["main"]}
        or events["pull_request"]
        != {"types": ["opened", "reopened", "synchronize", "ready_for_review"]}
    ):
        raise ValueError("CI must run on every change")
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


def pin(step):
    if "uses" in step and not re.fullmatch(
        r"[a-zA-Z0-9._/-]+@[0-9a-f]{40}", step["uses"]
    ):
        raise ValueError("Pin actions to a full SHA")


def privileged(flows):
    recovery_permissions = {"contents": "read", "id-token": "write"}
    release_permissions = recovery_permissions | {"actions": "read"}
    for name in ("prepare", "deploy", "recovery"):
        backup = name == "recovery"
        target = "protected-recovery" if backup else "protected-release"
        (job,) = flows[name]["jobs"].values()
        if (
            job.get("uses") != f"./.github/workflows/{target}.yml"
            or "secrets" in job
            or job.get("permissions")
            != (recovery_permissions if backup else release_permissions)
        ):
            raise ValueError("Unexpected caller privileges")
    for name in ("protected-release", "recovery"):
        if flows[name]["concurrency"] != {
            "group": "tea-production",
            "cancel-in-progress": "false",
        }:
            raise ValueError("Maintenance must be serialized")
    dispatch = flows["protected-release"]["jobs"]["dispatch"]
    if (
        dispatch["permissions"] != release_permissions
        or dispatch["environment"]
        != "${{ inputs.action == 'prepare' && 'tea-prepare' || 'tea-admission' }}"
        or any("checkout" in step.get("uses", "") for step in dispatch["steps"])
    ):
        raise ValueError("Unexpected controller invocation permissions")
    (worker,) = flows["protected-recovery"]["jobs"].values()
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
    for mutate in (
        lambda d: d["jobs"].pop("backend"),
        lambda d: d["jobs"]["production"].update(environment="production"),
        lambda d: d["permissions"].update({"id-token": "write"}),
        lambda d: d["jobs"]["production"]["steps"][-1].pop("if"),
        lambda d: d["on"].update(pull_request_target={}),
        lambda d: d["on"]["pull_request"].update(paths=["frontend/**"]),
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
    print("Workflow policy and fifteen denial cases passed")

    release = {}
    for name, triggers in {
        "prepare": {"workflow_dispatch"},
        "deploy": {"workflow_dispatch"},
        "protected-release": {"workflow_call"},
        "recovery": {"schedule", "workflow_dispatch"},
        "protected-recovery": {"workflow_call"},
    }.items():
        flow = yaml.load(
            (directory / (name + ".yml")).read_text(), Loader=yaml.BaseLoader
        )
        if set(flow["on"]) != triggers or flow["permissions"]:
            raise ValueError("Unexpected privileged workflow trigger or permissions")
        release[name] = flow
    privileged(release)
    condition = release["protected-recovery"]["jobs"]["recovery"]["if"]
    schedule = "vars.TEA_RECOVERY_SCHEDULE_ENABLED == 'true' && "
    for mutate in (
        lambda d: d["prepare"]["jobs"]["prepare"].update(secrets="inherit"),
        lambda d: d["recovery"]["concurrency"].update({"cancel-in-progress": "true"}),
        lambda d: d["protected-recovery"]["jobs"]["recovery"].update({"if": "true"}),
        lambda d: d["protected-recovery"]["jobs"]["recovery"]["steps"][-2]["env"].pop("TEA_SERVICE"),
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
            privileged(modified)
        except ValueError:
            continue
        raise SystemExit("Unsafe privileged workflow accepted")
    jobs = release["protected-release"]["jobs"]
    if set(jobs) != {"guard", "dispatch"} or jobs["dispatch"]["needs"] != "guard":
        raise ValueError("Guard missing")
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
    print("Release owner, dispatch, protection, recovery policy and summaries passed")
