"""Independently versioned quota and review jobs. Invocation permission belongs to IAM."""

from datetime import datetime, timezone
import base64
from hashlib import sha256
import json
import os
import re
import time

from authority import OWNER
from dispatch import dispatch
from github_reader import GitHub
from costs import estimate, pressure
from journal import unique

if __package__:
    from . import inspection, edge_jobs, recovery_jobs, relay
else:
    import inspection
    import edge_jobs
    import recovery_jobs
    import relay

HEX = r"[a-f0-9]{64}"
LABEL = r"[a-zA-Z0-9._-]{1,80}"
REGION = "eu-central-1"
LIMIT = 65536


def require(condition):
    if condition is not True:
        raise ValueError("Unverified job")


def matches(pattern, value):
    return isinstance(value, str) and re.fullmatch(pattern, value) is not None


def digest(value):
    # Same canonical JSON as release.digest, without importing controller code.
    data = json.dumps(value, allow_nan=False, sort_keys=True, separators=(",", ":"))
    return sha256(data.encode()).hexdigest()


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


def allowances(record, args, client, account):
    meters = record["data"]
    require(all(set(row) == {"used", "projected", "limit"} for row in meters.values()))
    pressure(meters)  # Reject invalid measurements. The controller handles alerts.
    return meters


def alert(record, args, client, account):
    # The caller supplies neither free text nor a notification destination.
    data = record["data"]
    require(set(data) == {"meters", "topic"})
    topic = data["topic"]
    require(matches(f"arn:aws:sns:{REGION}:{account}:[a-zA-Z0-9_-]{{1,256}}", topic))
    meters = allowances({"data": data["meters"]}, (), client, account)
    alerts = pressure(meters)
    require(bool(alerts) and digest(alerts) == args[0])
    summary = ", ".join(f"{key} {alerts[key]}" for key in sorted(alerts))
    response = client("sns").publish(
        TopicArn=topic,
        Message=f"Tea Wheel quota warning. {summary}. Check usage before release.",
    )
    require(bool(response["MessageId"]))
    return True


def credentials(record, args, client, account):
    data = record["data"]
    require(set(data) == {"credential_version", "references"})
    refs = data["references"]
    require(data["credential_version"] == args[0] and digest(refs) == args[1])
    require(
        set(refs) == {"origin", "api", "journal"}
        and bool(refs["api"])
        and bool(refs["journal"])
    )
    expected = {}
    for ref in (refs["origin"], *refs["api"].values(), *refs["journal"].values()):
        require(set(ref) == {"arn", "version"})
        arn, version = ref["arn"], ref["version"]
        require(
            matches(
                f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/[A-Za-z0-9_./-]+",
                arn,
            )
        )
        require(type(version) is int and version > 0)
        require(arn not in expected)
        expected[arn] = version

    # Ask for the latest versions. Requesting the pinned historical values
    # here would not detect a rotation. Never request decryption of these.
    names = sorted(expected)
    ssm = client("ssm")
    for start in range(0, len(names), 10):
        batch = names[start : start + 10]
        response = ssm.get_parameters(Names=batch, WithDecryption=False)
        require(not response.get("InvalidParameters"))
        missing = set(batch)
        for row in response["Parameters"]:
            require(row["Type"] == "SecureString" and type(row["Version"]) is int)
            missing.remove(row["ARN"])
            require(expected[row["ARN"]] == row["Version"])
        require(not missing)
    return True


def authority(record, args, client, account):
    """Independently reconstruct the owner decision from GitHub using a read-only token."""
    if __package__:
        from .tea_host.authority_checks import Authority
    else:
        from authority_checks import Authority

    run, action, candidate, expected = args
    data = record["data"]
    require(set(data) == {"github", "workflow_pins", "reviewers_unavailable"})
    github = data["github"]
    require(set(github) == {"arn", "version"})
    require(
        matches(
            f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/[A-Za-z0-9_./-]+",
            github["arn"],
        )
    )
    require(type(github["version"]) is int and github["version"] > 0)
    response = client("ssm").get_parameter(Name=github["arn"], WithDecryption=True)[
        "Parameter"
    ]
    require(response["ARN"] == github["arn"] and response["Type"] == "SecureString")
    require(
        type(response["Version"]) is int and response["Version"] == github["version"]
    )
    token = response["Value"]
    require(bool(token.strip()))
    checks = Authority(token, data["reviewers_unavailable"])
    reader = GitHub(token, data["workflow_pins"], checks)
    intent = dict(
        run=run,
        action=action,
        revision=record["revision"],
        owner=OWNER,
        candidate=candidate,
    )
    actual = dispatch(
        reader,
        intent,
        "tea-admission",
        datetime.fromtimestamp(time.time(), timezone.utc),
    )
    require(digest(actual) == expected)
    return True


# A job version has exactly one operation. Unknown operations have no fallback.
RUN = r"[1-9][0-9]*"
TASK = ("submit|poll", RUN, HEX, HEX)
SETUP = (
    *TASK,
    r"[a-f0-9]{32}",
    r":[a-z][a-z0-9-]{0,50}\.api\.[1-9][0-9]*",
    "sha256:" + HEX,
    RUN,
)
OPERATIONS = {
    "backup": ((*TASK, RUN), relay.relay),
    "empty": ((*TASK, HEX), relay.relay),
    "provision": (SETUP, relay.relay),
    "migrate": (SETUP, relay.relay),
    "drain": ((*TASK, r"[a-f0-9]{32}"), relay.drain),
    "reviewed": ((r"[a-f0-9]{40}",), reviewed),
    "allowances": ((), allowances),
    "alert": ((HEX,), alert),
    "credentials": ((LABEL, HEX), credentials),
    "private_start": ((HEX,), inspection.private_start),
    "setup_receipt": (("provision|migrate", HEX), inspection.setup_receipt),
    "observe": (("|".join(inspection.OBSERVATIONS), HEX, int), inspection.observe),
    "ready": ((HEX,), inspection.ready),
    "smoke": ((HEX,), edge_jobs.smoke),
    "fenced": ((HEX,), edge_jobs.fenced),
    "recovery": ((HEX, dict), recovery_jobs.recovery),
    "verify_backup": ((dict,), recovery_jobs.verify_backup),
    "compatible": ((HEX, "publish|rollback"), inspection.compatible),
    "authority": ((r"[1-9][0-9]*", "publish|rollback", HEX, HEX), authority),
}


def validate(event, context, env):
    target = env["TEA_JOB_VERSION_ARN"]
    match = re.fullmatch(
        f"arn:aws:lambda:{REGION}:([0-9]{{12}}):function:tea-job-[a-z-]+:([1-9][0-9]*)",
        target,
    )
    require(match is not None and context.invoked_function_arn == target)
    account, version = match.groups()
    require(
        env["AWS_REGION"] == REGION
        and context.function_version == version == env["AWS_LAMBDA_FUNCTION_VERSION"]
    )
    require(
        set(event) == {"service", "controller", "operation", "args", "nonce", "issued"}
    )
    require(
        event["service"] == env["TEA_SERVICE"]
        and matches("[a-z][a-z0-9-]{0,50}", event["service"])
    )
    require(
        event["controller"] == env["TEA_CONTROLLER_VERSION_ARN"]
        and matches(
            f"arn:aws:lambda:{REGION}:{account}:function:tea-(prepare|admission):[1-9][0-9]*",
            event["controller"],
        )
    )
    operation = event["operation"]
    require(operation == env["TEA_JOB_OPERATION"] and operation in OPERATIONS)
    if operation in {"authority", "compatible", "smoke"}:
        require(":function:tea-admission:" in event["controller"])
    if operation in {
        "backup",
        "empty",
        "verify_backup",
        "provision",
        "migrate",
        "private_start",
    }:
        require(":function:tea-prepare:" in event["controller"])
    patterns, read = OPERATIONS[operation]
    args = event["args"]
    require(isinstance(args, list))
    if operation != "reviewed":
        require(args[-2:] == [env["TEA_REVISION"], env["TEA_CONFIGURATION_SHA256"]])
        args = args[:-2]
    require(len(args) == len(patterns))
    for pattern, value in zip(patterns, args):
        if pattern is int:
            require(type(value) is int and value > 0)
        elif pattern is dict:
            require(isinstance(value, dict) and bool(value))
        else:
            require(matches(pattern, value))
    require(matches("[a-f0-9]{40}", env["TEA_REVISION"]))
    require(operation != "reviewed" or args[0] == env["TEA_REVISION"])
    require(matches(HEX, env["TEA_CONFIGURATION_SHA256"]))
    require(matches(HEX, env["TEA_JOB_SOURCE_SHA256"]))
    require(matches("[1-9][0-9]*", env["TEA_JOB_SOURCE_VERSION"]))
    require(
        matches(
            f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/jobs/[A-Za-z0-9_./-]+",
            env["TEA_JOB_SOURCE_ARN"],
        )
    )
    require(matches("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", env["TEA_RELEASE_BUCKET"]))
    require(matches("[a-f0-9]{32}", event["nonce"]))
    require(type(event["issued"]) is int and 0 <= time.time() - event["issued"] < 30)
    require(len(json.dumps(event, allow_nan=False).encode()) <= LIMIT)
    return account, read


def claim(s3, event, account, bucket, request):
    # A conditional write survives concurrent calls and Lambda cold starts.
    key = f"job-nonces/{event['service']}/{event['operation']}/{event['nonce']}.json"
    body = json.dumps({"request": request}).encode()
    checksum = base64.b64encode(sha256(body).digest()).decode()
    response = s3.put_object(
        Bucket=bucket,
        Key=key,
        ExpectedBucketOwner=account,
        IfNoneMatch="*",
        ServerSideEncryption="AES256",
        Body=body,
        ChecksumSHA256=checksum,
    )
    require(
        response["ServerSideEncryption"] == "AES256"
        and response["ChecksumSHA256"] == checksum
    )
    require(
        bool(response["ETag"])
        and bool(response["VersionId"])
        and response["VersionId"] != "null"
    )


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


def awaiting_proof(record, args, client, account):
    """Only absence of an exact protected key is pending. Never retry a bad proof."""
    op = record["operation"]
    if op == "recovery" and args[1] == {"mode": "monitor"}:
        # A pre-maintenance monitor check has no new candidate yet.
        return False
    prefix = "inspections"
    if op == "observe":
        key = f"{args[1]}/{args[2]}/{args[0]}"
    elif op == "setup_receipt":
        key = "/".join(args)
    elif op in ("ready", "recovery", "verify_backup"):
        if op != "ready":
            prefix = "release-verification"
        key = args[0]["decision"] if op == "verify_backup" else args[0]
        if op == "verify_backup":
            require(matches(RUN, key))
    else:
        return False
    path = f"{prefix}/{record['service']}/{op}/{key}.json"
    bucket = record["data"]["bucket"]
    require(matches("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket))
    page = client("s3").list_objects_v2(
        Bucket=bucket, ExpectedBucketOwner=account, Prefix=path, MaxKeys=1
    )
    require(page["IsTruncated"] is False)
    if page["KeyCount"] == 0 and not page.get("Contents"):
        return True
    require(page["KeyCount"] == 1 and page["Contents"][0]["Key"] == path)
    return False


def handler(event, context):
    """Return no request digest or result on any denial, including SDK failure."""
    try:
        env = os.environ
        account, read = validate(event, context, env)
        import boto3
        from botocore.config import Config

        config = Config(
            connect_timeout=2,
            read_timeout=3,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )

        def client(name):
            return boto3.client(name, region_name=REGION, config=config)

        request = digest(event)
        claim(client("s3"), event, account, env["TEA_RELEASE_BUCKET"], request)
        record = approved_record(client("ssm"), env)
        if event["operation"] in relay.METHODS | {"drain"}:
            require(record["data"]["relay"]["bucket"] == env["TEA_RELEASE_BUCKET"])
        args = event["args"] if event["operation"] == "reviewed" else event["args"][:-2]
        if ":function:tea-prepare:" in event["controller"] and awaiting_proof(
            record, args, client, account
        ):
            result = "pending"
        else:
            result = read(record, args, client, account)
        if event["operation"] == "verify_backup" and result is True:
            relay.verified_backup(
                record, args[0], client, account, env["TEA_RELEASE_BUCKET"]
            )
        now = time.time()
        require(0 <= now - event["issued"] < 30 and now < record["expires"])
        reply = dict(request=request, observed=int(now), result=result)
        require(len(json.dumps(reply, allow_nan=False).encode()) <= LIMIT)
        return reply
    except Exception:
        return {"blocked": True}
