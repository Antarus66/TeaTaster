"""Private, version-bound PostgreSQL backups. Do not log client exceptions."""

from contextlib import ExitStack, contextmanager
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import signal
import subprocess
import sys
import tempfile
import time
import uuid

from journal import verified_events, verified_head
from monitor import ENCRYPTION, REQUIRED, checksum, latest
from snapshot import capture, inventory

POSTGRES = (
    "postgres@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325"
)
UTC = timezone.utc


def checked(command, data=None, *, timeout=900):
    return subprocess.run(
        command, input=data, capture_output=True, check=True, timeout=timeout
    ).stdout


def archive_tables(index):
    tables = set(re.findall(r" TABLE DATA public (\w+) ", index))
    if not REQUIRED.issubset(tables):
        raise ValueError("Incomplete backup")
    return sorted(tables)


def source(host):
    if (
        not re.fullmatch(r"ep-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.aws\.neon\.tech", host)
        or "-pooler." in host
    ):
        raise ValueError("Expected direct endpoint")
    return hashlib.sha256(("tea@" + host).encode()).hexdigest()


def dump(host, password):
    source(host)
    if not re.fullmatch(r"[A-Za-z0-9_-]{32,128}", password):
        raise ValueError("Invalid backup password format")
    with tempfile.TemporaryDirectory() as temp:
        path = Path(temp, "pgpass")
        path.write_text(f"{host}:5432:tea:tea_backup:{password}\n")
        path.chmod(0o600)
        pg = [
            "docker",
            "run",
            "--rm",
            "--user",
            f"{os.getuid()}:{os.getgid()}",
            "-v",
            f"{path}:/pgpass:ro",
            "-e",
            "PGPASSFILE=/pgpass",
            "-e",
            "PGCONNECT_TIMEOUT=10",
            "-e",
            "PGSSLMODE=verify-full",
            "-e",
            "PGSSLROOTCERT=/etc/ssl/certs/ca-certificates.crt",
            "-e",
            "PGHOST=" + host,
            "-e",
            "PGDATABASE=tea",
            "-e",
            "PGUSER=tea_backup",
            POSTGRES,
        ]
        query = """SELECT current_user='tea_backup' AND current_setting('server_version_num')::int
            BETWEEN 170000 AND 179999 AND NOT (rolsuper OR rolcreaterole OR rolcreatedb
            OR rolreplication OR rolbypassrls) AND NOT EXISTS
            (SELECT 1 FROM pg_auth_members WHERE member=r.oid) AND NOT
            has_database_privilege('tea','CREATE,TEMP') AND NOT has_schema_privilege('public','CREATE')
            AND NOT EXISTS (SELECT 1 FROM pg_class WHERE relnamespace='public'::regnamespace
              AND CASE WHEN relkind='S' THEN has_sequence_privilege(oid,'USAGE,UPDATE')
                  WHEN relkind IN ('r','p') THEN has_table_privilege(oid,
                      'INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES,MAINTAIN')
                  OR has_any_column_privilege(oid,'INSERT,UPDATE,REFERENCES')
                  ELSE false END) FROM pg_roles r WHERE rolname=current_user"""
        if checked(pg + ["psql", "-XAtw", "-c", query]).strip() != b"t":
            raise ValueError("Unsafe backup role")
        psql = [*pg[:-1], "-i", POSTGRES, "psql", "-XAtqw", "-v", "ON_ERROR_STOP=1"]
        return capture(psql, [*pg, "pg_dump", "-w"])


def inspect(data):
    pg = ["docker", "run", "--network", "none", "--rm", "-i", POSTGRES, "pg_restore"]
    tables = archive_tables(checked(pg + ["--list"], data).decode())
    checked(pg + ["--file=/dev/null", "--no-owner", "--no-acl"], data)
    return tables


def storage(s3, bucket, **owner):
    if s3.get_bucket_versioning(Bucket=bucket, **owner).get("Status") != "Enabled":
        raise ValueError("Versioning required")
    rules = s3.get_public_access_block(Bucket=bucket, **owner)[
        "PublicAccessBlockConfiguration"
    ]
    if not all(
        rules.get(key) is True
        for key in (
            "BlockPublicAcls",
            "IgnorePublicAcls",
            "BlockPublicPolicy",
            "RestrictPublicBuckets",
        )
    ):
        raise ValueError("Public storage")


def put(s3, bucket, key, data):
    response = s3.put_object(
        Bucket=bucket,
        Key=key,
        Body=data,
        IfNoneMatch="*",
        ChecksumSHA256=checksum(data),
        ServerSideEncryption=ENCRYPTION,
    )
    version = response.get("VersionId")
    if (
        version in (None, "", "null")
        or response.get("ServerSideEncryption") != ENCRYPTION
        or response.get("ChecksumSHA256") != checksum(data)
    ):
        raise ValueError("Unverified recovery write")
    return version


def backup(s3, bucket, db, snapshot, now):
    storage(s3, bucket)
    data = snapshot.archive
    if not re.fullmatch("[a-f0-9]{64}", snapshot.counts) or not snapshot.migrations:
        raise ValueError("Missing snapshot evidence")
    tables = inspect(data)
    run = uuid.uuid4().hex
    key = f"archives/{run}.dump"
    version = put(s3, bucket, key, data)
    receipt = dict(
        database=db,
        created=now.isoformat(),
        version=version,
        key=key,
        bytes=len(data),
        checksum=checksum(data),
        postgres=17,
        counts=snapshot.counts,
        migrations=snapshot.migrations,
        tables=tables,
        run=run,
    )
    put(s3, bucket, f"receipts/{run}.json", json.dumps(receipt).encode())
    return receipt


def verified_copy(s3, bucket, db, receipt, now, max_age=timedelta(days=30)):
    run = receipt["run"]
    age = now - datetime.fromisoformat(receipt["created"])
    if (
        not timedelta(0) <= age < max_age
        or not re.fullmatch("[0-9a-f]{32}", run)
        or receipt["key"] != "archives/" + run + ".dump"
        or receipt["database"] != db
        or receipt["postgres"] != 17
        or receipt["version"] in ("", "null", None)
    ):
        raise ValueError("Wrong copy")
    item = s3.get_object(
        Bucket=bucket,
        Key=receipt["key"],
        VersionId=receipt["version"],
        ChecksumMode="ENABLED",
    )
    with item["Body"] as stream:
        data = stream.read()
    if (
        item.get("VersionId") != receipt["version"]
        or item.get("ServerSideEncryption") != ENCRYPTION
        or item.get("ChecksumSHA256") != checksum(data)
        or len(data) != receipt["bytes"]
        or checksum(data) != receipt["checksum"]
        or inspect(data) != receipt["tables"]
    ):
        raise ValueError("Failed integrity check")
    return data


def remove_container(name):
    subprocess.run(["docker", "rm", "-fv", name], capture_output=True, timeout=60)
    if checked(["docker", "ps", "-aq", "--filter", f"name=^/{name}$"]).strip():
        raise ValueError("Incomplete drill cleanup")


@contextmanager
def isolated_postgres():
    # A unique socket volume is the only shared mount. No network or ports.
    name = "ttd27recovery-" + uuid.uuid4().hex
    socket = name + "-socket"
    run = ["docker", "exec", "-i", "-u", "postgres", name]
    sql = run + ["psql", "-XAt", "-v", "ON_ERROR_STOP=1", "-d", "postgres"]
    with ExitStack() as cleanup:
        checked(["docker", "volume", "create", socket])
        cleanup.callback(checked, ["docker", "volume", "rm", socket])
        cleanup.callback(remove_container, name)
        checked(
            [
                "docker",
                "run",
                "--pull=never",
                "--network=none",
                "--log-driver=none",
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
                "-c",
                "log_min_messages=panic",
            ]
        )
        for _ in range(60):
            try:
                # The entrypoint starts a temporary server during initialization.
                if checked(
                    run + ["cat", "/proc/1/comm"]
                ).strip() == b"postgres" and checked(run + ["pg_isready"]).endswith(
                    b"accepting connections\n"
                ):
                    break
            except subprocess.CalledProcessError:
                pass
            time.sleep(1)
        else:
            raise ValueError("Restore database unavailable")
        if (
            checked(
                sql, b"SELECT count(*) FROM pg_tables WHERE schemaname='public'"
            ).strip()
            != b"0"
        ):
            raise ValueError("Refusing non-empty target")
        checked(
            sql, b"CREATE ROLE drill LOGIN; GRANT CREATE ON SCHEMA public TO drill;"
        )
        yield run, sql, socket


def physical_restore(run, sql, data):
    checked(
        run
        + [
            "pg_restore",
            "--single-transaction",
            "--exit-on-error",
            "--no-owner",
            "--no-acl",
            "--role=drill",
            "-d",
            "postgres",
        ],
        data,
    )
    if (
        checked(
            sql,
            b"""SELECT EXISTS (SELECT 1 FROM tea_wheelversion) AND
         EXISTS (SELECT 1 FROM django_migrations WHERE app='tea') AND
         NOT EXISTS (SELECT 1 FROM tea_tasting t LEFT JOIN auth_user u ON t.owner_id=u.id
          LEFT JOIN tea_wheelversion w ON t.wheel_id=w.id WHERE u.id IS NULL OR w.id IS NULL)
         AND NOT EXISTS (SELECT 1 FROM tea_sharelink s LEFT JOIN tea_tasting t
          ON t.id=s.tasting_id WHERE t.id IS NULL)""",
        ).strip()
        != b"t"
    ):
        raise ValueError("Invalid restored history")


def worker(image, socket, program, *args, data=b""):
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
        raise ValueError("Expected local image ID")
    name = "ttd27recovery-worker-" + uuid.uuid4().hex
    try:
        return checked(
            [
                "docker",
                "run",
                "-i",
                "--name",
                name,
                "--pull=never",
                "--network=none",
                "--log-driver=none",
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
                *args,
            ],
            data,
        )
    finally:
        remove_container(name)


def restore(data, image, head, events, receipt):
    with isolated_postgres() as (run, sql, socket):
        # No privileged login is passed to the replay worker.
        checked(
            sql,
            b"""CREATE ROLE tea_runtime LOGIN;
            REVOKE ALL ON DATABASE postgres FROM PUBLIC;
            GRANT CONNECT ON DATABASE postgres TO drill, tea_runtime;
            GRANT USAGE ON SCHEMA public TO tea_runtime;""",
        )
        physical_restore(run, sql, data)
        counts, migrations = inventory([*sql, "-q"], b"SET ROLE drill;\n")
        if (counts, migrations) != (receipt["counts"], receipt["migrations"]):
            raise ValueError("Restored snapshot differs")
        output = worker(
            image,
            socket,
            Path(__file__).with_name("drill.py").read_text(),
            str(head.watermark),
            head.sha256,
            data=events,
        )
        if output != b"verified-twice\n":
            raise ValueError("Missing replay result")
        if checked(sql, b"SELECT count(*) FROM django_session").strip() != b"0":
            raise ValueError("Restored sessions remain")


def drill(s3, bucket, db, journal, image, started):
    if not journal or bucket == journal:
        raise ValueError("Independent journal required")
    storage(s3, bucket)
    storage(s3, journal)
    receipt = latest(s3, bucket, "receipts")
    backup_at = datetime.fromisoformat(receipt["created"])
    head = verified_head(s3, journal, db, backup_at, started)
    data = verified_copy(s3, bucket, db, receipt, started, timedelta(hours=26))
    events = verified_events(s3, journal, head)
    restore(data, image, head, events, receipt)
    finished = datetime.now(UTC)
    if (
        finished <= started
        or finished - backup_at >= timedelta(hours=26)
        or head != verified_head(s3, journal, db, backup_at, finished)
    ):
        raise ValueError("Recovery evidence changed")
    result = dict(
        database=db,
        created=finished.isoformat(),
        run=receipt["run"],
        seconds=(finished - started).total_seconds(),
        head_version=head.version,
        verified_at=head.verified_at,
        watermark=head.watermark,
        journal_sha256=head.sha256,
        image=image,
        snapshot_verified=True,
        runtime_verified=True,
        replays=2,
        sessions=0,
    )
    put(s3, bucket, f"drills/{uuid.uuid4().hex}.json", json.dumps(result).encode())
    return result


def main():
    import boto3

    bucket = os.environ["BACKUP_BUCKET"]
    host = os.environ["NEON_HOST"]
    db = source(host)
    s3 = boto3.client("s3")
    from release_store import Coordination

    mode = sys.argv[1]
    if mode not in ("backup", "drill"):
        raise ValueError("Unsupported operation")
    coordination = Coordination(
        s3,
        os.environ["TEA_RELEASE_BUCKET"],
        os.environ["TEA_SERVICE"],
        os.environ["TEA_AWS_ACCOUNT"],
    )
    with coordination.hold(mode, os.environ["GITHUB_RUN_ID"]):
        recover(mode, s3, bucket, db, host)


def recover(mode, s3, bucket, db, host):
    import boto3

    started = datetime.now(UTC)
    if mode == "backup":
        value = boto3.client("ssm").get_parameter(
            Name=os.environ["BACKUP_PARAMETER"], WithDecryption=True
        )["Parameter"]["Value"]
        backup(s3, bucket, db, dump(host, value), started)
    elif mode == "drill":
        drill(
            s3,
            bucket,
            db,
            os.environ["TEA_REMOVAL_BUCKET"],
            os.environ["TEA_DRILL_IMAGE"],
            started,
        )
    else:
        raise ValueError("Unsupported operation")


def interrupt_drill(signum, frame):
    # Unwind the socket and container contexts on runner cancellation.
    raise InterruptedError


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, interrupt_drill)
    try:
        main()
    except Exception:
        sys.exit("Recovery check failed. Alert the operator and keep admission closed.")
