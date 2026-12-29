"""Read-only S3 checks for the operator collecting protected expiry evidence.

Use an independent, restricted S3 client in the reviewed region. Supply
retained from testing/deployment/retention_evidence.active_copies for this
archive store, using version_reference at creation and readback.
Keep the candidate, timings, disposal receipts,
snapshots and other destinations in the existing protected evidence process.
The inventory alone cannot prove disposal or authorize a release.
"""

from datetime import timedelta
from hashlib import sha256
import re


def version_reference(bucket, key, version):
    """Keep immutable object generations distinct without exporting names."""
    return "ref-" + sha256("\0".join((bucket, key, version)).encode()).hexdigest()


def require(value):
    if not value:
        raise ValueError("Unverified backup storage")


def check_protections(s3, target):
    require(s3.get_bucket_versioning(**target)["Status"] == "Enabled")
    block = s3.get_public_access_block(**target)["PublicAccessBlockConfiguration"]
    for key in (
        "BlockPublicAcls",
        "IgnorePublicAcls",
        "BlockPublicPolicy",
        "RestrictPublicBuckets",
    ):
        require(block[key] is True)
    encryption = s3.get_bucket_encryption(**target)["ServerSideEncryptionConfiguration"]
    (rule,) = encryption["Rules"]
    require(rule["ApplyServerSideEncryptionByDefault"]["SSEAlgorithm"] == "AES256")

    # Match the reviewed recovery-storage.yaml rule. A size or tag filter
    # can leave copies untouched. A minimum version count can keep them forever.
    rules = s3.get_bucket_lifecycle_configuration(**target)["Rules"]
    (archive,) = [rule for rule in rules if rule.get("ID") == "PurgeArchives"]
    require(archive["Status"] == "Enabled")
    if "Filter" in archive:
        require(
            "Prefix" not in archive and archive["Filter"] == {"Prefix": "archives/"}
        )
    else:
        require(archive["Prefix"] == "archives/")
    require(archive["Expiration"] == {"Days": 27})
    historical = archive["NoncurrentVersionExpiration"]
    require(
        historical == {"NoncurrentDays": 1}
        and type(historical["NoncurrentDays"]) is int
    )


def archive_inventory(s3, bucket, account, now, retained):
    """Return opaque version references mapped to (kind, original UTC time)."""
    try:
        require(re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket))
        require(re.fullmatch(r"[0-9]{12}", account))
        require(now.utcoffset() == timedelta(0))
        target = dict(Bucket=bucket, ExpectedBucketOwner=account)
        check_protections(s3, target)
        pages = s3.get_paginator("list_object_versions").paginate(
            **target, Prefix="archives/"
        )
        versions = {}
        more = True
        current = set()
        for page in pages:
            require(more is True and not page.get("CommonPrefixes"))
            more = page["IsTruncated"]
            for item in page.get("Versions", []):
                key, version = item["Key"], item["VersionId"]
                require(re.fullmatch(r"archives/[a-f0-9]{32}\.dump", key))
                require(isinstance(version, str) and version not in ("", "null"))
                reference = version_reference(bucket, key, version)
                require(reference not in versions and type(item["IsLatest"]) is bool)
                if item["IsLatest"]:
                    require(key not in current)
                    current.add(key)
                kind = "current" if item["IsLatest"] else "noncurrent"
                expected, created = retained[reference]
                require(expected == kind and created.utcoffset() == timedelta(0))
                # The dump starts before upload. S3 reports whole seconds.
                modified = item["LastModified"]
                require(created.replace(microsecond=0) <= modified <= now)
                require(timedelta(0) <= now - created < timedelta(days=30))
                versions[reference] = (kind, created)
        require(more is False and current and versions.keys() == retained.keys())
        return versions
    except Exception:
        # SDK errors and invalid export fields can include private object names.
        raise ValueError("Unverified backup storage") from None
