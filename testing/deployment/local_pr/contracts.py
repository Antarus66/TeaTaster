"""Contracts for one local pull request verification run."""

from dataclasses import dataclass, field
from typing import Mapping


GROUPS = frozenset({"workflow", "backend", "frontend", "browser", "api", "recovery"})


@dataclass(frozen=True)
class Job:
    id: str
    group: str
    argv: tuple[str, ...]
    cwd: str = "."
    env: Mapping[str, str] = field(default_factory=dict)
    requires: tuple[str, ...] = ()
    resources: tuple[str, ...] = ()
    outputs: tuple[str, ...] = ()


@dataclass(frozen=True)
class Reservation:
    run_id: str
    job_id: str
    owner_pid: int
    owner_start: str
    slots: int
    resources: tuple[str, ...] = ()


@dataclass(frozen=True)
class BrowserBatch:
    run_id: str
    shard: str
    batch_id: str
    occurrences: tuple[str, ...]
    exclusive: bool
    report: str


@dataclass(frozen=True)
class Result:
    run_id: str
    revision: str
    job_id: str
    status: str
    queued_seconds: float
    duration_seconds: float
    workers: int
    evidence: tuple[str, ...] = ()


def validate_plan(jobs: tuple[Job, ...], expected_ids: frozenset[str]) -> None:
    """Reject missing work, duplicate writers, invalid dependencies and cycles."""
    by_id = {job.id: job for job in jobs}
    if len(by_id) != len(jobs) or set(by_id) != expected_ids:
        raise ValueError("Job inventory is incomplete or has duplicates")
    outputs: set[str] = set()
    for job in jobs:
        if not job.id or job.group not in GROUPS or not job.argv:
            raise ValueError("Invalid job")
        if len(set(job.requires)) != len(job.requires):
            raise ValueError("Duplicate dependency")
        if set(job.requires) - set(by_id):
            raise ValueError("Unknown dependency")
        if outputs.intersection(job.outputs) or len(set(job.outputs)) != len(
            job.outputs
        ):
            raise ValueError("Conflicting output")
        outputs.update(job.outputs)
    pending = set(by_id)
    while pending:
        ready = {name for name in pending if not (set(by_id[name].requires) & pending)}
        if not ready:
            raise ValueError("Cyclic dependencies")
        pending -= ready


def validate_results(
    jobs: tuple[Job, ...], results: tuple[Result, ...], run_id: str, revision: str
) -> None:
    """Accept only complete, successful results from the selected run and revision."""
    by_id = {result.job_id: result for result in results}
    if len(by_id) != len(results) or set(by_id) != {job.id for job in jobs}:
        raise ValueError("Result inventory is incomplete or has duplicates")
    for job in jobs:
        result = by_id[job.id]
        if (
            result.run_id != run_id
            or result.revision != revision
            or result.status != "passed"
            or result.workers < 1
            or result.queued_seconds < 0
            or result.duration_seconds < 0
        ):
            raise ValueError("Invalid result for " + job.id)
        if set(job.outputs) - set(result.evidence):
            raise ValueError("Missing evidence for " + job.id)
