"""Private, version-bound PostgreSQL backups. Do not log client exceptions."""

import base64
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
import uuid

POSTGRES = (
    "postgres@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325"
)
REQUIRED = {
    "auth_user",
    "django_migrations",
    "tea_tasting",
    "tea_wheelversion",
    "tea_sharelink",
    "tea_identity",
    "tea_pick",
    "tea_purgedreceipt",
    "tea_removalevent",
    "tea_recoveryposition",
}
UTC = timezone.utc


def checksum(data):
    return base64.b64encode(hashlib.sha256(data).digest()).decode()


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
        return checked(pg + ["pg_dump", "-w", "-Fc", "--no-owner", "--no-acl"])


def inspect(data):
    pg = ["docker", "run", "--network", "none", "--rm", "-i", POSTGRES, "pg_restore"]
    tables = archive_tables(checked(pg + ["--list"], data).decode())
    checked(pg + ["--file=/dev/null", "--no-owner", "--no-acl"], data)
    return tables


def storage(s3, bucket):
    if s3.get_bucket_versioning(Bucket=bucket).get("Status") != "Enabled":
        raise ValueError("Versioning required")
    rules = s3.get_public_access_block(Bucket=bucket)["PublicAccessBlockConfiguration"]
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
        ServerSideEncryption="AES256",
    )
    version = response.get("VersionId")
    if version in (None, "", "null") or response.get("ChecksumSHA256") != checksum(
        data
    ):
        raise ValueError("Missing version or checksum")
    return version


def backup(s3, bucket, db, data, now):
    storage(s3, bucket)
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
    data = item["Body"].read()
    if (
        item.get("VersionId") != receipt["version"]
        or item.get("ChecksumSHA256") != checksum(data)
        or len(data) != receipt["bytes"]
        or checksum(data) != receipt["checksum"]
        or inspect(data) != receipt["tables"]
    ):
        raise ValueError("Failed integrity check")
    return data


def restore(data):
    # No external networking, published ports, shared volumes or live targets.
    name = "tea-drill-" + uuid.uuid4().hex
    run = ["docker", "exec", "-i", "-u", "postgres", name]
    sql = run + ["psql", "-XAt", "-v", "ON_ERROR_STOP=1", "-d", "postgres"]
    try:
        checked(
            [
                "docker",
                "run",
                "--network",
                "none",
                "--rm",
                "-d",
                "--name",
                name,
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
                if checked(run + ["pg_isready"]).endswith(b"accepting connections\n"):
                    break
            except subprocess.CalledProcessError:
                pass
            time.sleep(1)
        if (
            checked(
                sql, b"SELECT count(*) FROM pg_tables WHERE schemaname='public'"
            ).strip()
            != b"0"
        ):
            raise ValueError("Refusing non-empty target")
        checked(sql, b"CREATE ROLE drill; GRANT CREATE ON SCHEMA public TO drill;")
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
    finally:
        subprocess.run(["docker", "rm", "-fv", name], capture_output=True, timeout=60)


def main():
    import boto3

    bucket = os.environ["BACKUP_BUCKET"]
    host = os.environ["NEON_HOST"]
    db = source(host)
    s3 = boto3.client("s3")
    started = datetime.now(UTC)
    mode = sys.argv[1]
    if mode == "backup":
        value = boto3.client("ssm").get_parameter(
            Name=os.environ["BACKUP_PARAMETER"], WithDecryption=True
        )["Parameter"]["Value"]
        backup(s3, bucket, db, dump(host, value), started)
    elif mode == "drill":
        storage(s3, bucket)
        receipts = s3.list_objects_v2(Bucket=bucket, Prefix="receipts/")["Contents"]
        latest = max(receipts, key=lambda row: row["LastModified"])
        receipt = json.loads(
            s3.get_object(Bucket=bucket, Key=latest["Key"])["Body"].read()
        )
        restore(verified_copy(s3, bucket, db, receipt, started, timedelta(hours=26)))
        put(
            s3,
            bucket,
            f"drills/{uuid.uuid4().hex}.json",
            json.dumps(
                dict(
                    created=started.isoformat(),
                    run=receipt["run"],
                    seconds=(datetime.now(UTC) - started).total_seconds(),
                )
            ).encode(),
        )
    else:
        raise ValueError("Unsupported operation")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        sys.exit("Recovery check failed. Alert the operator and keep admission closed.")
