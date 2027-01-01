"""Shared validation for the read-only pin compiler and operation jobs."""

from hashlib import sha256
import json
import re
import time

from costs import estimate
from journal import unique

HEX = r"[a-f0-9]{64}"
LABEL = r"[a-zA-Z0-9._-]{1,80}"
REGION = "eu-central-1"
LIMIT = 65536


def require(condition):
    if condition is not True:
        raise ValueError("Unverified job")


def matches(pattern, value):
    return isinstance(value, str) and re.fullmatch(pattern, value) is not None


def reviewed(record, args, client, account):
    row = record["data"]
    hashes = {
        "documents",
        "input",
        "source",
        "deployment",
        "database",
        "rollback",
        "csp_policy_version",
        "configuration",
    }
    require(
        set(row)
        == hashes
        | {
            "revision",
            "service",
            "host",
            "policy",
            "credential_version",
            "operation",
            "prices",
            "charges_approved",
            "reviewed",
            "preview",
            "cases",
            "retired",
            "expires",
        }
    )
    require(all(matches(HEX, row[key]) for key in hashes))
    require(
        all(
            row[key] == record[key]
            for key in ("service", "revision", "configuration", "expires")
        )
    )
    require(row["revision"] == args[0])
    require(row["reviewed"] is True and row["preview"] is False)
    require(row["operation"] in ("publish", "rollback"))
    require(row["charges_approved"] is True and estimate(row["prices"])["within_plan"])
    require(matches(LABEL, row["policy"]) and matches(LABEL, row["credential_version"]))
    require(matches(r"[a-z0-9.-]{1,253}", row["host"]))
    require(all(type(row[k]) is int and row[k] > 0 for k in ("cases", "retired")))
    return row


def approved_record(ssm, env):
    arn = env["TEA_JOB_SOURCE_ARN"]
    row = ssm.get_parameter(Name=arn, WithDecryption=True)["Parameter"]
    require(row["Type"] == "SecureString" and row["ARN"] == arn)
    require(
        type(row["Version"]) is int
        and row["Version"] == int(env["TEA_JOB_SOURCE_VERSION"])
    )
    raw = row["Value"].encode()
    require(
        len(raw) <= LIMIT and sha256(raw).hexdigest() == env["TEA_JOB_SOURCE_SHA256"]
    )
    record = json.loads(raw, object_pairs_hook=unique)
    require(
        set(record)
        == {
            "operation",
            "service",
            "configuration",
            "revision",
            "observed",
            "expires",
            "data",
        }
    )
    require(
        record["operation"] == env["TEA_JOB_OPERATION"]
        and record["service"] == env["TEA_SERVICE"]
    )
    require(
        record["configuration"] == env["TEA_CONFIGURATION_SHA256"]
        and record["revision"] == env["TEA_REVISION"]
    )
    require(type(record["observed"]) is int and type(record["expires"]) is int)
    require(
        0
        < record["observed"]
        <= row["LastModifiedDate"].timestamp()
        <= time.time()
        < record["expires"]
    )
    return record
