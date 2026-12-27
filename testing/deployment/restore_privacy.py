"""Rehearse privacy recovery in two disposable stacks with no HTTP listeners."""
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from rehearse import Candidate, PROBE, VERIFY


def closed(stack):
    assert not stack.compose("ps", "-q", "--status", "running", "gateway", "web")
    stack.compose(*PROBE)
    stack.compose(*VERIFY)


def run_fixture(stack, mode, data=b""):
    source = Path(__file__).with_name("restore_fixture.py").read_text()
    try:
        return stack.compose("exec", "-T", "api", "python", "-c", source, mode, data=data)
    except subprocess.CalledProcessError as error:
        # Only synthetic inputs. Avoid printing the command, journal or dump.
        lines = [line for line in error.stderr.decode().splitlines() if 'File "<string>", line ' in line]
        location = lines[-1].strip() if lines else "see fixture setup"
        raise RuntimeError(f"Fixture failed during {mode} at {location}") from None


def replay(stack, position, *, fail=False):
    stack.compose("exec", "-T", "api", "python", "manage.py", "reconcile_removals",
                  "--isolated", "--watermark", str(position), fail=fail)
    closed(stack)


def exercise(source, target):
    assert source.name != target.name
    source.compose("build", "api")
    source.compose("up", "--no-build", "-d", "--wait", "api")
    closed(source)
    run_fixture(source, "seed")
    # Age only the synthetic migration in this new source database.
    source.sql("UPDATE django_migrations SET applied=now()-interval '31 days' "
               "WHERE app='tea' AND name='0015_retention'")
    run_fixture(source, "original")
    backup = source.launch("backup")
    run_fixture(source, "withdraw")
    for option, expected in [("--dry-run", b"1"), ("--apply", b"1"), ("--apply", b"0")]:
        result = source.compose("exec", "-T", "api", "python", "manage.py", "expire_trash", option)
        assert result.strip() == expected
    journal = run_fixture(source, "delivered")
    records = json.loads(journal)
    assert len(records) == 3
    print("Source withdrawal, account erasure and repeated expiry passed", flush=True)

    # Roll back only to a compatible binary. Source and target have independent
    # credentials and volumes. No gateway is ever started, even after replay.
    subprocess.run(["docker", "image", "tag", source.name + "-api", target.name + "-api"],
                   check=True)
    target.launch("restore", backup[:len(backup) // 2], fail=True)
    target.launch("restore", backup)
    target.launch("restore", backup, fail=True)
    target.compose("up", "--no-build", "-d", "--wait", "api")
    closed(target)
    run_fixture(target, "original")
    run_fixture(target, "copy", json.dumps(records[:-1]).encode())
    replay(target, len(records), fail=True)
    run_fixture(target, "original")
    print("Empty import, nonempty refusal and atomic failure on a missing event passed", flush=True)

    run_fixture(target, "copy", journal)
    for _ in range(2):
        replay(target, len(records))
        run_fixture(target, "recovered")
    replay(target, len(records) - 1, fail=True)
    run_fixture(target, "recovered")
    assert run_fixture(source, "delivered") == journal
    closed(source)
    print("Repeated replay, stale watermark denial and source isolation passed", flush=True)


def main():
    if not __debug__:
        raise SystemExit("Run this rehearsal without Python optimization")
    with TemporaryDirectory() as tmp:
        base = Path(tmp).resolve()
        source, target = Candidate(base), Candidate(base)
        try:
            exercise(source, target)
        finally:
            try:
                target.clean()
            finally:
                source.clean()


if __name__ == "__main__":
    main()
