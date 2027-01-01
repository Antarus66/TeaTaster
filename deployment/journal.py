"""Read the independent, operator-attested head. Never derive it from a listing."""

import base64
from dataclasses import dataclass
from datetime import datetime, timedelta
import hashlib
import json
import re
from uuid import UUID

PREFIX = "removals/"
SHA256 = re.compile("[0-9a-f]{64}")
FIELDS = {
    "database",
    "bucket",
    "prefix",
    "committed",
    "delivered",
    "verified_at",
    "sha256",
}


def unique(items):
    result = dict(items)
    if len(result) != len(items):
        raise ValueError("Duplicate evidence field")
    return result


def read(s3, bucket, key, *, head=False):
    item = s3.get_object(Bucket=bucket, Key=key, ChecksumMode="ENABLED")
    with item["Body"] as stream:
        raw = stream.read(1025)
    version = item.get("VersionId")
    if (
        not isinstance(version, str)
        or version in ("", "null")
        or len(raw) != item["ContentLength"]
        or not 0 < len(raw) <= 1024
        or item.get("ServerSideEncryption") not in {"AES256", "aws:kms", "aws:kms:dsse"}
    ):
        raise ValueError("Unprotected journal")
    checksum = base64.b64encode(hashlib.sha256(raw).digest()).decode()
    if (head or "ChecksumSHA256" in item) and item.get("ChecksumSHA256") != checksum:
        raise ValueError("Corrupt journal")
    return raw, version, item["LastModified"]


@dataclass(frozen=True)
class Head:
    version: str
    watermark: int
    sha256: str
    verified_at: str


class PendingTimestamp(ValueError):
    """The stored object's timestamp falls just beyond the reader's clock."""


def verified_head(s3, bucket, database, backup_at, now):
    if not SHA256.fullmatch(database) or not re.fullmatch(
        "[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", bucket
    ):
        raise ValueError("Invalid source")
    raw, version, modified = read(
        s3, bucket, f"verified-heads/{database}.json", head=True
    )
    head = json.loads(raw, object_pairs_hook=unique)
    verified = datetime.fromisoformat(head["verified_at"])
    mark = head["committed"]
    if timedelta() < modified - now <= timedelta(seconds=1):
        raise PendingTimestamp("Journal object timestamp has not been reached")
    if (
        set(head) != FIELDS
        or head["database"] != database
        or head["bucket"] != bucket
        or head["prefix"] != PREFIX
        or type(mark) is not int
        or mark < 0
        or type(head["delivered"]) is not int
        or mark != head["delivered"]
        or not SHA256.fullmatch(head["sha256"])
        or verified.utcoffset() != timedelta()
        or not backup_at <= verified <= now
        or now - verified > timedelta(hours=1)
        or not timedelta() <= now - modified <= timedelta(hours=1)
        or abs(modified - verified) > timedelta(minutes=5)
    ):
        raise ValueError("Unverified journal head")
    return Head(version, mark, head["sha256"], head["verified_at"])


def verified_events(s3, bucket, head):
    # The digest covers canonical records, each terminated by one LF.
    events = bytearray()
    for position in range(1, head.watermark + 1):
        key = f"{PREFIX}{position:020d}.json"
        data, _, modified = read(s3, bucket, key)
        index, kind, reference, expires = json.loads(data)
        deadline = datetime.fromisoformat(expires)
        canonical = [position, kind, str(UUID(reference)), deadline.isoformat()]
        if (
            index != position
            or kind not in {"grant", "account", "tasting"}
            or deadline.utcoffset() is None
            or data != json.dumps(canonical).encode()
            or modified > datetime.fromisoformat(head.verified_at)
        ):
            raise ValueError("Invalid journal event")
        events.extend(data + b"\n")
    if hashlib.sha256(events).hexdigest() != head.sha256:
        raise ValueError("Journal differs from attestation")
    return bytes(events)
