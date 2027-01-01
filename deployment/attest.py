"""Attest a fenced source against its independent journal. Never infer the head."""

from datetime import datetime, timezone
import hashlib
import json
import re
import time
from uuid import UUID

from journal import PREFIX, PendingTimestamp, read, verified_head
from monitor import checksum


def verify_source(cursor, s3, bucket):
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
    if count != committed:
        raise ValueError("Incomplete source journal")
    return count, digest.hexdigest()


def publish(s3, bucket, database, cursor, fence, backup_at, *, previous_etag):
    """Require a current independent fence before and after the conditional write."""
    if not re.fullmatch("[0-9a-f]{64}", database) or not re.fullmatch(
        "[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", bucket
    ):
        raise ValueError("Invalid source identity")

    def check():
        if fence(database) is not True:
            raise ValueError("Source is not fenced")

    check()
    mark, digest = verify_source(cursor, s3, bucket)
    check()
    stamp = datetime.now(timezone.utc)
    if backup_at > stamp:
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
        previous, _, _ = read(s3, bucket, key, head=True)
        old = json.loads(previous)
        if (
            old["database"] != database
            or old["bucket"] != bucket
            or old["committed"] != old["delivered"]
            or old["committed"] > mark
            or (old["committed"] == mark and old["sha256"] != digest)
        ):
            raise ValueError("Journal regression")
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
        current = verified_head(s3, bucket, database, backup_at, datetime.now(timezone.utc))
    except PendingTimestamp:
        # A new S3 object can be stamped at the next whole second. Keep
        # the source locked, wait once, and re-read without a second PUT.
        check()
        time.sleep(1)
        check()
        current = verified_head(s3, bucket, database, backup_at, datetime.now(timezone.utc))
    if (
        result.get("VersionId") != current.version
        or current.sha256 != digest
        or current.watermark != mark
        or current.verified_at != stamp.isoformat()
    ):
        raise ValueError("Head readback mismatch")
    check()
    return current
