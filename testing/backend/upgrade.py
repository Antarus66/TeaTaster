"""Check changes in both directions on disposable copies."""

import json
import subprocess
import sys
from pathlib import Path

import compatibility


def probe(stack, action, state=None):
    program = Path(__file__).with_name("upgrade_probe.py").read_text()
    return json.loads(stack.python(program + f"\nmain({action!r},{state!r})\n"))


def clone(source, destination):
    # Never accept a database URL from outside this run.
    dump = source.compose(
        "exec", "-T", "db", "pg_dump", "-U", "tea", "--no-owner", "tea"
    )
    destination.compose(
        "exec",
        "-T",
        "db",
        "psql",
        "-X",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "tea",
        "tea",
        stdin=dump,
    )


def compare(first, second):
    if path := compatibility.changed_path(first, second, "upgrade"):
        raise ValueError(f"Populated installation differs at {path}.")


def check(root):
    with (
        compatibility.original(root) as original,
        compatibility.fresh_stack(original) as before,
        compatibility.fresh_stack(root) as candidate,
    ):
        before.manage("migrate", "--noinput")
        before.manage("seed_wheel")
        state = probe(before, "populate")
        baseline = probe(before, "read", state)
        clone(before, candidate)
        compare(baseline, probe(candidate, "read", state))
        print(
            "Original data, sessions, links, draft, cursor and model inventory match."
        )
        updated = probe(candidate, "write", state)
        assert updated["http"]["detail"]["rating"] == 5
        with compatibility.fresh_stack(original) as rollback:
            clone(candidate, rollback)
            compare(updated, probe(rollback, "read", state))
            print("Original code read the candidate writes without migrations.")
        return {key: len(rows) for key, rows in updated["inventory"]["rows"].items()}


if __name__ == "__main__":
    try:
        counts = check(Path(__file__).resolve().parents[2])
    except subprocess.SubprocessError as error:
        # Keep database output and signed state out of the report.
        sys.exit(f"Check the disposable database ({type(error).__name__}).")
    print("Matching row counts after rollback", counts)
