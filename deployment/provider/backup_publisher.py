"""Publish a maintenance-bound backup proof from independent provider readbacks.

Install as a separately restricted, numbered Lambda. Its event may select only
an active maintenance run; it cannot provide a receipt, inventory or verdict.
"""

from datetime import datetime, timedelta, timezone
import json
import os
import re
import time

from storage import archive_inventory, version_reference

if __package__:
    from . import recovery_jobs, relay, source_records
else:
    import recovery_jobs
    import relay
    import source_records


def require(value):
    if value is not True:
        raise ValueError("Backup evidence unavailable")


def inventory(s3, bucket, account, now):
    """Derive original times only from current, matching backup receipts.

    If a retained archive generation has no matching current receipt, stop.
    A distinct retention authority must resolve that case; S3 upload time is
    not the original backup time.
    """
    target = dict(Bucket=bucket, ExpectedBucketOwner=account)
    pages = s3.get_paginator("list_object_versions").paginate(
        **target, Prefix="archives/"
    )
    retained = {}
    more = True
    for page in pages:
        require(
            more is True
            and not page.get("CommonPrefixes")
            and not page.get("DeleteMarkers")
        )
        more = page["IsTruncated"]
        for item in page.get("Versions", []):
            key, version = item["Key"], item["VersionId"]
            match = re.fullmatch(r"archives/([a-f0-9]{32})\.dump", key)
            require(match is not None and type(item["IsLatest"]) is bool)
            receipt, _, _ = recovery_jobs.read(s3, target, f"receipts/{match[1]}.json")
            require(receipt["run"] == match[1] and receipt["key"] == key)
            require(receipt["version"] == version)
            created = recovery_jobs.instant(receipt["created"])
            ref = version_reference(bucket, key, version)
            require(ref not in retained)
            retained[ref] = ("current" if item["IsLatest"] else "noncurrent", created)
    require(more is False and bool(retained))
    return archive_inventory(s3, bucket, account, now, retained)


def publish(record, backup, run, client, account, check_pins):
    """Verify a real relay result and archive before conditionally writing proof."""
    try:
        require(
            record["operation"] == "verify_backup" and backup["operation"] == "backup"
        )
        require(re.fullmatch(r"[1-9][0-9]*", run) is not None)
        require(
            all(
                record[k] == backup[k] for k in ("service", "revision", "configuration")
            )
        )
        require(record["data"]["database"] == backup["data"]["database"])
        require(backup["data"]["mode"] == "snapshot")
        require(record["data"]["bucket"] == backup["data"]["bucket"])
        require(record["observed"] <= time.time() < record["expires"])
        s3 = client("s3")
        relay_target, path = relay.binding(backup, run, account)
        request, request_version = relay.load(s3, relay_target, path + "request.json")
        relay.verify(backup, run, request, client, account)
        result, _ = relay.load(s3, relay_target, path + "result.json")
        require(set(result) == {"request", "version", "completed", "result"})
        require(
            result["request"] == relay.digest(request)
            and result["version"] == request_version
        )
        require(
            type(result["completed"]) is int
            and request["issued"] <= result["completed"] <= time.time()
        )
        supplied = result["result"]
        relay.validate_result(backup, run, supplied)
        now = datetime.fromtimestamp(time.time(), timezone.utc)
        bucket = record["data"]["bucket"]
        target = dict(Bucket=bucket, ExpectedBucketOwner=account)
        receipt, receipt_version, modified = recovery_jobs.read(
            s3, target, f"receipts/{supplied['run']}.json"
        )
        require(
            json.dumps(supplied, sort_keys=True, allow_nan=False)
            == json.dumps(dict(receipt, decision=run), sort_keys=True, allow_nan=False)
        )
        retained = inventory(s3, bucket, account, now)
        proof = dict(
            service=record["service"],
            revision=record["revision"],
            configuration=record["configuration"],
            operation="verify_backup",
            subject=run,
            database=record["data"]["database"],
            run=receipt["run"],
            receipt_version=receipt_version,
            retained={
                ref: [kind, created.isoformat()]
                for ref, (kind, created) in retained.items()
            },
        )
        verified = recovery_jobs.verify_copy(s3, target, proof, retained, now, now)
        require(verified == receipt and modified <= now)
        require(now - recovery_jobs.instant(receipt["created"]) < timedelta(minutes=25))
        relay.verify(backup, run, request, client, account)
        require(
            relay.load(s3, relay_target, path + "request.json")
            == (request, request_version)
        )
        require(relay.load(s3, relay_target, path + "result.json")[0] == result)
        require(record["observed"] <= time.time() < record["expires"])
        require(check_pins() is True)
        key = f"release-verification/{record['service']}/verify_backup/{run}.json"
        version = relay.create(s3, target, key, proof)
        require(
            recovery_jobs.verify_backup(record, [supplied], client, account) is True
        )
        require(recovery_jobs.read(s3, target, key)[1] == version)
        require(check_pins() is True)
        return version
    except Exception:
        raise ValueError("Backup evidence unavailable") from None


def handler(event, context):
    """Read both source pins from version configuration, never from the event."""
    try:
        import boto3
        from botocore.config import Config

        require(set(event) == {"run"} and isinstance(event["run"], str))
        env = os.environ
        require(context.invoked_function_arn == env["TEA_PUBLISHER_VERSION_ARN"])
        require(
            re.fullmatch(
                r"arn:aws:lambda:eu-central-1:[0-9]{12}:function:[a-zA-Z0-9-_]+:[1-9][0-9]*",
                context.invoked_function_arn,
            )
            is not None
        )
        account = context.invoked_function_arn.split(":")[4]
        cfg = Config(
            connect_timeout=2,
            read_timeout=4,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )
        cache = {}

        def client(name):
            if name not in cache:
                cache[name] = boto3.client(name, region_name="eu-central-1", config=cfg)
            return cache[name]

        require(client("sts").get_caller_identity()["Account"] == account)
        source_env = dict(env)
        require(source_env["TEA_JOB_OPERATION"] == "verify_backup")
        root = f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/jobs/p/"
        require(source_env["TEA_JOB_SOURCE_ARN"] == root + "verify_backup")
        record = source_records.approved_record(client("ssm"), source_env)
        source_env.update(
            TEA_JOB_OPERATION="backup",
            TEA_JOB_SOURCE_ARN=root + "backup",
            TEA_JOB_SOURCE_VERSION=env["TEA_BACKUP_SOURCE_VERSION"],
            TEA_JOB_SOURCE_SHA256=env["TEA_BACKUP_SOURCE_SHA256"],
        )
        backup_env = source_env
        backup = source_records.approved_record(client("ssm"), backup_env)
        verify_env = dict(env)

        def check_pins():
            return (
                source_records.approved_record(client("ssm"), verify_env) == record
                and source_records.approved_record(client("ssm"), backup_env) == backup
            )

        version = publish(record, backup, event["run"], client, account, check_pins)
        return {"published": True, "version": version}
    except Exception:
        raise ValueError("Backup evidence unavailable") from None
