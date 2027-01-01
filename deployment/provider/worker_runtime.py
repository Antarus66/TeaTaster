"""Private numbered launcher and watchdog. No event-supplied settings."""

from datetime import datetime
import os
import re
import time

if __package__:
    from . import edge_jobs, relay, source_records, worker_cleanup, worker_lifecycle
else:
    import edge_jobs
    import relay
    import source_records
    import worker_cleanup
    import worker_lifecycle


def readback(client, env, plan, digest):
    account = plan["account"]
    service = plan["service"]
    run = plan["run"]
    op = plan["operation"]
    target = dict(Bucket=env["TEA_RELEASE_BUCKET"], ExpectedBucketOwner=account)
    s3 = client("s3")
    relay.require(env["TEA_PLAN_SHA256"] == digest == relay.digest(plan))
    relay.require(
        plan["revision"] == env["TEA_REVISION"] and service == env["TEA_SERVICE"]
    )
    for slot in ("release", "backup", "drill"):
        row, _ = relay.load(s3, target, f"coordination/{service}/{slot}.json")
        relay.require(set(row) == {"slot", "run", "generation"} and row["slot"] == slot)
        relay.require(re.fullmatch("[a-f0-9]{32}", row["generation"]))
        relay.require(row["run"] == (run if slot == "release" else ""))
    operation = "reviewed" if op == "registration" else op
    relay.require(env["TEA_JOB_OPERATION"] == operation)
    relay.require(
        env["TEA_JOB_SOURCE_ARN"]
        == f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/jobs/p/{operation}"
    )
    record = source_records.approved_record(client("ssm"), env)
    relay.require(
        record["observed"] <= plan["issued"] and record["expires"] >= plan["expires"]
    )
    if op != "registration":
        binding, prefix = relay.binding(record, run, account)
        relay.require(binding == target)
        request, version = relay.load(s3, target, prefix + "request.json")
        relay.require(version == env["TEA_REQUEST_VERSION"])
        relay.verify(record, run, request, client, account)
        relay.require(plan["expires"] <= relay.deadline(record, request))
        return True

    # Registration precedes the first close. A serving predecessor is required
    # for this upgrade path. An empty installation follows a separate procedure.
    manifest = source_records.reviewed(record, [plan["revision"]], None, account)
    relay.require(manifest["operation"] == "publish")
    base = f"releases/{service}/"
    decision, version = relay.load(s3, target, base + f"decisions/{run}.json")
    issued = datetime.fromisoformat(decision["issued"])
    relay.require(version == plan["decision_version"] and issued.tzinfo is not None)
    relay.require(
        issued.timestamp()
        <= plan["issued"]
        < plan["expires"]
        <= issued.timestamp() + 1500
    )
    state, lock = relay.load(s3, target, base + "state.json")
    relay.require(lock == plan["lock_version"])
    prior = state["previous"]
    manual = prior["mode"] == "manual"
    if manual:
        previous, version = relay.load(s3, target, base + "manual-baseline.json")
        identity = previous["identity"]
        relay.require(
            prior["candidate"] == ""
            and decision["authorization"] == "release"
            and decision["candidate"] == ""
            and version == prior["baseline_version"]
            and relay.digest(previous) == prior["baseline"]
            and identity["database"] == manifest["database"]
            and previous["account"] == account
            and previous["bucket"] == target["Bucket"]
            and previous["edge"] == env["TEA_EDGE_ARN"]
        )
    else:
        key = prior["candidate"]
        relay.require(prior["mode"] == "public" and re.fullmatch(relay.HEX, key))
        previous, _ = relay.load(s3, target, base + "candidates/" + key + ".json")
        identity = previous["identity"]
        relay.require(relay.digest(identity) == key)
    relay.require(identity["project"] == service)
    relay.require(identity["host"] == manifest["host"] == edge_jobs.HOST)
    relay.require(
        identity["deployment"] != manifest["deployment"]
        and re.fullmatch(relay.HEX, identity["deployment"])
    )
    edge = env["TEA_EDGE_ARN"]
    relay.require(
        re.fullmatch(
            f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+", edge
        )
    )
    _, etag = edge_jobs.gate(
        client("cloudfront-keyvaluestore"), edge, identity["deployment"], "open"
    )
    if manual:
        relay.require(previous["edge_etag"] == etag)
    return True


def handler(event, context):
    try:
        env = os.environ
        arn = context.invoked_function_arn
        relay.require(event == {} and arn == env["TEA_RUNTIME_VERSION_ARN"])
        match = re.fullmatch(
            r"arn:aws:lambda:eu-central-1:([0-9]{12}):function:tea-worker-(supervisor|watchdog|inventory|cleanup):([1-9][0-9]*)",
            arn,
        )
        relay.require(match and match[3] == context.function_version)
        import boto3
        from botocore.config import Config

        config = Config(
            connect_timeout=2,
            read_timeout=3,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )
        cache = {}

        def client(name):
            if name not in cache:
                cache[name] = boto3.client(
                    name, region_name="eu-central-1", config=config
                )
            return cache[name]

        args = dict(
            s3=client("s3"),
            sts=client("sts"),
            ec2=client("ec2"),
            account=match[1],
            bucket=env["TEA_RELEASE_BUCKET"],
            clock=time.time,
            plan_pin=(
                env["TEA_PLAN_KEY"],
                env["TEA_PLAN_VERSION"],
                env["TEA_PLAN_SHA256"],
            ),
            readback=lambda plan, digest: readback(client, env, plan, digest),
        )
        if match[2] == "watchdog":
            return worker_lifecycle.watchdog(
                **args, remaining=context.get_remaining_time_in_millis, wait=time.sleep
            )

        def policy_check(plan):
            return worker_cleanup.deadline(
                client("iam"), plan, env["TEA_WORKER_POLICY_SHA256"]
            )

        args["policy_check"] = policy_check
        if match[2] == "inventory":
            return worker_cleanup.capture(**args)
        if match[2] == "cleanup":
            return worker_cleanup.verify(
                **args,
                inventory_pin=(
                    env["TEA_INVENTORY_KEY"],
                    env["TEA_INVENTORY_VERSION"],
                    env["TEA_INVENTORY_SHA256"],
                ),
                receipt_pin=(
                    env["TEA_TERMINATION_KEY"],
                    env["TEA_TERMINATION_VERSION"],
                    env["TEA_TERMINATION_SHA256"],
                ),
            )
        relay.require(context.get_remaining_time_in_millis() > 60000)
        return {"instance": worker_lifecycle.launch(**args)}
    except Exception:
        raise worker_lifecycle.Unconfirmed(
            "Keep lock. Reconcile worker state."
        ) from None
