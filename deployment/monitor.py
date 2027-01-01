"""Hourly AWS Lambda check, independent of GitHub scheduling."""

import base64
from datetime import datetime, timedelta, timezone
import hashlib
import json
import math
import os
import re


ENCRYPTION = "AES256"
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
    "tea_termsreceipt",
    "django_session",
    "tea_tea",
    "tea_observationgroup",
}


def checksum(data):
    return base64.b64encode(hashlib.sha256(data).digest()).decode()


def latest(s3, bucket, prefix, *, before=None):
    items = s3.list_objects_v2(Bucket=bucket, Prefix=prefix + "/")
    if items.get("IsTruncated"):
        raise ValueError("Check retention")
    obj = max(items["Contents"], key=lambda row: row["LastModified"])
    data = s3.get_object(Bucket=bucket, Key=obj["Key"], ChecksumMode="ENABLED")
    with data["Body"] as stream:
        if before is not None and not data["LastModified"] < before:
            raise ValueError("Monitor must check the latest recovery receipts")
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
            and drill["snapshot_verified"] is True
            and drill["runtime_verified"] is True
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


def inventory_matches(items, pattern):
    return (
        isinstance(items, list)
        and bool(items)
        and all(isinstance(item, str) and re.fullmatch(pattern, item) for item in items)
        and items == sorted(set(items))
    )


def receipts(s3, bucket, database, now, details=None, *, before=None):
    copy = latest(s3, bucket, "receipts", before=before)
    created = datetime.fromisoformat(copy["created"])
    age = now - created
    if (
        details is not None
        and copy.get("database") == database
        and re.fullmatch(r"[a-f0-9]{32}", copy.get("run", ""))
        and age >= timedelta()
    ):
        details.update(minutes=int(age.total_seconds() // 60), run=copy["run"])
    drill = latest(s3, bucket, "drills", before=before)
    if not (
        timedelta(0) <= age < timedelta(hours=26)
        and verified_drill(drill, database, now)
        and re.fullmatch(r"[a-f0-9]{64}", copy["counts"])
        and inventory_matches(copy["migrations"], r"[0-9]{4}_\w+")
        and inventory_matches(copy["tables"], r"\w+")
        and REQUIRED.issubset(copy["tables"])
        and isinstance(copy["version"], str)
        and type(copy["bytes"]) is int
        and type(copy["postgres"]) is int
        and re.fullmatch(r"[a-f0-9]{32}", copy["run"])
        and copy["key"] == f"archives/{copy['run']}.dump"
        and copy["version"] not in (None, "null", "")
        and copy["postgres"] == 17
        and copy["database"] == database
        and copy["bytes"] > 0
    ):
        return False
    return copy


def fresh(s3, bucket, database, now, details=None):
    copy = receipts(s3, bucket, database, now, details)
    if not copy:
        return False
    created = datetime.fromisoformat(copy["created"])
    info = s3.head_object(
        Bucket=bucket,
        Key=copy["key"],
        VersionId=copy["version"],
        ChecksumMode="ENABLED",
    )
    return (
        info.get("ServerSideEncryption") == ENCRYPTION
        and created.replace(microsecond=0) <= info["LastModified"] <= now
        and now - info["LastModified"] < timedelta(hours=26)
        and info["ContentLength"] == copy["bytes"]
        and info["ChecksumSHA256"] == copy["checksum"]
        and info["VersionId"] == copy["version"]
    )


def check_versions(s3, bucket, now):
    """Warn before the day-30 deadline, including hidden noncurrent copies."""
    pages = s3.get_paginator("list_object_versions").paginate(
        Bucket=bucket, Prefix="archives/"
    )
    seen = False
    for page in pages:
        for copy in page.get("Versions", []):
            seen = True
            if (
                not copy.get("VersionId")
                or copy["VersionId"] == "null"
                or not timedelta() <= now - copy["LastModified"] < timedelta(days=29)
            ):
                return False
    return seen


def handler(event, context):
    import boto3
    from botocore.config import Config

    # Leave room for both alert paths inside the 60-second invocation.
    config = Config(
        connect_timeout=2, read_timeout=4, retries={"total_max_attempts": 1}
    )
    details = dict(minutes="unknown", run="unavailable")
    try:
        s3 = boto3.client("s3", config=config)
        bucket = os.environ["BACKUP_BUCKET"]
        now = datetime.now(timezone.utc)
        ok = fresh(s3, bucket, os.environ["DATABASE_FINGERPRINT"], now, details)
        ok = ok and check_versions(s3, bucket, now)
    except Exception:
        ok = False
    try:
        boto3.client("cloudwatch", config=config).put_metric_data(
            Namespace="TeaTaster/Recovery",
            MetricData=[dict(MetricName="Fresh", Value=int(ok))],
        )
    except Exception:
        # A failed metric write must not suppress the direct alert.
        metric_failed = True
    else:
        metric_failed = False
    if ok and not metric_failed:
        return
    status = "Recovery metric failed" if metric_failed else "Recovery unverified"
    try:
        boto3.client("sns", config=config).publish(
            TopicArn=os.environ["ALERT_TOPIC"],
            Message=(
                f"{status}. Backup age {details['minutes']} minutes. "
                f"Recovery reference {details['run']}. Keep admission closed."
            ),
        )
    except Exception:
        raise RuntimeError("Recovery notification failed") from None
    if metric_failed:
        raise RuntimeError("Recovery metric failed")
