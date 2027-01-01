"""Protected setup only. Check an untouched manual installation before adoption."""

import argparse
from hashlib import sha256
from pathlib import Path
import re
from uuid import uuid4

from controller import check_serving_origin, require
from provider import edge_jobs
from release import _protected, digest
from release_store import Coordination, Store

ROLES = {"api", "web", "gateway"}


def validate(review):
    identity = review["identity"]
    account = review["account"]
    require(
        set(review)
        == {
            "account",
            "bucket",
            "original_version",
            "edge",
            "identity",
            "registered",
            "archives",
        }
        and set(identity)
        == {
            "host",
            "project",
            "database",
            "revision",
            "service_version",
            "deployment",
            "images",
        }
        and re.fullmatch("[0-9]{12}", account) is not None
        and re.fullmatch(
            f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+",
            review["edge"],
        )
        is not None
        and re.fullmatch("[a-z][a-z0-9-]{0,50}", identity["project"]) is not None
        and identity["host"] == edge_jobs.HOST
        and type(identity["service_version"]) is int
        and identity["service_version"] > 0
        and re.fullmatch("[a-f0-9]{40}", identity["revision"]) is not None
        and all(
            re.fullmatch(edge_jobs.HEX, identity[k]) for k in ("database", "deployment")
        )
        and set(identity["images"])
        == set(review["registered"])
        == set(review["archives"])
        == ROLES
    )
    for name in ROLES:
        require(
            re.fullmatch("sha256:" + edge_jobs.HEX, identity["images"][name])
            is not None
            and re.fullmatch(edge_jobs.HEX, review["archives"][name]) is not None
            and re.fullmatch(
                f":{identity['project']}[.]{name}[.][1-9][0-9]*",
                review["registered"][name],
            )
            is not None
        )


def history(store, expected):
    listing = store.client.list_object_versions(
        Bucket=store.bucket, Prefix=f"releases/{store.target}/", **store.owner
    )
    rows = listing["Versions"]
    require(
        listing["IsTruncated"] is False
        and not listing.get("DeleteMarkers")
        and len(rows) == len(expected)
        and {(row["Key"], row["VersionId"], row["IsLatest"] is True) for row in rows}
        == expected
    )


def archives(store, review):
    revision = review["identity"]["revision"]
    versions = {}
    for name, expected in review["archives"].items():
        obj = store.client.get_object(
            Bucket=store.bucket,
            Key=f"release-input/{revision}/{name}.tar",
            ChecksumMode="ENABLED",
            **store.owner,
        )
        with obj["Body"] as stream:
            require(
                obj["ServerSideEncryption"] == "AES256"
                and obj["VersionId"] not in (None, "", "null")
                and obj["ContentLength"] > 0
            )
            observed = sha256()
            length = 0
            while chunk := stream.read(1024 * 1024):
                length += len(chunk)
                observed.update(chunk)
            require(length == obj["ContentLength"] and observed.hexdigest() == expected)
            versions[name] = obj["VersionId"]
    return versions


def setup(client, review, *, apply=None):
    """Stop on any ambiguity. Only an explicit write can claim the setup slot."""
    validate(review)
    identity = review["identity"]
    account, service, bucket = review["account"], identity["project"], review["bucket"]
    require(client("sts").get_caller_identity()["Account"] == account)
    s3 = client("s3")
    store = Store(s3, bucket, service, owner=account)
    coordination = Coordination(s3, bucket, service, account)
    original, tag, version = store.read("state")
    require(
        set(original) == {"generation", "mode", "candidate"}
        and original["mode"] == "closed"
        and original["candidate"] == ""
        and re.fullmatch("[a-f0-9]{32}", original["generation"]) is not None
        and version == review["original_version"]
    )
    first = (store.path("state"), version, True)
    history(store, {first})
    free = {slot: coordination.available(slot) for slot in coordination.SLOTS}
    versions = archives(store, review)

    def verify():
        check_serving_origin(
            client("lightsail"),
            service,
            identity,
            review["registered"],
            lambda seconds: None,
            manual=True,
        )
        _, etag = edge_jobs.gate(
            client("cloudfront-keyvaluestore"),
            review["edge"],
            identity["deployment"],
            "open",
        )
        return etag

    record = review | {"edge_etag": verify(), "archive_versions": versions}
    require(free == {slot: coordination.available(slot) for slot in coordination.SLOTS})
    history(store, {first})
    reviewed = digest(record)
    if apply is None:
        return reviewed
    require(apply == reviewed)
    # This distinct, nonnumeric claim cannot look like an Actions decision.
    claim = coordination.free("release") | {"run": "manual-baseline"}
    held = coordination.write("release", claim, etag=free["release"])

    def recheck():
        require(verify() == record["edge_etag"])
        for slot in ("backup", "drill"):
            require(coordination.available(slot) == free[slot])
        require(coordination.read("release")[:2] == (claim, held))

    recheck()
    history(store, {first})
    marker = "manual-baseline"
    marker_tag = store.write(marker, record)
    actual, etag, pin = store.read(marker)
    require(actual == record and etag == marker_tag)
    marker_entry = (store.path(marker), pin, True)
    recheck()
    history(store, {first, marker_entry})
    state = dict(
        mode="manual",
        candidate="",
        generation=uuid4().hex,
        baseline=reviewed,
        baseline_version=pin,
    )
    state_tag = store.write("state", state, etag=tag)
    actual, etag, current = store.read("state")
    require(actual == state and etag == state_tag and current != version)
    history(
        store, {(first[0], version, False), (first[0], current, True), marker_entry}
    )
    recheck()
    coordination.write("release", coordination.free("release"), etag=held)
    coordination.available("release")
    return reviewed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("review", type=Path)
    parser.add_argument("--apply", metavar="REVIEWED_SHA256")
    args = parser.parse_args()
    import boto3
    from botocore.config import Config

    config = Config(
        ignore_configured_endpoint_urls=True,
        retries={"total_max_attempts": 1},
        connect_timeout=3,
        read_timeout=20,
    )
    try:

        def client(name):
            return boto3.client(name, region_name="eu-central-1", config=config)

        result = setup(client, _protected(args.review), apply=args.apply)
    except Exception:
        raise SystemExit(
            "Stopped. Reconcile release slot, history and gate before retry."
        ) from None
    print(
        "Manual baseline recorded" if args.apply else "Read-only baseline check passed",
        result,
    )


if __name__ == "__main__":
    main()
