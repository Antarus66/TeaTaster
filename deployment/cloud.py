"""Private release controller. Keep authority in separate deployment roles."""

import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from config.deployment import (
    API_KEYS as API_KEYS,
    BUDGETS,
    JOURNAL_KEYS,
    InvalidSetting,
    domain,
    validate_journal_identity,
)
from config.managed import (
    connection_options,
    managed_mail_environment,
    serving_inputs,
    validate_api_secret_names,
)
from dispatch import authorize
from performance import verify
from release import decision, digest as fingerprint

IMAGES = {"api", "web", "gateway"}
HEX = r"[a-f0-9]{64}"


def setup_action(*, authenticated, approved, existing, wanted, owner_verified):
    """Plan a single checkpoint. Never infer authorization from a session."""
    if not authenticated:
        return "login"
    if not owner_verified:
        return "stop"
    if existing is not None:
        return "reuse" if existing == wanted else "collision"
    return "create" if approved else "await-approval"


def validate_secret_names(secrets, mail_environment):
    """Check both references and resolved credentials before use."""
    if set(secrets) != {"origin", "api", "journal"} or set(
        secrets["journal"]
    ) != set(JOURNAL_KEYS):
        raise ValueError("Invalid secret recipients")
    try:
        validate_api_secret_names(mail_environment, secrets["api"])
    except InvalidSetting:
        raise ValueError("Invalid secret recipients") from None


def validate_credential_access_review(config):
    """Require the digest of the review stored outside the deployment request."""
    review = config.get("credential_access_review")
    if type(review) is not str or not re.fullmatch(HEX, review) or int(review, 16) == 0:
        raise ValueError("Missing credential access review")


def deployment(config, images, secrets):
    """Build the AWS SDK request in memory only. Never print or persist it."""
    name = config["service"]
    if (
        not re.fullmatch(r"[a-z][a-z0-9-]{0,50}", name)
        or set(images) != IMAGES
        or not all(
            re.fullmatch(":" + name + r"\." + k + r"\.[1-9][0-9]*", v)
            for k, v in images.items()
        )
    ):
        raise ValueError("Only versioned service images are eligible")
    validate_credential_access_review(config)
    host = domain(config["host"], "host")
    endpoint = domain(config["endpoint"], "endpoint")
    staff = domain(config["staff"], "staff")
    if (
        len({host, endpoint, staff}) != 3
        or not endpoint.endswith(".cs.amazonlightsail.com")
        or not re.fullmatch(HEX, config["deployment"])
        or not re.fullmatch(HEX, secrets["origin"])
        or config["csp"] not in ("report-only", "enforce")
    ):
        raise ValueError("Invalid origin binding")
    budgets = {k: str(config[k]) for k in BUDGETS}
    if not all(
        re.fullmatch("[1-9][0-9]{0,4}", v) and int(v) <= 65535 for v in budgets.values()
    ):
        raise ValueError("Invalid rate limit")
    gateway = dict(
        budgets,
        PUBLIC_HOST=host,
        STAFF_HOST=staff,
        CSP_MODE=config["csp"],
        LIGHTSAIL_ORIGIN=endpoint,
        TEA_EDGE_KEY=secrets["origin"],
        TEA_DEPLOYMENT=config["deployment"],
    )
    api = dict(
        TEA_DATABASE="neon",
        TEA_NEON_HOST=config["database"],
        DEBUG="0",
        PUBLIC_ORIGIN="https://" + host,
        DJANGO_SETTINGS_MODULE="config.production",
        TEA_JOB="api",
        TEA_SECRET_SOURCE="lightsail",
        TEA_REMOVAL_BUCKET=config["journal"],
        AWS_DEFAULT_REGION=config["region"],
    )
    mail_environment = managed_mail_environment(config.get("password_auth"))
    validate_secret_names(secrets, mail_environment)
    api.update(mail_environment)
    connection_options(api)
    api.update({"TEA_INPUT_" + k: v for k, v in secrets["api"].items()})
    api.update(secrets["journal"])
    if not all(isinstance(v, str) and v for v in api.values()):
        raise ValueError("Missing credential")
    validate_journal_identity(api)
    serving_inputs(api)
    return dict(
        serviceName=name,
        containers={
            "web": dict(image=images["web"], environment={"HOSTNAME": "127.0.0.1"}),
            "api": dict(
                image=images["api"],
                environment=api,
                command=["python", "-m", "config.database", "serve"],
            ),
            "gateway": dict(
                image=images["gateway"], environment=gateway, ports={"8080": "HTTP"}
            ),
        },
        publicEndpoint=dict(
            containerName="gateway",
            containerPort=8080,
            healthCheck={
                "path": "/healthz",
                "successCodes": "200",
                "timeoutSeconds": 4,
                "intervalSeconds": 15,
                "healthyThreshold": 2,
                "unhealthyThreshold": 3,
            },
        ),
    )


def inspect_service(client, desired, digests, *, check=None):
    """Read back provider state independently, including rotated credentials."""
    service = desired["serviceName"]
    if check:
        check(23)
    (actual,) = client.get_container_services(serviceName=service)["containerServices"]
    current = actual["currentDeployment"]
    if (
        actual["power"] != "small"
        or actual["scale"] != 1
        or actual["state"] != "RUNNING"
        or actual.get("nextDeployment")
        or current["state"] != "ACTIVE"
        or set(current["containers"]) != IMAGES
        or current["publicEndpoint"] != desired["publicEndpoint"]
    ):
        raise ValueError("Service drift")
    if check:
        check(23)
    registry = {
        i["image"]: i["digest"]
        for i in client.get_container_images(serviceName=service)["containerImages"]
    }
    for name in IMAGES:
        expected = desired["containers"][name]
        observed = current["containers"][name]
        if (
            any(
                observed.get(key) != expected.get(key)
                for key in ("image", "environment")
            )
            or any(
                (observed.get(key) or None) != (expected.get(key) or None)
                for key in ("ports", "command")
            )
            or not re.fullmatch("sha256:" + HEX, digests[name])
            or registry[expected["image"]] != digests[name]
        ):
            raise ValueError("Container drift")
    return current["version"]


def inspected_identity(controls, identity, revision):
    """Bind the two one-shot job receipts to the three running image digests."""
    images = identity.get("images", {})
    if identity.get("revision") != revision or set(images) != IMAGES:
        raise ValueError("Expected the three running service images")
    if not all(re.fullmatch("sha256:" + HEX, value) for value in images.values()):
        raise ValueError("Missing running image digest")
    jobs = {}
    for job in ("provision", "migrate"):
        receipt = controls.setup_receipt(job, identity)
        if receipt != {
            "job": job,
            "deployment": fingerprint(identity),
            "revision": revision,
            "image": images["api"],
            "status": "succeeded",
        }:
            raise ValueError("Missing or mismatched setup receipt")
        jobs[job] = receipt["image"]
    return identity | {"images": images | jobs}


def run(event, controls):
    """The trusted controller obtains event and proof from independent readers."""
    authorize(event)
    with controls.lock_once(event["run"]):
        if event["action"] == "prepare":
            archive = controls.trusted_push(event["revision"])
            images = controls.register_verified_images(archive)
            try:
                controls.close_and_drain()
                backup = controls.backup_before_change()
                if not controls.verified_backup(backup):
                    raise ValueError("No current recovery point")
                controls.setup_and_migrate(images["api"])
                identity = inspected_identity(
                    controls, controls.stage_private(images), event["revision"]
                )
                # An empty install has no recoverable schema until this run.
                # Yield the shared maintenance slot before its first backup.
                initial = isinstance(backup, dict) and backup.get("empty") is True
                if not controls.ready(identity) or (
                    not initial and not controls.recover(identity)
                ):
                    raise ValueError("Private verification failed")
                return controls.store_private(identity, backup)
            except BaseException:
                controls.close_and_drain(failure=True)
                raise
        identity = inspected_identity(
            controls, controls.inspect_private(event["candidate"]), event["revision"]
        )
        target = fingerprint(identity)
        if target != event["candidate"] or identity["revision"] != event["revision"]:
            raise ValueError("Changed candidate")
        if not controls.ready(identity) or not controls.compatible(
            identity, event["action"]
        ):
            raise ValueError("Readiness or compatibility failed")
        verify(target, controls.performance(target), controls.observations(target))
        # A local checklist, a passing CI run or a truthy adapter cannot approve a release.
        submitted = controls.submitted_record(target)
        trusted = controls.protected_record(target, event)
        if decision(identity, submitted, verified=trusted) != "Approved":
            raise ValueError("Incomplete launch checklist")
        if controls.approved_after_checks(identity, event) is not True:
            raise ValueError("Missing independent launch evidence")
        try:
            controls.admit_conditionally(target)
            if not controls.smoke(target):
                raise ValueError("Smoke check failed")
            return controls.record_public(identity, event)
        except BaseException:
            controls.close_and_drain(failure=True)
            raise


def edge_transition(
    client, arn, etag, current, expected, target, *, admission, epoch=None
):
    """Call under a controller lock with a protected deployment readback."""
    if current.get("deployment") != expected or current.get("version") != 1:
        raise ValueError("Stale deployment")
    if target not in {"closed", "opening", "open"}:
        raise ValueError("Unsupported transition")
    if target != "closed":
        if admission is not True or type(epoch) is not int or epoch < 1:
            raise ValueError("Missing approval or clock")
        if target == "opening" and (
            set(current)
            != {"version", "host", "deployment", "mode", "testerDigest", "expires"}
            or type(current["version"]) is not int
            or current["mode"] != "test"
            or not isinstance(current["host"], str)
            or not isinstance(expected, str)
            or not re.fullmatch(HEX, expected)
            or not isinstance(current["testerDigest"], str)
            or not re.fullmatch(HEX, current["testerDigest"])
            or type(current["expires"]) is not int
            or not epoch < current["expires"] <= epoch + 900
        ):
            raise ValueError("Missing verified private deployment")
        if target == "open" and (
            current.get("mode") != "opening"
            or type(current.get("expires")) is not int
            or not epoch < current["expires"] <= epoch + 120
        ):
            raise ValueError("Expired or missing smoke test window")
    state = {
        "deployment": expected,
        "host": domain(current["host"], "host"),
        "mode": target,
        "version": 1,
    }
    if target == "opening":
        state["expires"] = epoch + 120
    return client.put_key(
        KvsARN=arn,
        IfMatch=etag,
        Key="admission",
        Value=json.dumps(state, separators=(",", ":")),
    )["ETag"]


def verify_archive(folder, revision, archive_sha, trusted_sha):
    """Validate extracted files in isolated storage before registration."""
    if not re.fullmatch("sha256:" + HEX, trusted_sha) or archive_sha != trusted_sha:
        raise ValueError("Wrong artifact")
    expected = {"revision"} | {n + s for n in IMAGES for s in (".id", ".tar")}
    if {p.name for p in folder.iterdir()} != expected | {"SHA256SUMS"}:
        raise ValueError("Incomplete image set")
    if any(p.is_symlink() or not p.is_file() for p in folder.iterdir()):
        raise ValueError("Unexpected archive entry")
    lines = (folder / "SHA256SUMS").read_text().splitlines()
    actual = {}
    for name in expected:
        with (folder / name).open("rb") as stream:
            actual[name] = hashlib.file_digest(stream, "sha256").hexdigest()
    if sorted(lines) != sorted(f"{value}  {name}" for name, value in actual.items()):
        raise ValueError("Incomplete or corrupt release artifact")
    if (folder / "revision").read_text().strip() != revision:
        raise ValueError("Revision mismatch")
    ids = {n: (folder / (n + ".id")).read_text().strip() for n in IMAGES}
    if not all(re.fullmatch("sha256:" + HEX, value) for value in ids.values()):
        raise ValueError("Missing immutable image identities")
    return ids
