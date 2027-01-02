"""Run every local verification check with a shared host budget."""

import argparse
from dataclasses import asdict, replace
from datetime import datetime, timezone
import fcntl
import glob
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import time
from uuid import uuid4

from budget import Budget
from contracts import Job, Reservation, validate_results
from evidence import TARGET_SECONDS, check_api_pair, clean_revision, elapsed_report
from scheduler import run_jobs
from sensors import AdaptiveLimits, Limits, sample

HERE = Path(__file__).resolve().parent
DOCKER = frozenset(
    {
        "privacy",
        "backend-normal",
        "backend-strict",
        "backend-upgrade",
        "linux-browser-image",
        "linux-boards",
        "journey-1",
        "journey-2",
        "free-journey",
        "api-on",
        "api-off",
        "postgres-pull",
        "backend-image",
        "managed-tls",
        "managed-roles",
        "offline-recovery",
        "restore-privacy",
        "retention",
        "rehearsal",
        "images",
    }
)
EXTRA_DEPS = {
    "audit": ("npm-ci",),
    "frontend-build": ("frontend-source", "storybook-build"),
    "frontend-unit": ("frontend-source",),
    "privacy": ("chromium-install",),
    "journey-2": ("chromium-install",),
    "journey-1": ("chromium-install", "journey-2"),
    "free-journey": ("chromium-install",),
    "linux-browser-image": ("npm-ci",),
}
IMAGE_OUTPUTS = {
    "backend-image": "backend_image",
    "linux-browser-image": "browser_image",
}


def plan(serial):
    with (HERE / "inventory.json").open() as source:
        inventory = json.load(source)
    if inventory["version"] != 1:
        raise ValueError("Unsupported check inventory")
    jobs = []
    for row in inventory["jobs"]:
        fields = {key: value for key, value in row.items() if key != "details"}
        for field in ("argv", "requires", "resources", "outputs"):
            fields[field] = tuple(fields[field])
        job = Job(**fields)
        deps = (*job.requires, *EXTRA_DEPS.get(job.id, ()))
        if serial and jobs:
            deps = (*deps, jobs[-1].id)
        jobs.append(replace(job, requires=tuple(dict.fromkeys(deps))))
    return tuple(jobs)


class Admission:
    def __init__(self, budget, root, run_id, serial, revision):
        self.budget = budget
        self.root = root
        self.run_id = run_id
        self.serial = serial
        self.revision = revision
        self.profile = AdaptiveLimits()
        self.limits = Limits("serial", 1, 1, 1)
        self.sample_time = float("-inf")
        self.requested = {}
        self.admitted = set()
        self.last_progress = time.monotonic()
        self.samples = []
        self.pid = os.getpid()
        self.owner_start = subprocess.check_output(
            ["ps", "-p", str(self.pid), "-o", "lstart="],
            text=True,
        ).strip()

    def acquire(self, job):
        now = time.monotonic()
        if now - self.sample_time >= 5:
            observed = sample(self.root)
            self.samples.append(asdict(observed))
            self.limits = self.profile.update(observed, now)
            if self.serial and self.limits.slots:
                self.limits = Limits("serial", 1, 1, 1)
            self.sample_time = now
        if not self.admitted and now - self.last_progress > 900:
            raise TimeoutError(f"Capacity unavailable for {job.id}")
        if self.limits.slots == 0:
            return False
        resources = [name for name in job.resources if name != "commit-image-tags"]
        if job.id == "images":
            resources.append("commit-image-tags:" + self.revision)
        if job.id in DOCKER:
            resources.append("docker-heavy")
        elif job.id != "storybook-test":
            resources.append("class:host")
        slots = 1
        if not self.serial and job.id in {
            "frontend-unit",
            "frontend-source",
            "frontend-build",
            "storybook-build",
            *DOCKER,
        }:
            slots = min(3, self.limits.slots)
        if job.id == "storybook-test":
            resources.append("class:storybook")
            slots = min(4, self.limits.storybook)
        claim = Reservation(
            self.run_id,
            job.id,
            self.pid,
            self.owner_start,
            slots,
            tuple(resources),
        )
        old = self.requested.get(job.id)
        if old is not None and old != claim:
            self.budget.release(old)
        self.requested[job.id] = claim
        if self.budget.request(claim, self.limits):
            self.admitted.add(job.id)
            self.last_progress = now
            return True
        return False

    def workers(self, job):
        slots = self.requested[job.id].slots
        if job.id in {
            "storybook-test",
            "frontend-unit",
            "journey-1",
            "journey-2",
            "frontend-source",
            "frontend-build",
            "api-on",
            "api-off",
        }:
            return slots
        return 1

    def release(self, job):
        self.budget.release(self.requested.pop(job.id))
        self.admitted.remove(job.id)
        self.last_progress = time.monotonic()

    def remove_queued(self):
        for name, claim in self.requested.items():
            if name not in self.admitted:
                self.budget.release(claim)


def resolved_job(job, root, images, count, serial):
    replacements = {"root": str(root), **images}
    args = []
    for arg in job.argv:
        for key, value in replacements.items():
            arg = arg.replace("{" + key + "}", value)
        if arg == ".github/workflows/*.yml":
            args.extend(sorted(glob.glob(arg, root_dir=root)))
        else:
            args.append(arg)
    env = dict(job.env)
    if job.id in {
        "frontend-source",
        "frontend-unit",
        "frontend-build",
        "api-on",
        "api-off",
    }:
        env["VITEST_MAX_WORKERS"] = str(count)
    if job.id in {"frontend-unit", "storybook-test"}:
        args.extend(
            (
                "--",
                f"--{'maxWorkers' if job.id == 'frontend-unit' else 'workers'}={count}",
            )
        )
    if job.id in {"journey-1", "journey-2"}:
        env["TEA_LOCAL_JOURNEY_WORKERS"] = str(1 if serial else count)
    for logical in job.outputs:
        if logical.startswith("frontend/") and not logical.endswith("storybook-static"):
            (root / logical.split("#")[0]).unlink(missing_ok=True)
    return replace(job, argv=tuple(args), env=env)


def collector(root, run_dir, logs, images, revision):
    def collect(job):
        for logical in job.outputs:
            if logical.startswith("run:"):
                output = (logs / (job.id + ".log")).read_text().strip().splitlines()
                value = output[-1] if output else ""
                if not re.fullmatch(r"sha256:[0-9a-f]{64}", value):
                    raise ValueError(f"Missing image ID for {job.id}")
                images[IMAGE_OUTPUTS[job.id]] = value
                continue
            if logical == "GITHUB_OUTPUT:eligible":
                path = run_dir / "github-output"
                if not path.is_file() or path.read_text().splitlines() not in (
                    ["eligible=true"],
                    ["eligible=false"],
                ):
                    raise ValueError("Missing or invalid image eligibility result")
                continue
            if logical.startswith("RUNNER_TEMP/"):
                path = run_dir / logical.removeprefix("RUNNER_TEMP/")
            else:
                path = root / logical.split("#")[0]
            if path.is_dir() and logical == "frontend/storybook-static":
                path = path / "index.json"
            if not path.is_file():
                raise ValueError(f"Missing output for {job.id}")
            content = json.loads(path.read_text())
            if job.id in {"api-on", "api-off"}:
                if content.get("revision") != revision:
                    raise ValueError("Wrong API report revision")
                evidence = run_dir / f"{job.id}.json"
                evidence.touch(mode=0o600, exist_ok=False)
                shutil.copyfile(path, evidence)
                if job.id == "api-off":
                    enabled = json.loads((run_dir / "api-on.json").read_text())
                    check_api_pair(
                        enabled, content, content, datetime.now(timezone.utc)
                    )
        return job.outputs

    return collect


def summarize(jobs, results):
    """Report the longest completed dependency path and each check group."""
    completed = {result.job_id: result for result in results}
    paths = {}
    groups = {}
    for job in jobs:
        groups.setdefault(job.group, {"passed": 0, "required": 0})["required"] += 1
        if job.id in completed:
            groups[job.group]["passed"] += 1
    for result in results:
        job = next(item for item in jobs if item.id == result.job_id)
        duration, path = max(
            (paths[name] for name in job.requires),
            default=(0.0, []),
        )
        paths[job.id] = (duration + result.duration_seconds, [*path, job.id])
    duration, path = max(paths.values(), default=(0.0, []))
    return {"groups": groups, "critical_path": path, "critical_path_seconds": duration}


def run(root, serial):
    started = time.monotonic()
    revision = subprocess.check_output(
        ["git", "rev-parse", "HEAD"], cwd=root, text=True
    ).strip()
    run_id = str(uuid4().int)
    budget = Budget()
    lock = hashlib.sha256(os.fsencode(root)).hexdigest()
    lock_path = budget.directory / ("worktree-" + lock + ".lock")
    fd = os.open(lock_path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    with os.fdopen(fd):
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        clean_revision(root, revision)
        print(f"Checking {revision}", flush=True)
        return execute(root, serial, budget, run_id, revision, started)


def execute(root, serial, budget, run_id, revision, started):
    reports = budget.directory / "reports"
    reports.mkdir(mode=0o700, exist_ok=True)
    report = Path(tempfile.mkdtemp(prefix=run_id + "-", dir=reports))
    logs = report / "logs"
    admission = Admission(budget, root, run_id, serial, revision)
    jobs = plan(serial)
    results = ()
    completed = []
    passed = False

    def record(result):
        completed.append(result)
        print(f"Passed {result.job_id} ({result.duration_seconds:.1f}s)", flush=True)

    try:
        with tempfile.TemporaryDirectory(prefix="tea-local-pr-") as folder:
            run_dir = Path(folder)
            env = dict(
                os.environ,
                NEXT_PUBLIC_API_VALIDATION="strict",
                NEXT_TELEMETRY_DISABLED="1",
                OPENSPEC_TELEMETRY="0",
                GITHUB_EVENT_NAME="local",
                GITHUB_REF_PROTECTED="false",
                GITHUB_SHA=revision,
                GITHUB_RUN_ID=str(os.getpid()),
                GITHUB_RUN_ATTEMPT="1",
                RUNNER_TEMP=folder,
                GITHUB_OUTPUT=str(run_dir / "github-output"),
            )
            images = {}
            results = run_jobs(
                jobs,
                frozenset(job.id for job in jobs),
                root=root,
                run_id=run_id,
                revision=revision,
                budget=admission,
                logs=logs,
                base_env=env,
                workers=admission.workers,
                prepare=lambda job: resolved_job(
                    job,
                    root,
                    images,
                    admission.workers(job),
                    serial,
                ),
                collect=collector(root, run_dir, logs, images, revision),
                drain=True,
                retain_after_stop=lambda job: job.id in DOCKER,
                on_result=record,
                poll=0.25,
            )
            validate_results(jobs, results, run_id, revision)
        clean_revision(root, revision)
        passed = True
    finally:
        admission.remove_queued()
        timing = elapsed_report(started, time.monotonic(), passed)
        data = {
            **timing,
            **summarize(jobs, completed),
            "revision": revision,
            "run_id": run_id,
            "jobs": [asdict(result) for result in completed],
            "samples": admission.samples,
        }
        (report / "summary.json").write_text(json.dumps(data, indent=2) + "\n")
        print(f"Verification report: {report / 'summary.json'}", flush=True)
        target = "met" if timing["target_met"] else "not met"
        print(f"Elapsed: {timing['seconds']:.1f}s ({TARGET_SECONDS}s target {target})", flush=True)
    print(f"All six local checks passed for {revision}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--serial", action="store_true", help="Run the same checks in order"
    )
    args = parser.parse_args()
    try:
        run(Path.cwd().resolve(), args.serial)
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError) as error:
        parser.exit(1, f"Local verification failed: {error}\n")


if __name__ == "__main__":
    main()
