"""Run read-only Ruff checks on application and test code."""

import json
import subprocess
from pathlib import Path

from contracts import Finding, Stage, fingerprint


def _lint(root: Path, output: str):
    for issue in json.loads(output):
        path = Path(issue["filename"])
        line = issue["location"]["row"]
        end = issue["end_location"]["row"]
        # Import diagnostics can span a block. Match all affected lines.
        lines = path.read_bytes().splitlines(keepends=True)
        yield Finding(
            path.relative_to(root).as_posix(),
            issue["code"],
            issue["message"],
            fingerprint(b"".join(lines[line - 1 : end])),
            line,
        )


def _format(root: Path, output: str):
    # Stable Ruff 0.14.10 prints one line per file in quiet mode.
    for entry in output.splitlines():
        if not entry.startswith("Would reformat: "):
            raise ValueError("Unexpected Ruff output.")
        path = entry.removeprefix("Would reformat: ")
        yield Finding(
            path,
            "format",
            "Run Ruff format on this file.",
            fingerprint((root / path).read_bytes()),
        )


def _stage(root, name, args, parse):
    command = [
        "ruff",
        *args,
        "--config",
        "backend/pyproject.toml",
        "--no-cache",
        "--quiet",
        "backend",
        "testing/backend",
    ]
    try:
        result = subprocess.run(command, cwd=root, capture_output=True, text=True)
    except OSError:
        return Stage(
            name, "blocked", ("Install testing/backend/requirements-dev.txt.",)
        )

    if result.returncode not in (0, 1) or result.stderr:
        # Never pass source snippets or local paths through the report.
        message = (
            "Check the Ruff version, configuration and source syntax. "
            f"Run {' '.join(command)} to inspect the error locally."
        )
        return Stage(name, "blocked", (message,))

    try:
        findings = tuple(
            sorted(parse(root, result.stdout), key=lambda item: item.order)
        )
        if bool(result.returncode) != bool(findings):
            raise ValueError("Inconsistent Ruff exit code.")
    except (ValueError, KeyError, TypeError, OSError):
        return Stage(name, "blocked", ("Cannot read the Ruff report or its inputs.",))
    return Stage(name, "fail" if findings else "pass", findings=findings)


def check(root: Path) -> list[Stage]:
    """Run both checks even if one fails."""
    return [
        _stage(root, "lint", ["check", "--no-fix", "--output-format=json"], _lint),
        _stage(root, "format", ["format", "--check"], _format),
    ]
