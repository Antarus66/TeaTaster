"""Install reviewed settings on pre-staged code. No IAM, profile or trigger writes."""

from base64 import b64decode, b64encode
from hashlib import sha256
import json
import re
import ssl
import time

if __package__:
    from .tea_host.operations import CONTROLLER_JOBS, targets
else:
    from operations import CONTROLLER_JOBS, targets


def require(condition):
    if not condition:
        raise ValueError("Unconfirmed numbered release binding")


def encode(row):
    return json.dumps(row, sort_keys=True, allow_nan=False, separators=(",", ":"))


def digest(row):
    return sha256(encode(row).encode()).hexdigest()


def number(value):
    require(type(value) is int and value > 0)
    return str(value)


def plan(settings, pins):
    """Build only from protected setup and a separately authenticated pin reader."""
    account, service, bucket = (settings[k] for k in ("account", "service", "bucket"))
    require(re.fullmatch("[0-9]{12}", account))
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", service))
    require(re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket))
    require(re.fullmatch("[a-f0-9]{40}", settings["revision"]))
    require(re.fullmatch("[a-f0-9]{64}", settings["configuration"]))
    require(type(pins["through"]) is int and time.time() < pins["through"])
    require(pins["workflows"] == settings["workflows"])
    require(pins["revision"] == settings["revision"])
    require(re.fullmatch("[a-f0-9]{64}", pins["ci_sha256"]))
    number(pins["review_version"])
    require(set(pins["targets"]) == set(CONTROLLER_JOBS))
    require(set(settings["profiles"]) == set(CONTROLLER_JOBS))
    region = f"eu-central-1:{account}"
    fn = f"arn:aws:lambda:{region}:function:"
    ssm = f"arn:aws:ssm:{region}:parameter/teawheel/"
    versions = settings["versions"]
    require(set(versions) == set(CONTROLLER_JOBS) | {t[2] for t in targets()})
    arns = {key: fn + key + ":" + number(v) for key, v in versions.items()}
    workflows = settings["workflows"]
    require(
        set(workflows)
        == {
            "prepare.yml",
            "deploy.yml",
            "protected-release.yml",
            "frontend-architecture.yml",
        }
    )
    require(all(re.fullmatch("[a-f0-9]{64}", v) for v in workflows.values()))
    jobs = {side: {} for side in CONTROLLER_JOBS}
    common = dict(TEA_SERVICE=service, TEA_RELEASE_BUCKET=bucket)
    result = {}

    def add(name, role, env, package):
        require(len(encode(env).encode()) <= 4096)
        checksum = settings["packages"][package]
        require(re.fullmatch("[a-f0-9]{64}", checksum))
        result[name] = dict(
            arn=arns[name],
            role=f"arn:aws:iam::{account}:role/{role}",
            code=b64encode(bytes.fromhex(checksum)).decode(),
            runtime=settings["runtime"][name],
            environment=env,
        )

    for side, op, name, role, path in targets():
        pin = pins["targets"][side][op]
        require(re.fullmatch("[1-9][0-9]*", pin["TEA_JOB_SOURCE_VERSION"]))
        require(re.fullmatch("[a-f0-9]{64}", pin["TEA_JOB_SOURCE_SHA256"]))
        require(
            pin
            == dict(
                TEA_JOB_OPERATION=op,
                TEA_SERVICE=service,
                TEA_REVISION=settings["revision"],
                TEA_CONFIGURATION_SHA256=settings["configuration"],
                TEA_JOB_SOURCE_ARN=ssm + "jobs/" + path,
                TEA_JOB_SOURCE_VERSION=pin["TEA_JOB_SOURCE_VERSION"],
                TEA_JOB_SOURCE_SHA256=pin["TEA_JOB_SOURCE_SHA256"],
            )
        )
        jobs[side][op] = arns[name]
        add(
            name,
            role,
            common
            | pin
            | dict(
                TEA_CONTROLLER_VERSION_ARN=arns[side],
                TEA_JOB_VERSION_ARN=arns[name],
            ),
            "job",
        )

    for side, mapping in jobs.items():
        profile = settings["profiles"][side]
        require(set(pins["targets"][side]) == set(mapping))
        require(profile["jobs"] == mapping and profile["controller"] == arns[side])
        env = common | dict(
            TEA_ENVIRONMENT=side,
            TEA_CONTROLLER_VERSION_ARN=arns[side],
            TEA_PROFILE_ARN=ssm + "profiles/" + side,
            TEA_PROFILE_VERSION=number(profile["version"]),
            TEA_WORKFLOW_PINS=encode(workflows),
            TEA_REVISION=pins["revision"],
            TEA_CI_SHA256=pins["ci_sha256"],
            TEA_BINDING_EXPIRES=str(pins["through"]),
        )
        if side == "tea-prepare":
            # Only the public leaf travels with this numbered controller.
            # The worker's key and ticket never enter the installer.
            encoded = profile["certificate_der"]
            certificate = b64decode(encoded, validate=True)
            require(b64encode(certificate).decode() == encoded)
            require(sha256(certificate).hexdigest() == profile["certificate_sha256"])
            require(certificate[:2] == b"\x30\x82")
            require(int.from_bytes(certificate[2:4], "big") == len(certificate) - 4)
            ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT).load_verify_locations(
                cadata=certificate
            )
            env["TEA_WORKER_CERTIFICATE"] = encoded
        add(side, side + "-execution", env, "controller")
    return result


def runtime(row):
    """Pin ordered layers and stable network settings independently of Lambda defaults."""
    base = {
        key: row[key]
        for key in (
            "Runtime",
            "Handler",
            "Timeout",
            "MemorySize",
            "Architectures",
            "EphemeralStorage",
            "PackageType",
        )
    }
    vpc = row.get("VpcConfig", {})
    return digest(
        base
        | dict(
            layers=[layer["Arn"] for layer in row.get("Layers", [])],
            vpc=vpc.get("VpcId", ""),
            subnets=sorted(vpc.get("SubnetIds", [])),
            groups=sorted(vpc.get("SecurityGroupIds", [])),
            ipv6=vpc.get("Ipv6AllowedForDualStack", False),
            filesystems=row.get("FileSystemConfigs", []),
            dead_letter=row.get("DeadLetterConfig", {}),
        )
    )


def verify(row, name, target, version):
    arn = target["arn"].rsplit(":", 1)[0] if version == "$LATEST" else target["arn"]
    require(row["FunctionName"] == name and row["FunctionArn"] == arn)
    require(row["Version"] == version and row["State"] == "Active")
    require(row.get("LastUpdateStatus", "Successful") == "Successful")
    require(row["CodeSha256"] == target["code"] and row["Role"] == target["role"])
    require(row["Runtime"] == "python3.12" and row["PackageType"] == "Zip")
    require(
        row["Handler"]
        == (
            "deployment.release_runtime.handler"
            if name in CONTROLLER_JOBS
            else "job.handler"
        )
    )
    require(runtime(row) == target["runtime"])
    require("Error" not in row.get("Environment", {}))
    if version != "$LATEST":
        require(row["Environment"]["Variables"] == target["environment"])


def install(lam, settings, read_pins, *, apply=False):
    """Read all targets first. A failed write is reconciled on the next fresh run."""
    require(lam.meta.region_name == "eu-central-1")
    require(lam.meta.config.retries.get("total_max_attempts") == 1)
    require(lam.meta.config.ignore_configured_endpoint_urls is True)
    require(lam.meta.endpoint_url == "https://lambda.eu-central-1.amazonaws.com")
    pins = read_pins()
    approved = digest(pins)
    desired = plan(settings, pins)
    staged = {}

    def check_time():
        require(time.time() < pins["through"])

    def current(name):
        check_time()
        row = lam.get_function_configuration(FunctionName=name)
        verify(row, name, desired[name], "$LATEST")
        require(bool(row["RevisionId"]))
        return row

    def published(name):
        check_time()
        version = number(settings["versions"][name])
        row = lam.get_function_configuration(FunctionName=name, Qualifier=version)
        verify(row, name, desired[name], version)

    for name in desired:
        row = current(name)
        versions = lam.list_versions_by_function(FunctionName=name)
        require(not versions.get("NextMarker"))
        values = [v["Version"] for v in versions["Versions"]]
        require(values.count("$LATEST") == 1 and len(values) == len(set(values)))
        requested = settings["versions"][name]
        numbered = [int(v) for v in values if v != "$LATEST"]
        require(max(numbered, default=0) in (requested - 1, requested))
        if requested in numbered:
            published(name)
        else:
            staged[name] = row["RevisionId"]

    require(digest(read_pins()) == approved)
    check_time()
    if not apply:
        return {"pending": sorted(staged)}
    for name, revision in staged.items():
        target = desired[name]
        row = current(name)
        require(row["RevisionId"] == revision)
        if row.get("Environment", {}).get("Variables", {}) != target["environment"]:
            lam.update_function_configuration(
                FunctionName=name,
                RevisionId=revision,
                Environment={"Variables": target["environment"]},
            )
            lam.get_waiter("function_updated").wait(
                FunctionName=name,
                WaiterConfig={"Delay": 1, "MaxAttempts": 30},
            )
            row = current(name)
        require(row["Environment"]["Variables"] == target["environment"])
        check_time()
        response = lam.publish_version(
            FunctionName=name, CodeSha256=target["code"], RevisionId=row["RevisionId"]
        )
        require(response["Version"] == number(settings["versions"][name]))
        lam.get_waiter("published_version_active").wait(
            FunctionName=name,
            Qualifier=response["Version"],
            WaiterConfig={"Delay": 1, "MaxAttempts": 30},
        )
        published(name)

    for name in desired:
        published(name)
    require(digest(read_pins()) == approved)
    check_time()
    return {side: desired[side]["arn"] for side in CONTROLLER_JOBS}
