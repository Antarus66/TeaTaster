"""Check local run identity and preserve API mode evidence."""

import json
import os
import subprocess
from datetime import datetime, timezone
from pathlib import Path


TARGET_SECONDS = 600


class EvidenceError(ValueError):
    """The available evidence cannot establish a successful run."""


def clean_revision(root: Path, expected: str) -> None:
    """Reject tracked or untracked changes and a changed commit."""

    def git(*args: str) -> str:
        return subprocess.check_output(
            ["git", *args], cwd=root, text=True, stderr=subprocess.PIPE
        ).strip()

    if git("rev-parse", "HEAD") != expected or git("status", "--porcelain"):
        raise EvidenceError("Commit or worktree changed")


def _timestamp(value: str) -> datetime:
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if result.tzinfo is None:
            raise ValueError("Missing timezone")
        return result.astimezone(timezone.utc)
    except (TypeError, ValueError, AttributeError) as exc:
        raise EvidenceError("Invalid evidence timestamp") from exc


def check_api_pair(on: dict, off: dict, candidate: dict, now: datetime) -> None:
    """Check ordered, fresh reports for the same candidate and both flag modes.

    Existing JavaScript coverage and retired-route checks remain authoritative.
    This check does not replace those checks or the existing receipt writer.
    """
    if now.tzinfo is None or any(
        not candidate.get(k) for k in ("revision", "source", "input")
    ):
        raise EvidenceError("Invalid candidate or clock")
    now = now.astimezone(timezone.utc)
    for report, enabled in ((on, True), (off, False)):
        if not isinstance(report, dict):
            raise EvidenceError("Missing API report")
        if any(
            report.get(k) != candidate.get(k) for k in ("revision", "source", "input")
        ):
            raise EvidenceError("API candidate mismatch")
        if report.get("sessionProbe") is not enabled or report.get("unit") != "passed":
            raise EvidenceError("API mode or unit result mismatch")
        age = (now - _timestamp(report.get("checkedAt"))).total_seconds()
        if not 0 <= age < 1800:
            raise EvidenceError("API report is stale")
        if not isinstance(report.get("results"), list) or not report["results"]:
            raise EvidenceError("Missing API results")
        if not isinstance(report.get("retired"), list) or not report["retired"]:
            raise EvidenceError("Missing retired-route evidence")
    if _timestamp(on["checkedAt"]) > _timestamp(off["checkedAt"]):
        raise EvidenceError("API reports are out of order")


def elapsed_report(start: float, finish: float, checks_passed: bool) -> dict:
    """Keep the timing target separate from the check result."""
    seconds = finish - start
    if seconds < 0:
        raise ValueError("Clock moved backwards")
    return {
        "seconds": seconds,
        "checks_passed": checks_passed,
        "target_met": checks_passed and seconds <= TARGET_SECONDS,
    }


def write_report(path: Path, report: dict) -> None:
    """Write structured non-secret metadata to a new private file."""
    allowed = {"seconds", "checks_passed", "target_met"}
    if set(report) != allowed:
        raise EvidenceError("Report includes unsupported fields")
    descriptor = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    with os.fdopen(descriptor, "w") as output:
        json.dump(report, output)
        output.write("\n")
