"""Run the offline PostgreSQL release rehearsal with a locally built API image."""

import json
import re
import secrets
import subprocess
import sys
import time
from contextlib import ExitStack, contextmanager
from pathlib import Path

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import activity_probe, relay, setup_worker
from recovery import POSTGRES, checked, physical_restore, remove_container
from snapshot import capture, inventory

PROJECT = "tea69rehearsal"
LABEL = "com.docker.compose.project=" + PROJECT
DOCKER = [
    "docker",
    "run",
    "--pull=never",
    "--network=none",
    "--log-driver=none",
    "--label",
    LABEL,
]
PSQL = ["psql", "-XAtq", "-v", "ON_ERROR_STOP=1"]
VALUE = b"SELECT session_data FROM django_session WHERE session_key='fixture'"


@contextmanager
def cluster():
    name = PROJECT + "-" + secrets.token_hex(10)
    socket = name + "-socket"
    run = ["docker", "exec", "-i", "-u", "postgres", name]
    with ExitStack() as cleanup:
        checked(["docker", "volume", "create", "--label", LABEL, socket])
        cleanup.callback(checked, ["docker", "volume", "rm", socket])
        cleanup.callback(remove_container, name)
        checked(
            [
                *DOCKER,
                "-d",
                "--name",
                name,
                "-v",
                socket + ":/var/run/postgresql",
                "-e",
                "POSTGRES_HOST_AUTH_METHOD=trust",
                POSTGRES,
                "-c",
                "listen_addresses=",
                "-c",
                "log_min_error_statement=panic",
            ]
        )
        for _ in range(60):
            try:
                if checked(run + ["cat", "/proc/1/comm"]).strip() == b"postgres":
                    checked(run + ["pg_isready"])
                    break
            except subprocess.CalledProcessError:
                pass
            time.sleep(1)
        else:
            raise RuntimeError("Private PostgreSQL startup failed")
        sql = run + PSQL + ["-d", "postgres"]
        assert (
            checked(sql, b"SELECT count(*) FROM pg_tables WHERE schemaname='public'")
            == b"0\n"
        )
        yield run, sql, socket


def worker(image, socket, marker, phase):
    source = Path(__file__).with_name
    # Combine only reviewed local sources. Skip their standalone entry points.
    program = "\n".join(
        [
            "__name__ = 'fixture'",
            source("role_fixture.py").read_text(),
            setup_worker.SHIM,
            f"ACTIVITY = {activity_probe.ACTIVITY!r}",
            source("rehearsal_fixture.py").read_text(),
        ]
    )
    name = PROJECT + "-worker-" + secrets.token_hex(10)
    try:
        result = checked(
            [
                *DOCKER,
                "-i",
                "--name",
                name,
                "--read-only",
                "--cap-drop=ALL",
                "--security-opt=no-new-privileges",
                "--user=65534:65534",
                "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777",
                "-v",
                socket + ":/var/run/postgresql:ro",
                "--entrypoint=python",
                image,
                "-c",
                program,
            ],
            json.dumps([marker, phase]).encode(),
            timeout=180,
        )
        assert result.endswith(b"verified\n")
    finally:
        remove_container(name)


def verify_drain(sql):
    # The two locations and scheduler are synthetic. Database activity is real.
    request = {"issued": int(time.time()) - 1, "challenge": secrets.token_hex(16)}
    writers = (
        checked(
            sql,
            b"""
        SELECT pid FROM pg_stat_activity WHERE datname='tea'
        AND usename IN ('tea_runtime', 'tea_migrate', 'tea_owner')
    """,
        )
        .decode()
        .splitlines()
    )
    sites = {"one": 503, "two": 503}
    row = {
        "request": relay.digest(request),
        "version": "fixture",
        "observed": int(time.time()),
        "database": "tea",
        "locations": sites,
        "active_writers": writers,
        "running_jobs": [],
    }
    relay.check_drain(request, "fixture", row, list(sites), "tea")
    assert (
        checked(sql, b"SELECT rolcanlogin FROM pg_roles WHERE rolname='tea_runtime'")
        == b"f\n"
    )


def rehearse(image):
    if not __debug__ or not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
        raise ValueError("Use normal Python and a full local backend image ID")
    start = time.monotonic()
    with cluster() as (run, sql, socket):
        marker = secrets.token_hex(24)
        checked(
            sql,
            f"""
            CREATE ROLE tea_owner LOGIN CREATEROLE NOSUPERUSER;
            CREATE DATABASE tea OWNER tea_owner;
            ALTER DATABASE tea SET fixture.rehearsal TO '{marker}';
        """.encode(),
        )
        worker(image, socket, marker, "prepare")
        verify_drain(sql)
        snapshot = capture(
            run + PSQL + ["-U", "tea_backup", "-d", "tea"],
            run + ["pg_dump", "-U", "tea_backup", "-d", "tea"],
        )
        verify_drain(sql)
        worker(image, socket, marker, "upgrade")
        source = run + PSQL + ["-d", "tea"]
        assert checked(source, VALUE) == b"newer\n"
        restore_start = time.monotonic()
        with cluster() as (target, reader, _):
            checked(
                reader,
                b"CREATE ROLE drill LOGIN; GRANT CREATE ON SCHEMA public TO drill;",
            )
            physical_restore(target, reader, snapshot.archive)
            assert inventory(reader, b"SET ROLE drill;\n") == (
                snapshot.counts,
                snapshot.migrations,
            )
            assert checked(reader, VALUE) == b"before\n"
            assert checked(source, VALUE) == b"newer\n"
            restored = time.monotonic() - restore_start
    print(
        f"PostgreSQL 17 rehearsal passed in {time.monotonic() - start:.1f}s"
        f" including isolated restore in {restored:.1f}s"
    )


if __name__ == "__main__":
    try:
        rehearse(*sys.argv[1:])
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
        raise SystemExit("PostgreSQL rehearsal failed or timed out") from None
