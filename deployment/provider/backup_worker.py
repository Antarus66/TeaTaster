"""One authenticated maintenance operation on an isolated backup worker."""

from datetime import datetime, timezone
import os
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import time

import recovery


ROLE = b"""
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path = pg_catalog;
SELECT current_database() = 'tea' AND current_user = 'tea_backup'
   AND session_user = current_user
   AND current_setting('server_version_num')::int BETWEEN 170000 AND 179999
   AND current_setting('default_transaction_read_only') = 'on'
   AND current_setting('transaction_read_only') = 'on'
   AND NOT pg_is_in_recovery()
   AND r.rolcanlogin AND NOT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole
       OR r.rolreplication OR r.rolbypassrls)
   AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid)
   AND NOT has_database_privilege('tea', 'CREATE,TEMP')
   AND has_schema_privilege('public', 'USAGE')
   AND NOT EXISTS (SELECT FROM pg_namespace n WHERE n.nspowner = r.oid
       OR has_schema_privilege(n.oid, 'CREATE'))
"""
# Use the system catalogs. The backup role might have no access to an existing
# relation, which would hide it from an information_schema query.
EMPTY = b"""
   AND NOT EXISTS (SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
       WHERE n.nspname NOT IN ('pg_catalog', 'information_schema', 'pg_toast')
       AND n.nspname !~ '^pg_(toast_)?temp_[0-9]+$')
   AND NOT EXISTS (SELECT FROM pg_largeobject_metadata)
"""
END = b"""
FROM pg_roles r WHERE r.rolname = current_user;
ROLLBACK;
"""


def require(value):
    if not value:
        raise ValueError("Unverified backup operation")


def validate(record, args, account):
    require(
        record.keys()
        == {
            "service",
            "revision",
            "configuration",
            "operation",
            "observed",
            "expires",
            "data",
        }
    )
    require(re.fullmatch("[0-9]{12}", account))
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", record["service"]))
    require(re.fullmatch("[a-f0-9]{40}", record["revision"]))
    require(re.fullmatch("[a-f0-9]{64}", record["configuration"]))
    require(type(record["observed"]) is int and type(record["expires"]) is int)
    require(0 < record["observed"] <= time.time() < record["expires"])
    data = record["data"]
    initial = data["mode"] == "initial"
    require(initial or data["mode"] == "snapshot")
    fields = {"mode", "host", "database", "parameter"}
    if not initial:
        fields.add("bucket")
    require(data.keys() == fields)
    if not initial:
        require(re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", data["bucket"]))
    require(data["host"].endswith(".eu-central-1.aws.neon.tech"))
    require(recovery.source(data["host"]) == data["database"])
    require(isinstance(args, list) and len(args) == 1)
    if record["operation"] == "backup":
        require(re.fullmatch("[1-9][0-9]*", args[0]))
    else:
        require(
            record["operation"] == "empty" and initial and args[0] == data["database"]
        )
    pin = data["parameter"]
    require(pin.keys() == {"arn", "version"})
    require(type(pin["version"]) is int and pin["version"] > 0)
    require(
        re.fullmatch(
            f"arn:aws:ssm:eu-central-1:{account}:parameter/[a-zA-Z0-9/_-]+", pin["arn"]
        )
    )


def password(ssm, pin):
    row = ssm.get_parameter(Name=pin["arn"], WithDecryption=True)["Parameter"]
    require(row["ARN"] == pin["arn"] and row["Type"] == "SecureString")
    require(type(row["Version"]) is int and row["Version"] == pin["version"])
    require(re.fullmatch("[A-Za-z0-9_-]{32,128}", row["Value"]))
    return row["Value"]


def probe(host, secret, initial):
    with TemporaryDirectory() as folder:
        path = Path(folder, "pgpass")
        with os.fdopen(
            os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w"
        ) as stream:
            stream.write(f"{host}:5432:tea:tea_backup:{secret}\n")
        command = [
            "docker",
            "run",
            "--rm",
            "--pull=never",
            "--log-driver=none",
            "-i",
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
            "PGGSSENCMODE=disable",
            "-e",
            "PGHOST=" + host,
            "-e",
            "PGDATABASE=tea",
            "-e",
            "PGUSER=tea_backup",
            recovery.POSTGRES,
            "psql",
            "-XAtqw",
            "-v",
            "ON_ERROR_STOP=1",
        ]
        sql = ROLE + (EMPTY if initial else b"") + END
        require(recovery.checked(command, sql, timeout=20) == b"t\n")


class BackupStore:
    """Bind the existing conditional writer to one account and expiry."""

    def __init__(self, s3, account, expires):
        self.s3, self.account, self.expires = s3, account, expires

    def get_bucket_versioning(self, **params):
        return self.s3.get_bucket_versioning(ExpectedBucketOwner=self.account, **params)

    def get_public_access_block(self, **params):
        return self.s3.get_public_access_block(
            ExpectedBucketOwner=self.account, **params
        )

    def put_object(self, **params):
        require(time.time() < self.expires)
        return self.s3.put_object(ExpectedBucketOwner=self.account, **params)


def execute(record, args, client, account):
    """Called only after the protected relay authenticates and claims the job."""
    try:
        validate(record, args, account)
        data = record["data"]
        initial = data["mode"] == "initial"
        ssm = client("ssm")
        secret = password(ssm, data["parameter"])
        require(time.time() < record["expires"])
        probe(data["host"], secret, initial)
        require(time.time() < record["expires"])
        if initial:
            require(password(ssm, data["parameter"]) == secret)
            require(time.time() < record["expires"])
            return {"empty": True} if record["operation"] == "backup" else True
        started = datetime.fromtimestamp(time.time(), timezone.utc)
        snapshot = recovery.dump(data["host"], secret)
        require(time.time() < record["expires"])
        require(password(ssm, data["parameter"]) == secret)
        store = BackupStore(client("s3"), account, record["expires"])
        receipt = recovery.backup(
            store, data["bucket"], data["database"], snapshot, started
        )
        require(time.time() < record["expires"])
        return dict(receipt, decision=args[0])
    except Exception:
        raise ValueError("Unverified backup operation") from None
