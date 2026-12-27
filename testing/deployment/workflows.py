"""Keep untrusted code out of privileged Actions jobs."""

import re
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
        "journeys": {
            "bash testing/deployment/journeys.sh",
            "cd frontend && node ../testing/deployment/free-journey.cjs",
        },
        "production": {
            'python3 -B testing/deployment/managed_tls.py "$image"',
            "python3 -B testing/deployment/restore_privacy.py",
            "python3 -B testing/deployment/rehearse_retention.py",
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
        lambda d: d["jobs"]["production"]["steps"][-3].update({"if": "false"}),
    ):
        modified = deepcopy(ci)
        mutate(modified)
        try:
            check(modified)
        except ValueError:
            continue
        raise SystemExit("Unsafe workflow accepted")
    print("Workflow policy and eight denial cases passed")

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
    for name in ("prepare", "deploy"):
        (job,) = release[name]["jobs"].values()
        if job["uses"] != "./.github/workflows/protected-release.yml":
            raise ValueError("Manual dispatch bypasses the common guard")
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
    print("Release owner, dispatch, protection and recovery policy passed")
