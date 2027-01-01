"""Independent candidate inspector. Missing trusted upstream evidence blocks output."""

from datetime import datetime, timezone
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import time

from builds import selected, stage_archives
from cloud import deployment, inspect_service
from github_reader import GitHub
from recovery import source as database_source

if __package__:
    from . import inspection, recovery_jobs, recovery_publisher, relay, source_records
    from .tea_host.authority_checks import Authority
else:
    import inspection
    import recovery_jobs
    import recovery_publisher
    import relay
    import source_records
    from authority_checks import Authority

HEX = r"[a-f0-9]{64}"


def require(value):
    if value is not True:
        raise ValueError("Candidate inspection unavailable")


def parameter(ssm, reference, account):
    """Use only the latest approved version; never log decrypted values."""
    require(isinstance(reference, dict) and set(reference) == {"arn", "version"})
    arn, version = reference["arn"], reference["version"]
    require(
        isinstance(arn, str)
        and arn.startswith(f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/")
    )
    require(type(version) is int and version > 0)
    row = ssm.get_parameter(Name=arn, WithDecryption=True)["Parameter"]
    require(
        row["ARN"] == arn
        and row["Type"] == "SecureString"
        and row["Version"] == version
    )
    require(isinstance(row["Value"], str) and bool(row["Value"].strip()))
    return row["Value"]


def inputs(record, run, client, account, request_version, name):
    """Read an independently written, run-bound observation, not an event field."""
    s3 = client("s3")
    target = dict(Bucket=record["data"]["input_bucket"], ExpectedBucketOwner=account)
    key = f"inspector-inputs/{record['service']}/{name}/{run}.json"
    row, version, modified = recovery_jobs.read(s3, target, key)
    require(
        set(row)
        == {
            "scope",
            "service",
            "revision",
            "configuration",
            "run",
            "request_version",
            "observed",
            "expires",
            "data",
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
        and row["request_version"] == request_version
    )
    require(type(row["observed"]) is int and type(row["expires"]) is int)
    require(
        record["observed"]
        <= row["observed"]
        <= modified.timestamp()
        <= time.time()
        < row["expires"]
        <= min(row["observed"] + 300, record["expires"])
    )
    return row, version


def inspect(record, manifest, run, client, account, github, check_pins, check_time):
    """Reconstruct identity using only independently read provider inputs."""
    require(
        record["operation"] == "inspector"
        and re.fullmatch(r"[1-9][0-9]*", run) is not None
    )
    data = record["data"]
    require(
        set(data)
        == {
            "config",
            "secrets",
            "github",
            "workflow_pins",
            "reviewers_unavailable",
            "release_bucket",
            "inspection_bucket",
            "input_bucket",
            "edge",
            "review",
        }
    )
    config = data["config"]
    require(
        isinstance(config, dict)
        and config["service"] == record["service"]
        and config["region"] == "eu-central-1"
    )
    require(
        relay.digest(config) == record["configuration"] == manifest["configuration"]
    )
    require(
        config["host"] == manifest["host"]
        and config["deployment"] == manifest["deployment"]
        and database_source(config["database"]) == manifest["database"]
    )
    require(
        manifest["revision"] == record["revision"]
        and manifest["service"] == record["service"]
        and manifest["operation"] == "publish"
    )
    settings = dict(
        release_bucket=data["release_bucket"],
        inspection_bucket=data["inspection_bucket"],
        edge=data["edge"],
        host=config["host"],
    )
    context = recovery_publisher.current(record, run, client, account, settings)
    request, request_version = context[:2]
    require(request["manifest"] == relay.digest(manifest))
    now = datetime.fromtimestamp(time.time(), timezone.utc)
    require(github.trusted_workflows(record["revision"], "tea-prepare") is True)
    build = selected(github, record["revision"], now)
    association, association_version = inputs(
        record, run, client, account, request_version, "association"
    )
    association_data = association["data"]
    require(
        set(association_data) == {"build", "ids", "names", "digests"}
        and association_data["build"] == build
    )
    with TemporaryDirectory() as folder:
        image_ids, _ = stage_archives(
            github, record["revision"], build, Path(folder), manifest, now
        )
    require(association_data["ids"] == image_ids)
    names, digests = association_data["names"], association_data["digests"]
    require(set(names) == set(digests) == {"api", "web", "gateway"})
    require(
        all(
            re.fullmatch(rf":{record['service']}\.{name}\.[1-9][0-9]*", names[name])
            is not None
            and re.fullmatch("sha256:" + HEX, digests[name]) is not None
            for name in names
        )
    )
    refs = data["secrets"]
    require(isinstance(refs, dict) and set(refs) == {"origin", "api", "journal"})
    ssm = client("ssm")
    secrets = {"origin": parameter(ssm, refs["origin"], account)}
    for group in ("api", "journal"):
        require(isinstance(refs[group], dict))
        secrets[group] = {
            key: parameter(ssm, ref, account) for key, ref in refs[group].items()
        }
    desired = deployment(config, names, secrets)
    version = inspect_service(client("lightsail"), desired, digests, check=check_time)
    require(type(version) is int and version > 0 and version == request["version"])
    serving = dict(
        revision=record["revision"],
        images=digests,
        configuration=manifest["configuration"],
        deployment=manifest["deployment"],
        service_version=version,
        policy=manifest["policy"],
        credential_version=manifest["credential_version"],
        csp_mode=desired["containers"]["gateway"]["environment"]["CSP_MODE"],
        csp_policy_version=manifest["csp_policy_version"],
        project=record["service"],
        host=manifest["host"],
        documents=manifest["documents"],
        rollback=manifest["rollback"],
        source=manifest["source"],
        input_digest=manifest["input"],
        build=build,
    )
    require(relay.digest(serving) == request["serving"])
    receipt_record = dict(
        record, operation="setup_receipt", data={"bucket": data["inspection_bucket"]}
    )
    for job in ("provision", "migrate"):
        receipt = inspection.setup_receipt(
            receipt_record, [job, relay.digest(serving)], client, account
        )
        require(
            receipt
            == dict(
                job=job,
                deployment=relay.digest(serving),
                revision=record["revision"],
                image=digests["api"],
                status="succeeded",
            )
        )
    identity = dict(
        serving,
        images=digests | {"provision": digests["api"], "migrate": digests["api"]},
    )
    candidate = relay.digest(identity)
    require(candidate == request["candidate"])
    probe, probe_version = inputs(
        record, run, client, account, request_version, "probe"
    )
    require(
        probe["data"]
        == dict(
            candidate=candidate,
            service_version=version,
            image=image_ids["api"],
            database=manifest["database"],
            probe="config.probe",
            exit_code=0,
            pending_migrations=[],
        )
    )
    require(type(probe["data"]["exit_code"]) is int)
    require(
        recovery_publisher.current(record, run, client, account, settings) == context
    )
    require(
        inputs(record, run, client, account, request_version, "association")
        == (association, association_version)
    )
    require(
        inputs(record, run, client, account, request_version, "probe")
        == (probe, probe_version)
    )
    require(
        selected(
            github,
            record["revision"],
            datetime.fromtimestamp(time.time(), timezone.utc),
        )
        == build
    )
    require(
        inspect_service(client("lightsail"), desired, digests, check=check_time)
        == version
    )
    require(check_pins() is True)
    observed = int(time.time())
    expiry = min(
        observed + 300,
        record["expires"],
        manifest["expires"],
        association["expires"],
        probe["expires"],
    )
    require(observed < expiry)
    return (
        dict(
            scope="host",
            service=record["service"],
            revision=record["revision"],
            configuration=record["configuration"],
            run=run,
            request_version=request_version,
            manifest=request["manifest"],
            identity=identity,
            restore_image=image_ids["api"],
            observed=observed,
            expires=expiry,
        ),
        context,
        association_version,
        probe_version,
    )


def publish(record, manifest, run, client, account, github, check_pins, check_time):
    try:
        identity, context, association_version, probe_version = inspect(
            record, manifest, run, client, account, github, check_pins, check_time
        )
        data = record["data"]
        target = dict(Bucket=data["inspection_bucket"], ExpectedBucketOwner=account)
        s3 = client("s3")
        candidate = relay.digest(identity["identity"])
        evidence = relay.digest(
            dict(
                association=association_version,
                probe=probe_version,
                request=identity["request_version"],
            )
        )
        ready = dict(
            scope="host",
            operation="ready",
            key=candidate,
            service=record["service"],
            revision=record["revision"],
            configuration=record["configuration"],
            observed=identity["observed"],
            expires=identity["expires"],
            evidence=evidence,
            data=dict(
                probe="config.probe",
                exit_code=0,
                database=manifest["database"],
                pending_migrations=[],
            ),
        )
        require(check_pins() is True)
        identity_key = f"inspections/{record['service']}/recovery_identity/{run}.json"
        ready_key = f"inspections/{record['service']}/ready/{candidate}.json"
        identity_version = relay.create(s3, target, identity_key, identity)
        ready_version = relay.create(s3, target, ready_key, ready)
        ready_record = dict(
            record,
            operation="ready",
            data={
                "bucket": data["inspection_bucket"],
                "database": manifest["database"],
            },
        )
        require(inspection.ready(ready_record, [candidate], client, account) is True)
        require(recovery_jobs.read(s3, target, identity_key)[1] == identity_version)
        require(recovery_jobs.read(s3, target, ready_key)[1] == ready_version)
        settings = dict(
            release_bucket=data["release_bucket"],
            inspection_bucket=data["inspection_bucket"],
            edge=data["edge"],
            host=data["config"]["host"],
        )
        require(
            recovery_publisher.current(record, run, client, account, settings)
            == context
        )
        require(
            inputs(
                record, run, client, account, identity["request_version"], "association"
            )[1]
            == association_version
        )
        require(
            inputs(record, run, client, account, identity["request_version"], "probe")[
                1
            ]
            == probe_version
        )
        require(check_pins() is True)
        recovery_record = dict(record, operation="recovery")
        observed, observed_version = recovery_publisher.inspect(
            recovery_record,
            run,
            client,
            account,
            settings,
            context[0],
            context[1],
            datetime.fromtimestamp(time.time(), timezone.utc),
        )
        require(observed == identity and observed_version == identity_version)
        serving = dict(
            identity["identity"],
            images={
                key: identity["identity"]["images"][key]
                for key in ("api", "web", "gateway")
            },
        )
        receipt_record = dict(
            record,
            operation="setup_receipt",
            data={"bucket": data["inspection_bucket"]},
        )
        for job in ("provision", "migrate"):
            receipt = inspection.setup_receipt(
                receipt_record, [job, relay.digest(serving)], client, account
            )
            require(
                receipt
                == dict(
                    job=job,
                    deployment=relay.digest(serving),
                    revision=record["revision"],
                    image=serving["images"]["api"],
                    status="succeeded",
                )
            )
        require(
            selected(
                github,
                record["revision"],
                datetime.fromtimestamp(time.time(), timezone.utc),
            )
            == identity["identity"]["build"]
        )
        require(check_pins() is True)
        return {"identity_version": identity_version, "ready_version": ready_version}
    except Exception:
        raise ValueError("Candidate inspection unavailable") from None


def handler(event, context):
    """Use numbered Lambda settings and reviewed sources; the event selects only a run."""
    try:
        import os

        import boto3
        from botocore.config import Config

        require(set(event) == {"run"} and isinstance(event["run"], str))
        env = dict(os.environ)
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
        require(env["TEA_JOB_OPERATION"] == "inspector")
        root = f"arn:aws:ssm:eu-central-1:{account}:parameter/teawheel/jobs/"
        require(env["TEA_JOB_SOURCE_ARN"] == root + "inspector")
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
        ssm = client("ssm")
        record = source_records.approved_record(ssm, env)
        reference = record["data"]["review"]
        require(
            set(reference) == {"arn", "version", "sha256"}
            and reference["arn"] == root + "p/reviewed"
        )
        review_env = dict(
            env,
            TEA_JOB_OPERATION="reviewed",
            TEA_JOB_SOURCE_ARN=reference["arn"],
            TEA_JOB_SOURCE_VERSION=str(reference["version"]),
            TEA_JOB_SOURCE_SHA256=reference["sha256"],
        )
        review = source_records.approved_record(ssm, review_env)
        manifest = source_records.reviewed(review, [record["revision"]], None, account)
        require(manifest["configuration"] == record["configuration"])
        data = record["data"]
        for key in ("release_bucket", "inspection_bucket", "input_bucket"):
            require(
                re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", data[key]) is not None
            )
        require(
            re.fullmatch(
                f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+",
                data["edge"],
            )
            is not None
        )
        token = parameter(ssm, data["github"], account)
        require(data["reviewers_unavailable"] is True)
        authority = Authority(token, True)
        github = GitHub(token, data["workflow_pins"], authority)

        def check_time(seconds=0):
            remaining = context.get_remaining_time_in_millis()
            require(type(remaining) is int and remaining > (seconds + 15) * 1000)

        github.set_deadline(check_time)

        def check_pins():
            if (
                source_records.approved_record(ssm, env) != record
                or source_records.approved_record(ssm, review_env) != review
            ):
                return False
            if parameter(ssm, data["github"], account) != token:
                return False
            for value in (
                data["secrets"]["origin"],
                *data["secrets"]["api"].values(),
                *data["secrets"]["journal"].values(),
            ):
                parameter(ssm, value, account)
            check_time()
            return True

        result = publish(
            record,
            manifest,
            event["run"],
            client,
            account,
            github,
            check_pins,
            check_time,
        )
        return {"published": True} | result
    except Exception:
        raise ValueError("Candidate inspection unavailable") from None
