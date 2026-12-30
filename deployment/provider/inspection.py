"""Read service state and the independent private inspection history."""

import base64
import hashlib
import json
import re
import time

from journal import unique

HEX = "[0-9a-f]{64}"
OBSERVATIONS = (
    "certificate",
    "canonical_origin",
    "policy",
    "schema",
    "credentials",
    "response_headers",
    "private_gate",
    "staff",
)


def require(condition):
    if condition is not True:
        raise ValueError("Unverified private inspection")


def private_start(record, args, client, account):
    """The controller performs the single write. This role can only poll."""
    (deployment,) = args
    data = record["data"]
    require(set(data) == {"deployment", "host"} and data["deployment"] == deployment)
    service = record["service"]
    (row,) = client("lightsail").get_container_services(serviceName=service)[
        "containerServices"
    ]
    require(row["containerServiceName"] == service and row["power"] == "small")
    require(
        type(row["scale"]) is int and row["scale"] == 1 and row["isDisabled"] is False
    )
    require(
        row["arn"].startswith(
            f"arn:aws:lightsail:eu-central-1:{account}:ContainerService/"
        )
    )
    next_deployment = row.get("nextDeployment")
    candidate = next_deployment or row["currentDeployment"]
    require(set(candidate["containers"]) == {"api", "gateway", "web"})
    gateway = candidate["containers"]["gateway"]["environment"]
    require(
        gateway["TEA_DEPLOYMENT"] == deployment
        and gateway["PUBLIC_HOST"] == data["host"]
    )
    require(type(candidate["version"]) is int and candidate["version"] > 0)
    if next_deployment:
        require(
            row["state"] in {"DEPLOYING", "RUNNING"}
            and candidate["state"] == "ACTIVATING"
        )
        return "pending"
    require(candidate["state"] == "ACTIVE" and row["state"] == "RUNNING")
    return True


def read_history(record, client, account, key, *, max_age):
    """Use a separate writer per check. Never let a request choose the bucket."""
    data = record["data"]
    bucket = data["bucket"]
    require(re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket) is not None)
    target = dict(
        Bucket=bucket,
        ExpectedBucketOwner=account,
        Key=f"inspections/{record['service']}/{record['operation']}/{key}.json",
    )
    s3 = client("s3")
    result = s3.get_object(**target, ChecksumMode="ENABLED")
    with result["Body"] as stream:
        raw = stream.read(65537)
    require(0 < len(raw) <= 65536 and len(raw) == result["ContentLength"])
    require(result["ServerSideEncryption"] == "AES256")
    require(
        result["ChecksumSHA256"]
        == base64.b64encode(hashlib.sha256(raw).digest()).decode()
    )
    require(
        isinstance(result["VersionId"], str) and result["VersionId"] not in ("", "null")
    )
    require(bool(result["ETag"]))
    row = json.loads(raw, object_pairs_hook=unique)
    require(
        set(row)
        == {
            "scope",
            "operation",
            "key",
            "service",
            "revision",
            "configuration",
            "observed",
            "expires",
            "evidence",
            "data",
        }
    )
    require(row["scope"] == "host" and row["key"] == key)
    require(
        all(
            row[k] == record[k]
            for k in ("service", "revision", "configuration", "operation")
        )
    )
    require(re.fullmatch(HEX, row["evidence"]) is not None)
    observed, expires = row["observed"], row["expires"]
    require(type(observed) is int and type(expires) is int)
    require(
        record["observed"]
        <= observed
        <= result["LastModified"].timestamp()
        <= time.time()
        < expires
        <= observed + max_age
    )
    latest = s3.head_object(**target, IfMatch=result["ETag"])
    require(
        latest["VersionId"] == result["VersionId"]
        and latest["ETag"] == result["ETag"]
        and time.time() < expires
    )
    return row["data"]


def setup_receipt(record, args, client, account):
    job, identity = args
    require(job in {"provision", "migrate"} and set(record["data"]) == {"bucket"})
    row = read_history(record, client, account, f"{job}/{identity}", max_age=3 * 86400)
    require(set(row) == {"job", "deployment", "revision", "image", "status"})
    require(
        row["job"] == job
        and row["deployment"] == identity
        and row["revision"] == record["revision"]
    )
    require(
        row["status"] == "succeeded"
        and re.fullmatch("sha256:" + HEX, row["image"]) is not None
    )
    return row


def observe(record, args, client, account):
    name, manifest, version = args
    source = record["data"]
    require(set(source) == {"bucket", "manifest", "expected"})
    require(name in OBSERVATIONS and set(source["expected"]) == set(OBSERVATIONS))
    require(manifest == source["manifest"] and type(version) is int and version > 0)
    expected = source["expected"][name]
    require(re.fullmatch(HEX, expected) is not None)
    row = read_history(
        record, client, account, f"{manifest}/{version}/{name}", max_age=900
    )
    require(row == {"inspection": name, "readback": expected})
    return True


def ready(record, args, client, account):
    (candidate,) = args
    require(set(record["data"]) == {"bucket", "database"})
    row = read_history(record, client, account, candidate, max_age=300)
    require(set(row) == {"probe", "exit_code", "database", "pending_migrations"})
    require(
        row["probe"] == "config.probe" and row["database"] == record["data"]["database"]
    )
    require(re.fullmatch(HEX, row["database"]) is not None)
    require(
        type(row["exit_code"]) is int
        and row["exit_code"] == 0
        and row["pending_migrations"] == []
    )
    return True


def compatible(record, args, client, account):
    candidate, action = args
    source = record["data"]
    require(
        set(source) == {"bucket", "rollback", "schema", "action"}
        and source["action"] == action
    )
    require(
        all(re.fullmatch(HEX, source[k]) is not None for k in ("rollback", "schema"))
    )
    row = read_history(record, client, account, candidate, max_age=86400)
    require(set(row) == {"rollback", "schema", "action", "rehearsal", "unreconciled"})
    require(all(row[k] == source[k] for k in ("rollback", "schema", "action")))
    require(row["rehearsal"] == "passed" and row["unreconciled"] == [])
    return True
