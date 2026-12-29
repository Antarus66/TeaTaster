"""Consume one protected maintenance request in a disposable worker."""

import os
import re
import sys

if __package__:
    from . import job, relay
else:
    import job
    import relay


def validate(env):
    job.require(env["AWS_REGION"] == job.REGION)
    target = re.fullmatch(
        f"arn:aws:lambda:{job.REGION}:([0-9]{{12}}):function:tea-job-[a-z-]+:{job.RUN}",
        env["TEA_JOB_VERSION_ARN"],
    )
    job.require(target is not None)
    account = target[1]
    job.require(env["TEA_JOB_OPERATION"] in relay.METHODS)
    patterns = {
        "TEA_SERVICE": "[a-z][a-z0-9-]{0,50}",
        "TEA_REVISION": "[a-f0-9]{40}",
        "TEA_CONFIGURATION_SHA256": job.HEX,
        "TEA_JOB_SOURCE_SHA256": job.HEX,
        "TEA_JOB_SOURCE_VERSION": job.RUN,
        "TEA_JOB_SOURCE_ARN": f"arn:aws:ssm:{job.REGION}:{account}:parameter/teawheel/jobs/[A-Za-z0-9_./-]+",
        "TEA_RELEASE_BUCKET": "[a-z0-9][a-z0-9-]{1,61}[a-z0-9]",
        "TEA_WORKER_RUN": job.RUN,
    }
    job.require(
        all(job.matches(pattern, env[key]) for key, pattern in patterns.items())
    )
    return account


def executor(operation):
    # The launcher can install only the implementation allowed on this worker.
    if operation in ("backup", "empty"):
        if __package__:
            from .backup_worker import execute
        else:
            from backup_worker import execute
    elif operation in ("provision", "migrate"):
        if __package__:
            from .setup_worker import execute
        else:
            from setup_worker import execute
    else:
        raise ValueError("Unsupported operation")
    return execute


def main():
    """Never accept a request body, operation or target from the command line."""
    try:
        job.require(len(sys.argv) == 1)
        env = os.environ
        account = validate(env)
        import boto3
        from botocore.config import Config

        config = Config(
            connect_timeout=2,
            read_timeout=3,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )

        def client(name):
            return boto3.client(name, region_name=job.REGION, config=config)

        job.require(client("sts").get_caller_identity()["Account"] == account)
        record = job.approved_record(client("ssm"), env)
        job.require(record["data"]["relay"]["bucket"] == env["TEA_RELEASE_BUCKET"])
        run = env["TEA_WORKER_RUN"]
        execute = executor(record["operation"])
        relay.consume(record, run, client, account, execute)
        return 0
    except Exception:
        print("Maintenance worker blocked", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
