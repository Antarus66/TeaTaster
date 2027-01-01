"""Compile all job source pins from an independent review, without write access."""

import argparse
import json
import re
import sys
import time

from journal import unique

if __package__:
    from . import source_records
    from .tea_host.operations import COMMON_JOBS, CONTROLLER_JOBS, targets
else:
    import source_records
    from operations import COMMON_JOBS, CONTROLLER_JOBS, targets

OPERATIONS = COMMON_JOBS.union(*CONTROLLER_JOBS.values())


def require(condition):
    if not condition:
        raise ValueError("Incomplete source review")


def refresh(ssm, account, service, revision, configuration, after, through):
    """Run only in the protected installer. Never accept records from a build."""
    require(re.fullmatch("[0-9]{12}", account))
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", service))
    require(re.fullmatch("[a-f0-9]{40}", revision))
    require(re.fullmatch(source_records.HEX, configuration))
    require(type(after) is int and type(through) is int)
    require(0 < after <= time.time() < through)
    root = f"arn:aws:ssm:{source_records.REGION}:{account}:parameter/teawheel"
    review_arn = f"{root}/reviews/{service}"

    def review():
        row = ssm.get_parameter(Name=review_arn, WithDecryption=True)["Parameter"]
        require(row["ARN"] == review_arn and row["Type"] == "SecureString")
        require(type(row["Version"]) is int and row["Version"] > 0)
        require(after <= row["LastModifiedDate"].timestamp() <= time.time())
        data = json.loads(row["Value"], object_pairs_hook=unique)
        require(set(data) == {"service", "revision", "configuration", "expires", "sources"})
        require(data["service"] == service and data["revision"] == revision)
        require(data["configuration"] == configuration)
        require(type(data["expires"]) is int and data["expires"] >= through)
        require(set(data["sources"]) == {path for *_, path in targets()})
        return row["Version"], data

    version, approval = review()
    pins = {role: {} for role in CONTROLLER_JOBS}
    shared = {}
    for controller, operation, _, _, path in targets():
        source = approval["sources"][path]
        require(set(source) == {"version", "sha256"})
        require(type(source["version"]) is int and source["version"] > 0)
        require(re.fullmatch(source_records.HEX, source["sha256"]))
        env = dict(
            TEA_JOB_OPERATION=operation,
            TEA_SERVICE=service,
            TEA_REVISION=revision,
            TEA_CONFIGURATION_SHA256=configuration,
            TEA_JOB_SOURCE_ARN=f"{root}/jobs/{path}",
            TEA_JOB_SOURCE_VERSION=str(source["version"]),
            TEA_JOB_SOURCE_SHA256=source["sha256"],
        )
        record = source_records.approved_record(ssm, env)
        require(after <= record["observed"] and record["expires"] >= approval["expires"])
        if operation == "reviewed":
            manifest = source_records.reviewed(record, [revision], None, account)
            require(manifest["operation"] == "publish")
            require(manifest["expires"] == approval["expires"])
        if operation in COMMON_JOBS:
            require(shared.setdefault(operation, source["sha256"]) == source["sha256"])
        pins[controller][operation] = env

    # Never carry forward a partial set or extend the independent review.
    require(review() == (version, approval) and time.time() < through)
    return dict(review_version=version, through=through, targets=pins)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("account", "service", "revision", "configuration", "after", "through"):
        kind = int if name in ("after", "through") else str
        parser.add_argument("--" + name, type=kind, required=True)
    args = vars(parser.parse_args())
    try:
        import boto3
        from botocore.config import Config

        config = Config(
            connect_timeout=2, read_timeout=3,
            retries={"total_max_attempts": 1}, ignore_configured_endpoint_urls=True,
        )
        ssm = boto3.client("ssm", region_name=source_records.REGION, config=config)
        result = refresh(ssm, **args)
    except Exception:
        print("Release source refresh blocked", file=sys.stderr)
        return 1
    print(json.dumps(result, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
