"""Publish candidate recovery proof from separate inspector and live readbacks.

The inspector is a distinct, narrowly scoped protected writer. The request is
correlation only: it can never supply identity or recovery success.
"""

from datetime import datetime, timedelta, timezone
import os
import re
import time

from monitor import verified_drill

if __package__:
    from . import backup_publisher, recovery_jobs, relay, source_records
else:
    import backup_publisher
    import recovery_jobs
    import relay
    import source_records

HEX = r"[a-f0-9]{64}"


def require(value):
    if value is not True:
        raise ValueError("Candidate recovery evidence unavailable")


def latest(s3, target, prefix):
    result = s3.list_objects_v2(**target, Prefix=prefix + "/")
    require(result["IsTruncated"] is False and bool(result.get("Contents")))
    rows = result["Contents"]
    last = max(row["LastModified"] for row in rows)
    (key,) = [row["Key"] for row in rows if row["LastModified"] == last]
    require(re.fullmatch(prefix + r"/[a-f0-9]{32}\.json", key) is not None)
    row, version, modified = recovery_jobs.read(s3, target, key)
    require(modified == last)
    return key, row, version


def current(record, run, clients, account, settings):
    s3 = clients("s3")
    target = dict(Bucket=settings["release_bucket"], ExpectedBucketOwner=account)
    base = f"releases/{record['service']}/"
    request, request_version = relay.load(
        s3, target, base + "inspection-requests/" + run + ".json"
    )
    require(
        set(request)
        == {
            "revision",
            "deployment",
            "manifest",
            "version",
            "serving",
            "candidate",
            "issued",
        }
    )
    require(request["revision"] == record["revision"])
    require(
        all(
            re.fullmatch(HEX, request[k]) is not None
            for k in ("deployment", "manifest", "serving", "candidate")
        )
    )
    require(type(request["version"]) is int and request["version"] > 0)
    issued = recovery_jobs.instant(request["issued"])
    require(0 <= time.time() - issued.timestamp())
    state, state_version = relay.load(s3, target, base + "state.json")
    if state["mode"] == "locked":
        require(time.time() - issued.timestamp() < 1500)
        require(state["run"] == run and state.get("decision", run) == run)
        decision, decision_version = relay.load(
            s3, target, base + "decisions/" + run + ".json"
        )
        require(
            decision["run"] == run
            and decision["revision"] == record["revision"]
            and decision["owner"] == "7629380"
            and decision["action"] == "prepare"
        )
    else:
        require(
            state["mode"] == "private" and state["candidate"] == request["candidate"]
        )
        candidate, decision_version = relay.load(
            s3, target, base + "candidates/" + request["candidate"] + ".json"
        )
        require(
            candidate["prepared_by"] == run
            and relay.digest(candidate["identity"]) == request["candidate"]
        )
    edge = clients("cloudfront-keyvaluestore")
    tag = edge.describe_key_value_store(KvsARN=settings["edge"])["ETag"]
    row = edge.get_key(KvsARN=settings["edge"], Key="admission")
    import json
    from journal import unique

    gate = json.loads(row["Value"], object_pairs_hook=unique)
    require(
        tag
        and tag != "*"
        and edge.describe_key_value_store(KvsARN=settings["edge"])["ETag"] == tag
    )
    require(
        gate
        == dict(
            host=settings["host"],
            mode="closed",
            deployment=request["deployment"],
            version=1,
        )
    )
    return request, request_version, state_version, decision_version, tag


def inspect(record, run, clients, account, settings, request, request_version, now):
    target = dict(Bucket=settings["inspection_bucket"], ExpectedBucketOwner=account)
    key = f"inspections/{record['service']}/recovery_identity/{run}.json"
    row, version, modified = recovery_jobs.read(clients("s3"), target, key)
    require(
        set(row)
        == {
            "scope",
            "service",
            "revision",
            "configuration",
            "run",
            "request_version",
            "manifest",
            "identity",
            "restore_image",
            "observed",
            "expires",
        }
    )
    require(
        row["scope"] == "host"
        and row["service"] == record["service"]
        and row["run"] == run
    )
    require(
        row["revision"] == record["revision"]
        and row["configuration"] == record["configuration"]
    )
    require(
        row["manifest"] == request["manifest"]
        and row["request_version"] == request_version
    )
    require(type(row["observed"]) is int and type(row["expires"]) is int)
    require(
        record["observed"]
        <= row["observed"]
        <= modified.timestamp()
        <= now.timestamp()
        < row["expires"]
        <= min(row["observed"] + 300, record["expires"])
    )
    identity = row["identity"]
    fields = {
        "revision",
        "images",
        "configuration",
        "deployment",
        "service_version",
        "policy",
        "credential_version",
        "csp_mode",
        "csp_policy_version",
        "project",
        "host",
        "documents",
        "rollback",
        "source",
        "input_digest",
        "build",
    }
    require(isinstance(identity, dict) and set(identity) == fields)
    require(
        identity["revision"] == record["revision"]
        and identity["configuration"] == record["configuration"]
    )
    require(
        identity["deployment"] == request["deployment"]
        and identity["service_version"] == request["version"]
        and identity["host"] == settings["host"]
    )
    require(isinstance(identity["build"], dict) and bool(identity["build"]))
    images = identity["images"]
    require(
        isinstance(images, dict)
        and set(images) == {"api", "web", "gateway", "provision", "migrate"}
    )
    require(
        all(
            isinstance(value, str) and re.fullmatch("sha256:" + HEX, value) is not None
            for value in images.values()
        )
    )
    require(images["api"] == images["provision"] == images["migrate"])
    require(re.fullmatch("sha256:" + HEX, row["restore_image"]) is not None)
    serving = dict(identity, images={k: images[k] for k in ("api", "web", "gateway")})
    require(
        relay.digest(serving) == request["serving"]
        and relay.digest(identity) == request["candidate"]
    )
    lightsail = clients("lightsail")
    (service,) = lightsail.get_container_services(serviceName=record["service"])[
        "containerServices"
    ]
    require(
        service["arn"].startswith(
            f"arn:aws:lightsail:eu-central-1:{account}:ContainerService/"
        )
        and service["containerServiceName"] == record["service"]
        and service["power"] == "small"
        and type(service["scale"]) is int
        and service["scale"] == 1
        and service["state"] == "RUNNING"
        and not service.get("nextDeployment")
    )
    deployment = service["currentDeployment"]
    require(
        deployment["state"] == "ACTIVE"
        and deployment["version"] == request["version"]
        and set(deployment["containers"]) == {"api", "web", "gateway"}
    )
    require(
        deployment["containers"]["gateway"]["environment"]["TEA_DEPLOYMENT"]
        == request["deployment"]
    )
    registry = {
        row["image"]: row["digest"]
        for row in lightsail.get_container_images(serviceName=record["service"])[
            "containerImages"
        ]
    }
    for name in ("api", "web", "gateway"):
        require(registry[deployment["containers"][name]["image"]] == images[name])
    return row, version


def publish(record, run, clients, account, settings, check_pins):
    try:
        require(
            record["operation"] == "recovery"
            and re.fullmatch(r"[1-9][0-9]*", run) is not None
        )
        now = datetime.fromtimestamp(time.time(), timezone.utc)
        require(record["observed"] <= now.timestamp() < record["expires"])
        context = current(record, run, clients, account, settings)
        request, request_version = context[:2]
        identity, identity_version = inspect(
            record, run, clients, account, settings, request, request_version, now
        )
        s3 = clients("s3")
        target = dict(Bucket=record["data"]["bucket"], ExpectedBucketOwner=account)
        _, receipt, receipt_version = latest(s3, target, "receipts")
        drill_key, drill, drill_version = latest(s3, target, "drills")
        require(
            verified_drill(drill, record["data"]["database"], now) is True
            and drill["image"] == identity["restore_image"]
        )
        recovery_jobs.check_alarm(clients("cloudwatch"), record["data"], account, now)
        retained = backup_publisher.inventory(s3, target["Bucket"], account, now)
        require(
            all(now - created < timedelta(days=29) for _, created in retained.values())
        )
        proof = dict(
            service=record["service"],
            revision=record["revision"],
            configuration=record["configuration"],
            operation="recovery",
            subject=request["candidate"],
            database=record["data"]["database"],
            run=receipt["run"],
            receipt_version=receipt_version,
            retained={
                ref: [kind, created.isoformat()]
                for ref, (kind, created) in retained.items()
            },
            drill_key=drill_key,
            drill_version=drill_version,
            image=identity["restore_image"],
        )
        checked = recovery_jobs.verify_copy(s3, target, proof, retained, now, now)
        require(
            checked == receipt
            and timedelta()
            <= now - recovery_jobs.instant(receipt["created"])
            < timedelta(hours=26)
        )
        require(current(record, run, clients, account, settings) == context)
        require(
            inspect(
                record,
                run,
                clients,
                account,
                settings,
                request,
                request_version,
                datetime.fromtimestamp(time.time(), timezone.utc),
            )
            == (identity, identity_version)
        )
        require(check_pins() is True)
        key = f"release-verification/{record['service']}/recovery/{request['candidate']}.json"
        version = relay.create(s3, target, key, proof)
        require(
            recovery_jobs.recovery(
                record, [request["candidate"], {"mode": "standard"}], clients, account
            )
            is True
        )
        require(recovery_jobs.read(s3, target, key)[1] == version)
        require(current(record, run, clients, account, settings) == context)
        require(
            inspect(
                record,
                run,
                clients,
                account,
                settings,
                request,
                request_version,
                datetime.fromtimestamp(time.time(), timezone.utc),
            )
            == (identity, identity_version)
        )
        require(check_pins() is True)
        return version
    except Exception:
        raise ValueError("Candidate recovery evidence unavailable") from None


def handler(event, context):
    try:
        import boto3
        from botocore.config import Config

        require(set(event) == {"run"} and isinstance(event["run"], str))
        env = os.environ
        arn = context.invoked_function_arn
        require(
            arn == env["TEA_PUBLISHER_VERSION_ARN"]
            and re.fullmatch(
                r"arn:aws:lambda:eu-central-1:[0-9]{12}:function:[a-zA-Z0-9-_]+:[1-9][0-9]*",
                arn,
            )
            is not None
        )
        account = arn.split(":")[4]
        config = Config(
            connect_timeout=2,
            read_timeout=4,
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

        require(client("sts").get_caller_identity()["Account"] == account)
        source_env = dict(env)
        require(source_env["TEA_JOB_OPERATION"] == "recovery")
        require(
            source_env["TEA_JOB_SOURCE_ARN"]
            == f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/jobs/p/recovery"
        )
        record = source_records.approved_record(client("ssm"), source_env)
        settings = dict(
            release_bucket=env["TEA_RELEASE_BUCKET"],
            inspection_bucket=env["TEA_INSPECTION_BUCKET"],
            edge=env["TEA_EDGE_ARN"],
            host=env["TEA_PUBLIC_HOST"],
        )
        require(
            all(
                re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", settings[k])
                is not None
                for k in ("release_bucket", "inspection_bucket")
            )
        )
        require(
            re.fullmatch(
                f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+",
                settings["edge"],
            )
            is not None
        )
        require(settings["host"] == "www.teawheel.com")

        def check_pins():
            return source_records.approved_record(client("ssm"), source_env) == record

        version = publish(record, event["run"], client, account, settings, check_pins)
        return {"published": True, "version": version}
    except Exception:
        raise ValueError("Candidate recovery evidence unavailable") from None
