"""Rehearse scheduled cleanup on a new private PostgreSQL volume."""

import os
import subprocess
import tempfile
from pathlib import Path
from uuid import uuid4

from fixtures import ROOT, inputs

SEED = """
import django
django.setup()
from datetime import timedelta
from uuid import uuid4
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.utils.timezone import now
from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import Tasting
from tea.features.wheels.models import WheelVersion

user = User.objects.create_user("synthetic")
tea = Tea.objects.create(owner=user, type=TeaType.objects.create(name="test"), name="A")
for age in (31, 1, None):
    Tasting.objects.create(
        tea=tea, owner=user, draft_id=uuid4(), wheel=WheelVersion.objects.first(),
        started_at=now(), tracking=False, fingerprint="a" * 64,
        deleted_at=now() - timedelta(days=age) if age else None,
        entry_version=uuid4() if age else None,
    )
for age in (1, -1):
    Session.objects.create(
        session_key=str(age), session_data="", expire_date=now() + timedelta(days=age)
    )
"""


def check_managed_settings(image, folder):
    """Load production settings without a network or any serving secrets."""
    check = """
import os
from pathlib import Path
from config.production import DATABASES

db = DATABASES["default"]
assert db["NAME"] == "tea" and db["USER"] == "tea_runtime"
assert db["HOST"] == os.environ["TEA_NEON_HOST"]
assert db["OPTIONS"]["sslmode"] == "verify-full"
assert db["CONN_MAX_AGE"] == 0
assert db["PASSWORD"] == Path("/run/secrets/RUNTIME_PASSWORD").read_text()
"""
    check += Path(__file__).with_name("check_signer.py").read_text()
    subprocess.run(
        [
            "docker",
            "run",
            "--rm",
            "--network=none",
            "--read-only",
            "-v",
            f"{folder / 'RUNTIME_PASSWORD'}:/run/secrets/RUNTIME_PASSWORD:ro",
            "-e",
            "DJANGO_SETTINGS_MODULE=config.production",
            "-e",
            "TEA_JOB=retention",
            "-e",
            "PUBLIC_ORIGIN=https://tea.example.test",
            "-e",
            "TEA_DATABASE=neon",
            "-e",
            "TEA_NEON_HOST=ep-synthetic-d27.eu-central-1.aws.neon.tech",
            image,
            "python",
            "-c",
            check,
        ],
        check=True,
        capture_output=True,
    )


def rehearse(folder):
    if not __debug__:
        raise RuntimeError("Enable assertions for the retention drill")
    project = "tt9ret-" + uuid4().hex[:12]
    env = {
        k: v
        for k, v in os.environ.items()
        if k in {"HOME", "PATH", "USER", "TMPDIR"} or k.startswith("DOCKER_")
    }
    env.update({k: str(v) for k, v in inputs(folder).items()})
    env.update(
        INPUT_DIR=str(folder), TEA_TARGET=project, PUBLIC_HOST="tea.example.test"
    )
    base = ["docker", "compose", "--env-file", os.devnull]

    def compose(*args, source=None):
        return subprocess.run(
            [*base, "-p", project, "-f", "compose.production.yaml", *args],
            input=source,
            cwd=ROOT,
            env=env,
            check=True,
            capture_output=True,
            text=True,
        ).stdout.strip()

    def sql(statement):
        return compose(
            "exec",
            "-T",
            "db",
            "psql",
            "-U",
            "tea_bootstrap",
            "-d",
            "tea",
            "-v",
            "ON_ERROR_STOP=1",
            "-Atc",
            statement,
        )

    def job(action, *options, fail=False):
        result = subprocess.run(
            [
                *base,
                "-f",
                "deployment/retention/compose.yaml",
                "run",
                "--rm",
                "--no-deps",
                "-T",
                *options,
                "retention",
                action,
            ],
            cwd=ROOT,
            env=env,
            capture_output=True,
            text=True,
            stdin=subprocess.DEVNULL,
        )
        if fail:
            assert result.returncode and "Retention job failed." in result.stderr
            assert "Traceback" not in result.stderr and not result.stdout
        else:
            result.check_returncode()
        return result.stdout.strip()

    run = ("run", "--rm", "--no-deps", "-T")
    try:
        compose("build", "api")
        env["TEA_BACKEND_IMAGE"] = subprocess.check_output(
            ["docker", "image", "inspect", "-f", "{{.Id}}", project + "-api"],
            env=env,
            text=True,
        ).strip()
        check_managed_settings(env["TEA_BACKEND_IMAGE"], folder)
        compose("up", "--no-build", "-d", "--wait", "db")
        compose(*run, "provision")
        compose(*run, "migrate")
        compose(*run, "api", "python", "-", source=SEED)
        assert job("preview") == "0"
        sql(
            "UPDATE django_migrations SET applied=now()-interval '31 days' "
            "WHERE app='tea' AND name='0015_retention'"
        )
        assert job("preview") == "1"
        job("purge", fail=True)
        job("expire", "-e", "TEA_JOB=migrate", fail=True)
        for value in (
            "BOOTSTRAP_PASSWORD=synthetic",
            "RUNTIME_PASSWORD=synthetic",
            "BACKUP_PASSWORD=synthetic",
            "TEA_INPUT_RUNTIME_PASSWORD=synthetic",
            "TEA_INPUT_GITHUB_SECRET=synthetic",
            "TEA_SECRET_SOURCE=lightsail",
        ):
            job("expire", "-e", value, fail=True)
        job(
            "expire",
            "-v",
            f"{folder / 'RUNTIME_PASSWORD'}:/run/secrets/BACKUP_PASSWORD:ro",
            fail=True,
        )
        job("expire", "-e", "DJANGO_SETTINGS_MODULE=config.settings", fail=True)
        sql("GRANT UPDATE ON django_migrations TO tea_runtime")
        job("expire", fail=True)
        sql("REVOKE UPDATE ON django_migrations FROM tea_runtime")
        sql(
            "INSERT INTO tea_recoveryposition (id, committed, delivered) VALUES (1,1,0)"
        )
        job("expire", fail=True)
        assert sql("SELECT count(*) FROM tea_tasting") == "3"
        job("sessions")
        assert sql("SELECT session_key FROM django_session") == "1"
        sql("DELETE FROM tea_recoveryposition")
        for head, count in (("0", "1"), ("1", "0")):
            job("sessions")
            assert job("deliver") == head
            assert job("expire") == f"{head}\n{count}"
            assert sql("SELECT count(*) FROM tea_tasting") == "2"
            assert (
                sql("SELECT count(*) FROM tea_tasting WHERE deleted_at IS NULL") == "1"
            )
            assert sql("SELECT count(*) FROM tea_purgedreceipt") == "1"
            assert (
                sql(
                    "SELECT committed=delivered AND delivered=1 "
                    "FROM tea_recoveryposition"
                )
                == "t"
            )
            assert sql("SELECT session_key FROM django_session") == "1"
    finally:
        compose("down", "--volumes", "--rmi", "local")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        rehearse(Path(directory).resolve())
    print("Restricted scheduled cleanup and fail-closed checks passed.")
