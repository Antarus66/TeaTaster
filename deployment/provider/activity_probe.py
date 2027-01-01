"""Read-only, independent activity evidence for the current drain challenge."""

import json
import os
import re
import ssl
import time
from contextlib import closing
from functools import cache
from hashlib import sha256
from http.client import HTTPSConnection

from authority import REPO
from journal import unique

if __package__:
    from . import relay, traffic_publisher as traffic
else:
    import relay
    import traffic_publisher as traffic

# Reject even idle or visibility-restricted sessions. A quiet database
# alone cannot prove that the serving or retention role is fenced.
ACTIVITY = """
SELECT current_database() = 'tea' AND session_user = current_user
    AND current_user = %s AND NOT pg_is_in_recovery()
    AND current_setting('default_transaction_read_only') = 'on'
    AND current_setting('transaction_read_only') = 'on'
    AND NOT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication
             OR r.rolbypassrls OR has_database_privilege('tea', 'CREATE,TEMP')
             OR has_schema_privilege('public', 'CREATE'))
    AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid)
    AND NOT EXISTS (
        SELECT FROM pg_class WHERE relnamespace = 'public'::regnamespace
        AND relkind IN ('r','p','v','m','f')
        AND has_table_privilege(oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
    ),
    EXISTS (SELECT FROM pg_roles WHERE rolname='tea_runtime' AND NOT rolcanlogin),
    NOT EXISTS (SELECT FROM pg_stat_activity
                WHERE datname=current_database() AND pid<>pg_backend_pid()),
    NOT EXISTS (SELECT FROM pg_prepared_xacts WHERE database=current_database()),
    NOT EXISTS (SELECT FROM pg_locks WHERE locktype='advisory'
                AND database=(SELECT oid FROM pg_database WHERE datname=current_database()))
FROM pg_roles r WHERE rolname=current_user
"""


def credential(ssm, env, account, purpose):
    root = f"arn:aws:ssm:{traffic.REGION}:{account}:parameter/teawheel/"
    name = env[f"TEA_ACTIVITY_{purpose}_ARN"]
    traffic.require(re.fullmatch(re.escape(root) + r"[A-Za-z0-9_/-]+", name))
    row = ssm.get_parameter(Name=name, WithDecryption=True)["Parameter"]
    traffic.require(
        row["ARN"] == name
        and row["Type"] == "SecureString"
        and type(row["Version"]) is int
        and row["Version"] > 0
        and str(row["Version"]) == env[f"TEA_ACTIVITY_{purpose}_VERSION"]
        and row["Value"].isprintable()
        and row["Value"].strip() == row["Value"]
    )
    traffic.require(bool(row["Value"]))
    return row["Value"]


def database(connect, host, user, password):
    traffic.require(re.fullmatch("[a-z][a-z0-9_]{0,62}", user))
    traffic.require(
        user
        not in {"tea_owner", "tea_migrate", "tea_runtime", "tea_backup", "postgres"}
    )
    with connect(
        host=host,
        port=5432,
        dbname="tea",
        user=user,
        password=password,
        sslmode="verify-full",
        sslrootcert=ssl.get_default_verify_paths().openssl_cafile,
        gssencmode="disable",
        connect_timeout=3,
        options="-c search_path=pg_catalog -c statement_timeout=1500 -c lock_timeout=500",
    ) as conn:
        traffic.require(
            conn.info.host == host
            and conn.info.port == 5432
            and conn.info.dbname == "tea"
            and conn.info.user == user
            and conn.pgconn.ssl_in_use
            and 170000 <= conn.info.server_version < 180000
        )
        conn.execute("SET TRANSACTION READ ONLY")
        row = conn.execute(ACTIVITY, (user,)).fetchone()
        traffic.require(len(row) == 5 and all(value is True for value in row))


def github(token, path):
    with closing(HTTPSConnection("api.github.com", timeout=2)) as http:
        http.request(
            "GET",
            f"/repos/{REPO}/actions/workflows/{path}",
            headers={
                "Authorization": "Bearer " + token,
                "User-Agent": "TeaTaster-activity-observer",
                "Cache-Control": "no-cache",
            },
        )
        with http.getresponse() as response:
            traffic.require(response.status == 200 and not response.getheader("Link"))
            raw = response.read(65537)
            traffic.require(len(raw) <= 65536)
            return json.loads(raw, object_pairs_hook=unique)


def jobs(client, target, service, run, token):
    versions = []
    for slot in ("release", "backup", "drill"):
        row, version = relay.load(
            client("s3"), target, f"coordination/{service}/{slot}.json"
        )
        traffic.require(
            set(row) == {"slot", "run", "generation"}
            and row["slot"] == slot
            and row["run"] == (run if slot == "release" else "")
            and re.fullmatch("[0-9a-f]{32}", row["generation"])
        )
        versions.append(version)
    instances = client("ec2").describe_instances(
        Filters=[
            {"Name": "tag:TeaService", "Values": [service]},
            {
                "Name": "instance-state-name",
                "Values": [
                    "pending",
                    "running",
                    "stopping",
                    "stopped",
                    "shutting-down",
                ],
            },
        ]
    )
    traffic.require(not instances.get("NextToken") and instances["Reservations"] == [])
    recovery = github(token, "recovery.yml")
    workflow = recovery["id"]
    traffic.require(
        type(workflow) is int
        and workflow > 0
        and recovery["path"] == ".github/workflows/recovery.yml"
        and recovery["state"] in ("active", "disabled_manually")
    )
    for status in ("in_progress", "queued"):
        inventory = github(token, f"{workflow}/runs?status={status}&per_page=1")
        traffic.require(
            type(inventory["total_count"]) is int
            and inventory["total_count"] == 0
            and inventory["workflow_runs"] == []
        )
    return versions, workflow, recovery["state"]


def execute(event, env, client, arn, connect):
    match = re.fullmatch(traffic.FUNCTION, arn)
    traffic.require(match and arn == env["TEA_ACTIVITY_VERSION_ARN"])
    region, account, side, role, _ = match.groups()
    traffic.require(region == traffic.REGION and role == "activity")
    traffic.require(client("sts").get_caller_identity()["Account"] == account)
    initial = traffic.challenge(event, env, client, account, side)
    request, version, data, target, _ = initial
    traffic.require(request["issued"] < int(time.time()))
    host = env["TEA_NEON_HOST"]
    traffic.require(
        re.fullmatch(
            r"ep-[a-z0-9-]+(?:\.[a-z0-9-]+)*\.eu-central-1\.aws\.neon\.tech", host
        )
        and "-pooler." not in host
        and sha256(("tea@" + host).encode()).hexdigest() == data["database"]
    )
    traffic.require(env["TEA_ACTIVITY_DB_ARN"] != env["TEA_ACTIVITY_GITHUB_ARN"])
    token = credential(client("ssm"), env, account, "GITHUB")
    args = client, target, env["TEA_SERVICE"], event["run"], token
    before = jobs(*args)
    secret = credential(client("ssm"), env, account, "DB")
    database(connect, host, env["TEA_ACTIVITY_DB_USER"], secret)
    observed = int(time.time())
    traffic.require(jobs(*args) == before)
    traffic.require(traffic.challenge(event, env, client, account, side) == initial)
    return {
        "request": relay.digest(request),
        "version": version,
        "database": data["database"],
        "observed": observed,
        "active_writers": [],
        "running_jobs": [],
    }


def handler(event, context):
    try:
        import boto3
        import psycopg
        from botocore.config import Config

        arn = context.invoked_function_arn
        traffic.require(context.function_version == arn.rsplit(":", 1)[1])
        config = Config(
            connect_timeout=2,
            read_timeout=3,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )

        @cache
        def client(name):
            return boto3.client(name, region_name=traffic.REGION, config=config)

        return execute(event, os.environ, client, arn, psycopg.connect)
    except Exception:
        raise ValueError("Activity evidence unavailable") from None
