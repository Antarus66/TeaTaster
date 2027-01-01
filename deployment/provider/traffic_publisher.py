"""Publish one conditional drain receipt from independent, numbered observers."""

import json
import os
import re
import time
from functools import cache

from journal import unique

if __package__:
    from . import edge_jobs, relay, source_records
else:
    import edge_jobs
    import relay
    import source_records

REGION = "eu-central-1"
FUNCTION = (
    r"arn:aws:lambda:([a-z0-9-]+):([0-9]{12}):function:"
    r"tea-traffic-([pa])-(publisher|probe|activity):([1-9][0-9]*)"
)


def require(ok):
    if not ok:
        raise ValueError("Traffic evidence unavailable")


def challenge(event, env, client, account, side):
    """Derive every identity and freshness bound again on each read."""
    require(isinstance(event, dict) and set(event) == {"run", "nonce"})
    run, nonce = event["run"], event["nonce"]
    require(re.fullmatch("[1-9][0-9]*", run) and re.fullmatch("[a-f0-9]{32}", nonce))
    require(env["TEA_JOB_OPERATION"] == "drain")
    require(
        env["TEA_JOB_SOURCE_ARN"]
        == f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/jobs/{side}/drain"
    )
    record = source_records.approved_record(client("ssm"), env)
    data = record["data"]
    require(set(data) == {"relay", "locations", "database"})
    relay.check_sites(data["locations"])
    require(re.fullmatch(relay.HEX, data["database"]))
    target, base = relay.binding(record, run, account)
    require(target["Bucket"] == env["TEA_RELEASE_BUCKET"])
    path = base + nonce + "/"
    request, version = relay.load(client("s3"), target, path + "request.json")
    context = relay.current(record, run, client, account)
    base = f"releases/{record['service']}/"
    lock, lock_version = relay.load(client("s3"), target, base + "state.json")
    key = lock.get("decision", run)
    require(lock_version == context["lock"] and key in (run, run + "-publish"))
    decision, decision_version = relay.load(
        client("s3"), target, base + f"decisions/{key}.json"
    )
    require(decision_version == context["decision"])
    require((decision["action"] == "prepare") == (side == "p"))
    issued = request["issued"]
    require(
        type(issued) is int
        and max(record["observed"], context["expires"] - 1500) <= issued
    )
    expected = event | {
        "context": context,
        "source": relay.digest(record),
        "issued": issued,
    }
    require(relay.encode(request) == relay.encode(expected))
    require(0 <= time.time() - issued < 60)
    return request, version, data, target, path


def observer(arn, account, side, role):
    match = re.fullmatch(FUNCTION, arn)
    require(match and match.groups()[1:4] == (account, side, role))
    return match[1], match[5]


def invoke(client, arn, account, side, role, event):
    region, version = observer(arn, account, side, role)
    started = int(time.time())
    reply = client("lambda", region).invoke(
        FunctionName=arn, InvocationType="RequestResponse", Payload=relay.encode(event)
    )
    with reply["Payload"] as stream:
        raw = stream.read(4097)
    require(
        reply["StatusCode"] == 200
        and "FunctionError" not in reply
        and reply["ExecutedVersion"] == version
        and 0 < len(raw) <= 4096
    )
    result = json.loads(raw, object_pairs_hook=unique)
    observed = result["observed"]
    require(type(observed) is int and started <= observed <= time.time())
    return result


def observe(client, account, data):
    """Run in the independent location. No credentials enter the public request."""
    edge = data["relay"]["edge"]
    kvs = client("cloudfront-keyvaluestore")
    row = kvs.get_key(KvsARN=edge, Key="admission")
    deployment = json.loads(row["Value"], object_pairs_hook=unique)["deployment"]
    source = {"operation": "fenced", "data": {"edge": edge, "host": edge_jobs.HOST}}
    require(edge_jobs.fenced(source, [deployment], client, account) is True)
    return {"status": 503}


def execute(event, env, client, arn):
    match = re.fullmatch(FUNCTION, arn)
    require(match and arn == env["TEA_PUBLISHER_VERSION_ARN"])
    region, account, side, role, _ = match.groups()
    require(client("sts").get_caller_identity()["Account"] == account)
    initial = challenge(event, env, client, account, side)
    request, version, data, target, path = initial
    if int(time.time()) == request["issued"]:
        time.sleep(1)
    require(0 < int(time.time()) - request["issued"] < 60)
    binding = {"request": relay.digest(request), "version": version}
    if role == "probe":
        result = observe(client, account, data)
        require(challenge(event, env, client, account, side) == initial)
        return binding | result | {"observed": int(time.time())}

    require(role == "publisher" and region == REGION)
    locations = json.loads(env["TEA_TRAFFIC_LOCATIONS"], object_pairs_hook=unique)
    require(set(locations) == set(data["locations"]))
    regions = {observer(name, account, side, "probe")[0] for name in locations.values()}
    require(len(regions) == len(locations))
    require(
        observer(env["TEA_ACTIVITY_VERSION_ARN"], account, side, "activity")[0]
        == REGION
    )
    statuses = {}
    for site, name in locations.items():
        row = invoke(client, name, account, side, "probe", event)
        require(type(row["status"]) is int)
        require(row == binding | {"observed": row["observed"], "status": 503})
        statuses[site] = row["status"]

    # Activity must be measured after propagation by a distinct authority.
    activity = invoke(
        client, env["TEA_ACTIVITY_VERSION_ARN"], account, side, "activity", event
    )
    require(
        activity
        == binding
        | {
            "observed": activity["observed"],
            "database": data["database"],
            "active_writers": [],
            "running_jobs": [],
        }
    )
    proof = activity | {"locations": statuses}
    require(challenge(event, env, client, account, side) == initial)
    relay.check_drain(request, version, proof, data["locations"], data["database"])
    s3 = client("s3")
    key = path + "result.json"
    written = relay.create(s3, target, key, proof)
    require(relay.load(s3, target, key) == (proof, written))
    require(challenge(event, env, client, account, side) == initial)
    return {"published": True, "version": written}


def handler(event, context):
    """Event selectors only. Neither observer configuration nor verdicts are inputs."""
    try:
        import boto3
        from botocore.config import Config

        arn = context.invoked_function_arn
        require(context.function_version == arn.rsplit(":", 1)[1])

        @cache
        def client(name, region=REGION):
            config = Config(
                connect_timeout=2,
                read_timeout=12 if name == "lambda" else 3,
                retries={"total_max_attempts": 1},
                ignore_configured_endpoint_urls=True,
            )
            return boto3.client(name, region_name=region, config=config)

        return execute(event, os.environ, client, arn)
    except Exception:
        raise ValueError("Traffic evidence unavailable") from None
