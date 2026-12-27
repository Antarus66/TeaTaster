"""Hourly AWS Lambda check, independent of GitHub scheduling."""

import base64
from datetime import datetime, timedelta, timezone
import hashlib
import json
import math
import os
import re


ENCRYPTION = "AES256"


def checksum(data):
    return base64.b64encode(hashlib.sha256(data).digest()).decode()


def latest(s3, bucket, prefix):
    items = s3.list_objects_v2(Bucket=bucket, Prefix=prefix + "/")
    if items.get("IsTruncated"):
        raise ValueError("Check retention")
    obj = max(items["Contents"], key=lambda row: row["LastModified"])
    data = s3.get_object(Bucket=bucket, Key=obj["Key"], ChecksumMode="ENABLED")
    with data["Body"] as stream:
        body = stream.read()
    if (
        not data.get("VersionId")
        or data["VersionId"] == "null"
        or data.get("ServerSideEncryption") != ENCRYPTION
        or data.get("ChecksumSHA256") != checksum(body)
    ):
        raise ValueError("Unverified recovery receipt")
    return json.loads(body)


def verified_drill(drill, database, now):
    try:
        completed = datetime.fromisoformat(drill["created"])
        verified = datetime.fromisoformat(drill["verified_at"])
        return (
            timedelta() <= now - completed <= timedelta(days=32)
            and timedelta() <= completed - verified <= timedelta(hours=1)
            and drill["database"] == database
            and type(drill["watermark"]) is int
            and drill["watermark"] >= 0
            and isinstance(drill["head_version"], str)
            and drill["head_version"] not in ("", "null")
            and bool(re.fullmatch(r"[a-f0-9]{64}", drill["journal_sha256"]))
            and bool(re.fullmatch(r"sha256:[a-f0-9]{64}", drill["image"]))
            and bool(re.fullmatch(r"[a-f0-9]{32}", drill["run"]))
            and type(drill["replays"]) is int
            and drill["replays"] == 2
            and type(drill["sessions"]) is int
            and drill["sessions"] == 0
            and type(drill["seconds"]) in (int, float)
            and math.isfinite(drill["seconds"])
            and drill["seconds"] > 0
        )
    except (TypeError, ValueError, KeyError):
        return False


def fresh(s3, bucket, database, now):
    copy = latest(s3, bucket, "receipts")
    drill = latest(s3, bucket, "drills")
    age = now - datetime.fromisoformat(copy["created"])
    if not (
        timedelta(0) <= age < timedelta(hours=26)
        and verified_drill(drill, database, now)
        and "tea_termsreceipt" in copy["tables"]
        and re.fullmatch(r"[a-f0-9]{32}", copy["run"])
        and copy["key"] == f"archives/{copy['run']}.dump"
        and copy["version"] not in (None, "null", "")
        and copy["postgres"] == 17
        and copy["database"] == database
        and copy["bytes"] > 0
    ):
        return False
    info = s3.head_object(
        Bucket=bucket,
        Key=copy["key"],
        VersionId=copy["version"],
        ChecksumMode="ENABLED",
    )
    return (
        info.get("ServerSideEncryption") == ENCRYPTION
        and info["ContentLength"] == copy["bytes"]
        and info["ChecksumSHA256"] == copy["checksum"]
        and info["VersionId"] == copy["version"]
    )


def handler(event, context):
    import boto3

    try:
        ok = fresh(
            boto3.client("s3"),
            os.environ["BACKUP_BUCKET"],
            os.environ["DATABASE_FINGERPRINT"],
            datetime.now(timezone.utc),
        )
    except Exception:
        ok = False
    boto3.client("cloudwatch").put_metric_data(
        Namespace="TeaTaster/Recovery",
        MetricData=[dict(MetricName="Fresh", Value=int(ok))],
    )
    if not ok:
        boto3.client("sns").publish(
            TopicArn=os.environ["ALERT_TOPIC"],
            Message="Backup or restore receipt missing, stale or invalid. Keep admission closed.",
        )
