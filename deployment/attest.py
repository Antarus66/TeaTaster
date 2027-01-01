"""Attest a fenced source against its independent journal. Never infer the head."""

from datetime import datetime, timedelta, timezone
import hashlib
import json
import re
import time
from uuid import UUID

from journal import FIELDS, PREFIX, PendingTimestamp, read, unique, verified_head
from monitor import checksum


def verify_source(cursor, s3, bucket, *, previous=None):
    """Run on a separate read-only source connection under the maintenance fence."""
    cursor.execute("SHOW transaction_read_only")
    if cursor.fetchone() != ("on",):
        raise ValueError("Read-only verification required")
    cursor.execute("SELECT id, committed, delivered FROM tea_recoveryposition")
    state = cursor.fetchall()
    if state:
        ((pk, committed, delivered),) = state
        if pk != 1 or committed < 0 or committed != delivered:
            raise ValueError("Pending journal delivery")
    else:
        committed = 0
    cursor.execute(
        "SELECT position, kind, reference, expires FROM tea_removalevent ORDER BY position"
    )
    digest = hashlib.sha256()
    if previous is not None:
        if previous["committed"] > committed:
            raise ValueError("Journal regression")
        if previous["committed"] == 0 and previous["sha256"] != digest.hexdigest():
            raise ValueError("Empty history changed")
    count = 0
    for count, (position, kind, reference, expires) in enumerate(cursor, 1):
        if (
            count != position
            or count > committed
            or kind not in {"account", "tasting", "grant"}
            or expires.utcoffset() is None
        ):
            raise ValueError("Invalid source journal")
        canonical = json.dumps(
            [
                position,
                kind,
                str(UUID(str(reference))),
                expires.astimezone(timezone.utc).isoformat(),
            ]
        ).encode()
        raw, _, _ = read(s3, bucket, f"{PREFIX}{position:020d}.json")
        if raw != canonical:
            raise ValueError("Source and stored event differ")
        digest.update(raw + b"\n")
        if previous is not None and count == previous["committed"]:
            if digest.hexdigest() != previous["sha256"]:
                raise ValueError("Previously verified history changed")
    if count != committed:
        raise ValueError("Incomplete source journal")
    return count, digest.hexdigest()


def predecessor(s3, bucket, database, etag, version):
    """Compare the historical prefix only. An old head cannot authorize a drill."""
    if not isinstance(version, str) or version in ("", "null"):
        raise ValueError("Missing prior journal version")
    key = f"verified-heads/{database}.json"
    item = s3.head_object(Bucket=bucket, Key=key)
    if (
        not isinstance(etag, str)
        or not re.fullmatch(r'"[a-zA-Z0-9_-]{1,128}"', etag)
        or item["VersionId"] != version
        or item["ETag"] != etag
    ):
        raise ValueError("Journal version changed")
    raw, current, modified = read(s3, bucket, key, head=True)
    old = json.loads(raw, object_pairs_hook=unique)
    stamp = datetime.fromisoformat(old["verified_at"])
    if (
        current != version
        or set(old) != FIELDS
        or old["database"] != database
        or old["bucket"] != bucket
        or old["prefix"] != PREFIX
        or type(old["committed"]) is not int
        or old["committed"] < 0
        or type(old["delivered"]) is not int
        or old["committed"] != old["delivered"]
        or not re.fullmatch("[0-9a-f]{64}", old["sha256"])
        or stamp.utcoffset() != timedelta()
        or max(stamp, modified) > datetime.now(timezone.utc)
        or abs(stamp - modified) > timedelta(minutes=5)
    ):
        raise ValueError("Unverified prior journal")
    return old


def publish(
    s3,
    bucket,
    database,
    cursor,
    fence,
    backup_at,
    *,
    previous_etag,
    previous_version=None,
):
    """Require a current independent fence before and after the conditional write."""
    if not re.fullmatch("[0-9a-f]{64}", database) or not re.fullmatch(
        "[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", bucket
    ):
        raise ValueError("Invalid source identity")

    def check():
        if fence(database) is not True:
            raise ValueError("Source is not fenced")

    check()
    previous = None
    if previous_etag is not None or previous_version is not None:
        previous = predecessor(s3, bucket, database, previous_etag, previous_version)
    mark, digest = verify_source(cursor, s3, bucket, previous=previous)
    check()
    stamp = datetime.now(timezone.utc)
    if backup_at > stamp or (
        previous is not None
        and datetime.fromisoformat(previous["verified_at"]) >= stamp
    ):
        raise ValueError("Invalid backup time")
    body = json.dumps(
        dict(
            database=database,
            bucket=bucket,
            prefix=PREFIX,
            committed=mark,
            delivered=mark,
            verified_at=stamp.isoformat(),
            sha256=digest,
        )
    ).encode()
    key = f"verified-heads/{database}.json"
    condition = {"IfNoneMatch": "*"}
    if previous_etag is not None:
        condition = {"IfMatch": previous_etag}
    result = s3.put_object(
        Bucket=bucket,
        Key=key,
        Body=body,
        ServerSideEncryption="AES256",
        ChecksumSHA256=checksum(body),
        **condition,
    )
    try:
        current = verified_head(
            s3, bucket, database, backup_at, datetime.now(timezone.utc)
        )
    except PendingTimestamp:
        # A new S3 object can be stamped at the next whole second. Keep
        # the source locked, wait once, and re-read without a second PUT.
        check()
        time.sleep(1)
        check()
        current = verified_head(
            s3, bucket, database, backup_at, datetime.now(timezone.utc)
        )
    if (
        result.get("VersionId") != current.version
        or current.sha256 != digest
        or current.watermark != mark
        or current.verified_at != stamp.isoformat()
    ):
        raise ValueError("Head readback mismatch")
    check()
    return current
