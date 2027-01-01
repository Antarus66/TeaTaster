"""Independently verify a first or renewed head. No restore or release authority."""

from datetime import datetime, timedelta, timezone
import os
import re
import ssl

from attest import predecessor, publish, verify_source
from recovery import source, storage

TABLES = ("auth_user", "tea_identity", "tea_recoveryposition", "tea_removalevent")
LOCKS = """
SELECT c.relname
FROM pg_catalog.pg_locks l
JOIN pg_catalog.pg_class c ON c.oid=l.relation
JOIN pg_catalog.pg_stat_activity a ON a.pid=l.pid AND a.datid=l.database
WHERE l.database=(SELECT oid FROM pg_database WHERE datname=current_database())
 AND l.pid=%s AND a.usename='tea_migrate' AND l.granted
 AND l.locktype='relation' AND l.mode='ShareRowExclusiveLock'
 AND c.relnamespace='public'::regnamespace
ORDER BY c.relname COLLATE "C"
"""
IDENTITIES = """
SELECT NOT EXISTS (
 SELECT FROM public.auth_user u FULL JOIN public.tea_identity i ON u.id=i.user_id
 WHERE u.id IS NULL OR i.id IS NULL
) AND NOT EXISTS (SELECT FROM public.tea_identity GROUP BY user_id HAVING count(*)<>1)
"""


def require(value):
    if not value:
        raise ValueError("Journal verification blocked")


def bootstrap(cursor, s3, env, event, now):
    require(set(event) == {"pid", "publish"} and type(event["publish"]) is bool)
    pid = event["pid"]
    require(type(pid) is int and pid > 0)
    database = source(env["HOST"])
    require(database == env["DATABASE"])
    bucket = env["JOURNAL"]
    backup = datetime.fromisoformat(env["BACKUP_AT"])
    require(timedelta() <= now - backup < timedelta(hours=25))
    require(now < datetime.fromisoformat(env["DEADLINE"]) <= now + timedelta(hours=1))

    def held(expected):
        require(
            expected == database
            and datetime.now(timezone.utc) < datetime.fromisoformat(env["DEADLINE"])
        )
        cursor.execute(LOCKS, (pid,))
        return cursor.fetchall() == [(table,) for table in TABLES]

    require(held(database))
    cursor.execute(IDENTITIES)
    require(cursor.fetchone() == (True,))
    renewal = "PREVIOUS_VERSION" in env or "PREVIOUS_ETAG" in env
    previous = None
    options = dict(previous_etag=None)
    if renewal:
        require(bool(env.get("PREVIOUS_ETAG")) and bool(env.get("PREVIOUS_VERSION")))
        previous = predecessor(
            s3, bucket, database, env["PREVIOUS_ETAG"], env["PREVIOUS_VERSION"]
        )
        options = dict(
            previous_etag=env["PREVIOUS_ETAG"], previous_version=env["PREVIOUS_VERSION"]
        )
    mark, _ = verify_source(cursor, s3, bucket, previous=previous)
    require((renewal or mark == 0) and held(database))
    if not event["publish"]:
        return {"ready": True}
    result = publish(s3, bucket, database, cursor, held, backup, **options)
    require(result.watermark == mark)
    return {"verified": result.verified_at, "watermark": result.watermark}


def handler(event, context):
    import boto3
    from botocore.config import Config
    import psycopg

    env = os.environ
    stage = "configuration"
    try:
        require(context.invoked_function_arn == env["FUNCTION"] + ":1")
        require(source(env["HOST"]) == env["DATABASE"])
        config = Config(
            connect_timeout=2, read_timeout=2, retries={"total_max_attempts": 1}
        )
        s3 = boto3.client("s3", config=config)
        stage = "storage"
        storage(s3, env["JOURNAL"], ExpectedBucketOwner=env["ACCOUNT"])
        stage = "credential"
        param = boto3.client("ssm", config=config).get_parameter(
            Name=env["READER"], WithDecryption=True
        )["Parameter"]
        require(param["Type"] == "SecureString" and param["ARN"] == env["READER"])
        require(str(param["Version"]) == env["READER_VERSION"])
        require(re.fullmatch(r"[A-Za-z0-9_-]{32,128}", param["Value"]))
        stage = "database"
        with psycopg.connect(
            host=env["HOST"],
            port=5432,
            dbname="tea",
            user="tea_backup",
            password=param["Value"],
            sslmode="verify-full",
            sslrootcert=ssl.get_default_verify_paths().cafile,
            gssencmode="disable",
            connect_timeout=3,
            options="-c search_path=pg_catalog,public -c statement_timeout=1500 -c timezone=UTC",
        ) as conn:
            require(
                conn.pgconn.ssl_in_use and 170000 <= conn.info.server_version < 180000
            )
            with conn.cursor() as cursor:
                cursor.execute("SET TRANSACTION READ ONLY")
                cursor.execute(
                    "SELECT session_user, current_user, current_database(), pg_is_in_recovery()"
                )
                require(cursor.fetchone() == ("tea_backup", "tea_backup", "tea", False))
                stage = "verification"
                return bootstrap(cursor, s3, env, event, datetime.now(timezone.utc))
    except Exception:
        return {"blocked": stage}
