"""Run one authenticated setup request on a disposable, dedicated Linux host."""

from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import time

HOME = Path("/run/tea-setup")
IMAGE = r"sha256:[a-f0-9]{64}"
MIGRATE = {"MIGRATE_PASSWORD"}
PROVISION = MIGRATE | {"BOOTSTRAP_PASSWORD", "RUNTIME_PASSWORD", "BACKUP_PASSWORD"}

# Only this constant reaches python -c. Supply job inputs as data over
# stdin, never as source, CLI arguments, mounts or environment values.
SHIM = r"""
import json
import os
from pathlib import Path
import sys
import time


def check(ok):
    if not ok:
        raise RuntimeError("Setup blocked")


def lock(db, conn, cursor, role, host, deadline):
    check(conn.info.dbname == "tea" and conn.info.user == role)
    check(conn.info.host == host and conn.info.port == 5432)
    check(conn.pgconn.ssl_in_use and 170000 <= conn.info.server_version < 180000)
    cursor.execute(db.LOCK)
    cursor.execute("SELECT current_database(), session_user, current_user, "
                   "current_schema(), pg_catalog.pg_is_in_recovery()")
    check(cursor.fetchone() == ("tea", role, role, "public", False))
    check(time.time() < deadline)


def guard(cursor):
    # Only an empty application schema may cross 0032 automatically.
    cursor.execute("SELECT EXISTS (SELECT 1 FROM pg_catalog.pg_class "
                   "WHERE relnamespace='public'::regnamespace "
                   "AND relkind IN ('r','p','v','m','S','f'))")
    populated, = cursor.fetchone()
    check(type(populated) is bool)
    if populated:
        cursor.execute("SELECT count(*) FROM public.django_migrations "
                       "WHERE app='tea' AND name='0032_remove_obsolete_teawheel'")
        check(cursor.fetchone() == (1,))
    return populated


def checked_plan(connection, executor):
    loader = executor.loader
    loader.check_consistent_history(connection)
    # Django's consistency check ignores applied migrations absent
    # from the candidate. Never downgrade an installation implicitly.
    check(loader.applied_migrations.keys() <= loader.disk_migrations.keys())
    return executor.migration_plan(loader.graph.leaf_nodes())


def guard_plan(plan, populated):
    from django.db import migrations, models

    for migration, backwards in plan:
        check(backwards is False)
        if not populated:
            continue
        check(migration.atomic is True and not migration.replaces)
        for operation in migration.operations:
            check(type(operation) is migrations.AddField)
            field = operation.field
            check(type(field) in (
                models.BooleanField, models.IntegerField, models.TextField,
                models.DateTimeField, models.UUIDField,
            ))
            # Only nullable columns without defaults, indexes,
            # constraints, generated values or custom options.
            _, _, args, options = field.deconstruct()
            check(not args and options.get("null") is True)
            check(options.keys() <= {"null", "blank"})


def run():
    os.environ.clear()
    sys.path.insert(0, "/app")
    from config import database as db

    message = json.loads(sys.stdin.buffer.read(65537))
    job, host, deadline = message["job"], message["host"], message["deadline"]
    check(job in ("provision", "migrate") and time.time() < deadline)
    os.environ.update(TEA_DATABASE="neon", TEA_NEON_HOST=host,
                      PUBLIC_ORIGIN="https://www.teawheel.com", TEA_JOB=job,
                      DJANGO_SETTINGS_MODULE="config.production")
    keys = (*db.DATABASE_KEYS, "BACKUP_PASSWORD") if job == "provision" else (
        "MIGRATE_PASSWORD",
    )
    folder = Path("/run/secrets")
    check(set(message["passwords"]) == set(keys) and not any(folder.iterdir()))
    os.umask(0o077)
    for key in keys:
        with (folder / key).open("x", encoding="utf-8") as file:
            file.write(message["passwords"][key])
    options = db.connection_options(os.environ)
    check(options["sslmode"] == "verify-full" and options["host"] == host)
    if job == "provision":
        passwords = db.credentials(keys, neon=True)
        with db.psycopg.connect(**options, dbname="tea", user="tea_owner",
                                 password=passwords["BOOTSTRAP_PASSWORD"]) as conn:
            with conn.cursor() as cursor:
                lock(db, conn, cursor, "tea_owner", host, deadline)
            db.provision_roles(conn, passwords, neon=True)
            db.provision_reader(conn, passwords["BACKUP_PASSWORD"], neon=True)
        return

    import django
    from django.db import connection
    from django.db.migrations.executor import MigrationExecutor

    django.setup()
    with connection.cursor() as cursor:
        session = connection.connection
        lock(db, session, cursor, "tea_migrate", host, deadline)
        populated = guard(cursor)
        guard_plan(checked_plan(connection, MigrationExecutor(connection)), populated)
    # The backend reacquires its session lock and closes on completion.
    check(connection.connection is session and time.time() < deadline)
    db.migrate()
    with connection.cursor() as cursor:
        lock(db, connection.connection, cursor, "tea_migrate", host, deadline)
        check(guard(cursor))
        check(not checked_plan(connection, MigrationExecutor(connection)))
    connection.close()


if __name__ == "__main__":
    with open(os.devnull, "wb") as sink:
        os.dup2(sink.fileno(), 1)
        os.dup2(sink.fileno(), 2)
    run()
"""


def require(condition):
    if not condition:
        raise ValueError("Setup blocked")


def validate(record, args, account):
    require(
        set(record)
        == {
            "operation",
            "revision",
            "configuration",
            "service",
            "observed",
            "expires",
            "data",
        }
    )
    require(re.fullmatch("[0-9]{12}", account))
    service, job, data = record["service"], record["operation"], record["data"]
    require(
        job in {"provision", "migrate"}
        and re.fullmatch("[a-z][a-z0-9-]{0,50}", service)
    )
    require(
        re.fullmatch("[a-f0-9]{40}", record["revision"])
        and re.fullmatch("[a-f0-9]{64}", record["configuration"])
    )
    require(type(record["observed"]) is int and type(record["expires"]) is int)
    require(0 < record["observed"] <= time.time() < record["expires"])
    label, digest, run = args
    require(re.fullmatch(rf":{service}\.api\.[1-9][0-9]*", label))
    require(re.fullmatch(IMAGE, digest) and re.fullmatch("[1-9][0-9]*", run))
    require(
        set(data) == {"host", "database", "image_id", "references"}
        and re.fullmatch(IMAGE, data["image_id"])
    )
    host = data["host"]
    require(
        re.fullmatch(
            r"ep-[a-z0-9-]+(?:\.[a-z0-9-]+)*\.eu-central-1\.aws\.neon\.tech", host
        )
    )
    require(
        "-pooler." not in host
        and sha256(("tea@" + host).encode()).hexdigest() == data["database"]
    )
    refs = data["references"]
    require(set(refs) == (PROVISION if job == "provision" else MIGRATE))
    prefix = f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/database/"
    for key, ref in refs.items():
        require(set(ref) == {"arn", "version"} and ref["arn"] == prefix + key)
        require(type(ref["version"]) is int and ref["version"] > 0)


def passwords(ssm, refs, *, decrypt):
    expected = {ref["arn"]: key for key, ref in refs.items()}
    response = ssm.get_parameters(Names=sorted(expected), WithDecryption=decrypt)
    require(not response.get("InvalidParameters"))
    secrets = {}
    for row in response["Parameters"]:
        key = expected.pop(row["ARN"])
        require(
            row["Type"] == "SecureString"
            and type(row["Version"]) is int
            and row["Version"] == refs[key]["version"]
        )
        if decrypt:
            value = row["Value"]
            require(
                (32 <= len(value) <= 8192 or (
                    key == "BOOTSTRAP_PASSWORD"
                    and re.fullmatch(r"npg_[A-Za-z0-9_-]{12,27}", value)
                    and len(set(value[4:])) >= 5
                ))
                and value.isprintable()
                and value == value.strip()
            )
            require(value not in secrets.values())
            secrets[key] = value
    require(not expected)
    return secrets


def registry(client, service, label, digest):
    rows = client("lightsail").get_container_images(serviceName=service)[
        "containerImages"
    ]
    require([r["digest"] for r in rows if r["image"] == label] == [digest])


def local_image(docker, image):
    require(
        set(
            docker("image", "ls", "--all", "--quiet", "--no-trunc")
            .decode()
            .splitlines()
        )
        == {image}
    )
    (row,) = json.loads(docker("image", "inspect", image))
    require((row["Id"], row["Os"], row["Architecture"]) == (image, "linux", "amd64"))
    config = row["Config"]
    require(config["User"] == "nobody" and config["WorkingDir"] == "/app")
    require(not config["Entrypoint"] and not config["Volumes"])


def perform(record, args, client, account):
    validate(record, args, account)
    data, service, job = record["data"], record["service"], record["operation"]
    label, digest, run = args
    deadline = min(record["expires"], int(time.time()) + 300)
    end = time.monotonic() + 300
    with TemporaryDirectory(dir=HOME) as config:

        def docker(*cmd, stdin=None, cleanup=False):
            timeout = (
                10 if cleanup else min(end - time.monotonic(), deadline - time.time())
            )
            require(timeout > 0)
            result = subprocess.run(
                [
                    "/usr/bin/docker",
                    "--config",
                    config,
                    f"--host=unix://{HOME}/docker.sock",
                    *cmd,
                ],
                env={"PATH": "/usr/bin:/bin"},
                input=stdin,
                stdin=subprocess.DEVNULL if stdin is None else None,
                stdout=subprocess.PIPE if stdin is None else subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=timeout,
                check=True,
            )
            return result.stdout

        registry(client, service, label, digest)
        local_image(docker, data["image_id"])
        # The relay also consumes this operation durably across workers.
        name = f"tea-setup-{service}-{run}-{job}"
        (HOME / name).touch(mode=0o600, exist_ok=False)
        container = (
            docker(
                "create",
                "--name",
                name,
                "--interactive",
                "--pull=never",
                "--read-only",
                "--network=tea-setup",
                "--user=65534:65534",
                "--cap-drop=ALL",
                "--security-opt=no-new-privileges",
                "--log-driver=none",
                "--no-healthcheck",
                "--pids-limit=64",
                "--memory=512m",
                "--memory-swap=512m",
                "--ulimit=core=0:0",
                "--tmpfs",
                "/run/secrets:rw,noexec,nosuid,nodev,size=65536,"
                "mode=0700,uid=65534,gid=65534",
                "--entrypoint=/usr/local/bin/python",
                data["image_id"],
                "-I",
                "-B",
                "-c",
                SHIM,
            )
            .decode()
            .strip()
        )
        require(re.fullmatch("[a-f0-9]{64}", container))
        try:
            ssm = client("ssm")
            passwords(ssm, data["references"], decrypt=False)
            payload = json.dumps(
                dict(
                    job=job,
                    host=data["host"],
                    deadline=deadline,
                    passwords=passwords(ssm, data["references"], decrypt=True),
                )
            ).encode()
            require(len(payload) <= 65536)
            docker("start", "--attach", "--interactive", container, stdin=payload)
            state = json.loads(
                docker("container", "inspect", "--format", "{{json .State}}", container)
            )
            require(
                state["Status"] == "exited"
                and state["OOMKilled"] is False
                and not state["Error"]
            )
            require(type(state["ExitCode"]) is int and state["ExitCode"] == 0)
        finally:
            docker("rm", "--force", container, cleanup=True)
        passwords(ssm, data["references"], decrypt=False)
        registry(client, service, label, digest)
        require(time.time() < deadline and time.monotonic() < end)
    return True


def execute(record, args, client, account):
    """Call only after verification, lock, drain, recovery and replay checks."""
    try:
        return perform(record, args, client, account)
    except Exception:
        pass
    # Provider and subprocess diagnostics can contain private values.
    raise ValueError("Setup blocked")
