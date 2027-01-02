"""Run independent verification jobs with an injected capacity manager."""

import os
import signal
import subprocess
import time
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Protocol

from contracts import Job, Result, validate_plan


class Budget(Protocol):
    """Provide nonblocking resource claims for a running job."""

    def acquire(self, job: Job) -> bool: ...

    def release(self, job: Job) -> None: ...


@dataclass
class Running:
    job: Job
    process: subprocess.Popen
    started: float
    output: object
    worker_count: int


class SchedulerError(RuntimeError):
    """A check, cleanup, or scheduler invariant failed."""


def _stop(process: subprocess.Popen, grace: float = 3.0) -> None:
    """Terminate the process group before its capacity is released."""
    try:
        os.killpg(process.pid, signal.SIGTERM)
    except ProcessLookupError:
        pass
    try:
        process.wait(timeout=grace)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(process.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        process.wait(timeout=grace)
    try:
        os.killpg(process.pid, 0)
    except ProcessLookupError:
        return
    raise SchedulerError("Process group still exists after termination")


def run_jobs(
    jobs: tuple[Job, ...],
    expected: frozenset[str],
    *,
    root: Path,
    run_id: str,
    revision: str,
    budget: Budget,
    logs: Path,
    base_env: dict[str, str],
    workers: Callable[[Job], int],
    collect: Callable[[Job], tuple[str, ...]],
    prepare: Callable[[Job], Job] = lambda job: job,
    drain: bool = False,
    retain_after_stop: Callable[[Job], bool] = lambda _: False,
    on_result: Callable[[Result], None] = lambda _: None,
    poll: float = 0.05,
    clock: Callable[[], float] = time.monotonic,
    pause: Callable[[float], None] = time.sleep,
) -> tuple[Result, ...]:
    """Run a DAG. Stop new jobs when any process or evidence check fails.

    The caller owns clean Git checks, signal handling, and final report creation.
    `collect` must check and preserve the current run's outputs before returning.
    """
    validate_plan(jobs, expected)
    if poll <= 0 or not run_id or not revision:
        raise ValueError("Invalid run settings")
    root = root.resolve(strict=True)
    logs.mkdir(mode=0o700, parents=True, exist_ok=True)
    if logs.stat().st_mode & 0o077:
        raise ValueError("Log directory must be private")
    pending = {job.id: job for job in jobs}
    waiting_since = {job.id: clock() for job in jobs}
    active: dict[str, Running] = {}
    done: dict[str, Result] = {}
    depth = {job.id: 0 for job in jobs}
    for _ in jobs:
        for job in jobs:
            for dependency in job.requires:
                depth[dependency] = max(depth[dependency], depth[job.id] + 1)
    previous = {}
    interrupts: list[int] = []
    if threading.current_thread() is threading.main_thread():

        def interrupt(signum, _frame):
            interrupts.append(signum)

        for sig in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
            previous[sig] = signal.signal(sig, interrupt)
    failure = None
    try:
        while pending or active:
            if interrupts:
                failure = InterruptedError(f"Received signal {interrupts[0]}")
                if not drain or len(interrupts) > 1:
                    raise failure
                pending.clear()
            for name, run in tuple(active.items()):
                code = run.process.poll()
                if code is None:
                    continue
                run.output.close()
                del active[name]
                release_safe = True
                try:
                    try:
                        os.killpg(run.process.pid, 0)
                    except ProcessLookupError:
                        pass
                    else:
                        release_safe = False
                        _stop(run.process)
                        release_safe = True
                        raise SchedulerError(f"Job {name} left active descendants")
                    if code != 0:
                        raise SchedulerError(f"Job {name} failed with status {code}")
                    evidence = collect(run.job)
                    if set(run.job.outputs) - set(evidence):
                        raise SchedulerError(f"Job {name} lacks required evidence")
                    ended = clock()
                    done[name] = Result(
                        run_id,
                        revision,
                        name,
                        "passed",
                        run.started - waiting_since[name],
                        ended - run.started,
                        run.worker_count,
                        evidence,
                    )
                    on_result(done[name])
                except Exception as exc:
                    if not drain:
                        raise
                    failure = failure or exc
                    pending.clear()
                finally:
                    if release_safe:
                        budget.release(run.job)
            ready = [job for job in pending.values() if set(job.requires) <= set(done)]
            for job in sorted(ready, key=lambda job: -depth[job.id]):
                if interrupts:
                    break
                acquired = False
                try:
                    acquired = budget.acquire(job)
                    if not acquired:
                        continue
                    command = prepare(job)
                    if any(c in job.id for c in "/\\\x00"):
                        raise ValueError("Invalid job ID")
                    cwd = (root / job.cwd).resolve(strict=True)
                    if not cwd.is_relative_to(root):
                        raise ValueError("Job directory escapes worktree")
                    if any("{" in value or "}" in value for value in command.argv):
                        raise ValueError("Job contains unresolved placeholders")
                    count = workers(job)
                    if count < 1:
                        raise ValueError("Invalid worker count")
                    fd = os.open(
                        logs / (job.id + ".log"),
                        os.O_CREAT | os.O_EXCL | os.O_WRONLY,
                        0o600,
                    )
                    output = os.fdopen(fd, "wb")
                    try:
                        process = subprocess.Popen(
                            command.argv,
                            cwd=cwd,
                            env={**base_env, **command.env},
                            stdout=output,
                            stderr=subprocess.STDOUT,
                            stdin=subprocess.DEVNULL,
                            start_new_session=True,
                        )
                    except BaseException:
                        output.close()
                        raise
                    active[job.id] = Running(job, process, clock(), output, count)
                    del pending[job.id]
                except Exception as exc:
                    if acquired:
                        budget.release(job)
                    if not drain:
                        raise
                    failure = failure or exc
                    pending.clear()
                    break
            if active or pending:
                pause(poll)
    finally:
        errors = []
        for run in active.values():
            try:
                _stop(run.process)
                run.output.close()
                if not retain_after_stop(run.job):
                    budget.release(run.job)
            except Exception as exc:
                errors.append(exc)
        for sig, handler in previous.items():
            signal.signal(sig, handler)
        if errors:
            raise SchedulerError("Unable to stop and release all jobs") from errors[0]
    if failure:
        raise failure
    return tuple(done[job.id] for job in jobs)
