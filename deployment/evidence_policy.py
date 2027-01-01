"""Generate offline S3 policy fragments for distinct evidence principals."""

import argparse
import json
import re

from recovery_setup import allow, policy


def render(bucket, service, *, manual_revision=None):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket) or not re.fullmatch(
        "[a-z][a-z0-9-]{0,50}", service
    ):
        raise ValueError("Invalid evidence target")
    arn = f"arn:aws:s3:::{bucket}"
    prefix = arn + "/releases/" + service + "/"
    state = prefix + "state.json"
    metadata = allow(["s3:GetBucketVersioning", "s3:GetBucketPublicAccessBlock"], arn)
    deny = dict(
        Effect="Deny",
        Resource=[arn, arn + "/*"],
        Action=["s3:DeleteObject*", "s3:PutBucket*", "s3:PutLifecycleConfiguration"],
    )

    def read(*resources):
        return allow(["s3:GetObject"], list(resources))

    def put(*resources, replace=False):
        conditions = {"StringEquals": {"s3:x-amz-server-side-encryption": "AES256"}}
        if replace:
            conditions["Null"] = {"s3:if-match": "false"}
        else:
            conditions["StringEquals"]["s3:if-none-match"] = "*"
        return allow(["s3:PutObject"], list(resources), **conditions)

    def objects(folder):
        return prefix + folder + "/*.json"

    lock = [
        metadata,
        deny,
        read(state),
        put(state, replace=True),
        put(objects("decisions")),
    ]
    proofs = ("submitted", "verified", "bursts", "observations")
    result = {
        "initialize": policy(metadata, deny, put(state)),
        "prepare": policy(
            *lock,
            read(objects("candidates")),
            put(objects("candidates"), objects("inspection-requests")),
        ),
        "admission": policy(
            *lock,
            read(objects("candidates"), *(objects(k) for k in proofs)),
            put(objects("smoke"), objects("approved")),
        ),
    }
    for key in proofs:
        path = objects(key)
        result[key] = policy(
            metadata, deny, read(path), put(path), put(path, replace=True)
        )
    slots = {
        op: f"{arn}/coordination/{service}/{op}.json"
        for op in ("release", "backup", "drill")
    }
    result["coordinate-initialize"] = policy(metadata, deny, put(*slots.values()))
    for op, path in slots.items():
        result["coordinate-" + op] = policy(
            metadata, deny, read(*slots.values()), put(path, replace=True)
        )
    if manual_revision is not None:
        if not re.fullmatch("[a-f0-9]{40}", manual_revision):
            raise ValueError("Invalid manual release revision")
        marker = prefix + "manual-baseline.json"
        # Separate add-on for the prepare controller and registration readers.
        result["manual-reader"] = policy(read(marker))
        result["manual-setup"] = policy(
            metadata,
            deny,
            allow(
                ["s3:ListBucketVersions"],
                arn,
                StringEquals={"s3:prefix": f"releases/{service}/"},
            ),
            read(
                state,
                marker,
                *slots.values(),
                *(
                    f"{arn}/release-input/{manual_revision}/{name}.tar"
                    for name in ("api", "web", "gateway")
                ),
            ),
            put(marker),
            put(state, slots["release"], replace=True),
        )
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bucket", required=True)
    parser.add_argument("--service", required=True)
    parser.add_argument("--manual-revision")
    args = parser.parse_args()
    print(
        json.dumps(
            render(args.bucket, args.service, manual_revision=args.manual_revision),
            indent=2,
        )
    )
