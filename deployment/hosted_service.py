"""In-place Lightsail updates. Keep the live container settings in memory."""

from copy import deepcopy
import re
import subprocess
import time

from provider.edge_jobs import HEX, HOST
from hosted_mail import transition
from recovery import source
from release import ROOT, digest
from config.mail_settings import password_state

ROLES = {"api", "web", "gateway"}
MAINTENANCE = (
    ":(glob)backend/**/migrations/**",
    ":(glob)backend/**/models.py",
    "backend/tea/seed",
    "backend/tea/features/wheels/seeding",
    "backend/tea/management/commands/seed_wheel.py",
    "backend/config/database.py",
    "backend/config/managed.py",
    "backend/requirements.txt",
    "backend/pyproject.toml",
    "frontend/package.json",
    "frontend/package-lock.json",
    "backend/Dockerfile",
    "frontend/Dockerfile",
    "deployment/gateway/Dockerfile",
)


def compatible(previous_sha, revision, activation=False):
    """Compare protected commit trees, without running either application."""
    git = ["git", "--no-replace-objects"]
    if not all(re.fullmatch("[0-9a-f]{40}", sha) for sha in (previous_sha, revision)):
        raise ValueError("Full serving and candidate commit IDs required")
    baseline = previous_sha
    if activation:
        # Only the reviewed managed.py change from the original service.
        require(previous_sha == "008d8cb20a5597470da0a07064f4d7a122764935")
        baseline = "ced638caac3b81d65cb1312030823ff48d92c231"
    for args in (
        ["merge-base", "--is-ancestor", previous_sha, revision],
        [
            "diff",
            "--quiet",
            "--no-ext-diff",
            "--no-textconv",
            baseline,
            revision,
            "--",
            *MAINTENANCE,
        ],
    ):
        if subprocess.run(
            git + args, cwd=ROOT, capture_output=True, timeout=30
        ).returncode:
            raise ValueError("Check full history or use the maintenance procedure")
    return True


def require(ok):
    if not ok:
        raise ValueError("Unverified Lightsail deployment")


def _service(lightsail, service):
    (row,) = lightsail.get_container_services(serviceName=service)["containerServices"]
    require(
        re.fullmatch("[a-z][a-z0-9-]{0,50}", service)
        and row["containerServiceName"] == service
        and row["power"] == "small"
        and type(row["scale"]) is int
        and row["scale"] == 1
        and row["isDisabled"] is False
        and not row.get("publicDomainNames")
        and row["state"] in {"RUNNING", "DEPLOYING"}
    )
    return row


def _images(registry, service, registered):
    require(set(registered) == ROLES)
    images = {}
    for role, name in registered.items():
        require(re.fullmatch(rf":{service}\.{role}\.[1-9][0-9]*", name))
        (value,) = [r["digest"] for r in registry if r["image"] == name]
        require(re.fullmatch("sha256:" + HEX, value))
        images[role] = value
    return images


def _read(lightsail, service):
    row = _service(lightsail, service)
    active = row["currentDeployment"]
    require(row["state"] == "RUNNING" and not row.get("nextDeployment"))
    require(
        active["state"] == "ACTIVE"
        and type(active["version"]) is int
        and active["version"] > 0
    )
    endpoint = re.fullmatch(
        r"https://([a-z0-9.-]+\.cs\.amazonlightsail\.com)/?", row["url"]
    )
    containers = deepcopy(active["containers"])
    public = active["publicEndpoint"]
    api = containers["api"]["environment"]
    gateway = containers["gateway"]["environment"]
    deployment = gateway.pop("TEA_DEPLOYMENT")
    require(
        endpoint
        and gateway["LIGHTSAIL_ORIGIN"] == endpoint[1]
        and gateway["CSP_MODE"] == "enforce"
        and gateway["PUBLIC_HOST"] == HOST
        and re.fullmatch(HEX, deployment)
        and re.fullmatch(HEX, gateway["TEA_EDGE_KEY"])
        and deployment != gateway["TEA_EDGE_KEY"]
        and api["TEA_DATABASE"] == "neon"
        and api["PUBLIC_ORIGIN"] == "https://" + HOST
        and api["DEBUG"] == "0"
        and public["containerName"] == "gateway"
        and public["containerPort"] == 8080
        and containers["gateway"]["ports"] == {"8080": "HTTP"}
        and not containers["web"].get("ports")
        and not containers["api"].get("ports")
    )
    registered = {role: spec.pop("image") for role, spec in containers.items()}
    settings = dict(containers=containers, publicEndpoint=public)
    registry = lightsail.get_container_images(serviceName=service)["containerImages"]
    identity = dict(
        version=active["version"],
        deployment=deployment,
        registered=registered,
        images=_images(registry, service, registered),
        database=source(api["TEA_NEON_HOST"]),
        configuration=digest(settings),
        endpoint=endpoint[1],
    )
    # Keep existing disabled release records byte-compatible.
    login, mail = password_state(api)
    if login:
        identity["password_mode"] = "account-mail" if mail else "login-only"
    return identity, settings, registry


def check_mail(lightsail, service, previous, activation, values):
    observed, settings, _ = _read(lightsail, service)
    require(observed == previous and "password_mode" not in previous)
    transition(settings, activation, values)
    transition(settings, activation)
    require(digest(settings) == previous["configuration"])


def inspect_service(lightsail, service):
    return _read(lightsail, service)[0]


def replace(
    lightsail, service, previous, registration, deployment, *, fenced, locked, mail=None
):
    """Submit once under the closed gate. Never retry an uncertain write."""
    observed, settings, registry = _read(lightsail, service)
    require(observed == previous and deployment != previous["deployment"])
    registered = registration["registered"]
    images = _images(registry, service, registered)
    require(images == registration["images"])
    if mail:
        activation, values, target = mail
        transition(settings, activation, values)
        require(digest(settings) == target["configuration"])
    containers = settings["containers"]
    gateway = containers["gateway"]["environment"]
    require(re.fullmatch(HEX, deployment) and deployment != gateway["TEA_EDGE_KEY"])
    for role, name in registered.items():
        require(name != previous["registered"][role])
        containers[role]["image"] = name
    gateway["TEA_DEPLOYMENT"] = deployment
    expected = dict(
        previous,
        version=previous["version"] + 1,
        deployment=deployment,
        registered=registered,
        images=images,
    )
    if mail:
        expected["configuration"] = target["configuration"]
        if values is None:
            del expected["password_mode"]
        else:
            expected["password_mode"] = "account-mail"
    require(fenced() is not False)
    deadline = time.monotonic() + 600
    try:
        lightsail.create_container_service_deployment(serviceName=service, **settings)
        while time.monotonic() < deadline:
            require(locked() is not False)
            row = _service(lightsail, service)
            pending = row.get("nextDeployment")
            current = row["currentDeployment"]
            require(current["state"] == "ACTIVE")
            if pending:
                require(
                    current["version"] == previous["version"]
                    and pending["state"] == "ACTIVATING"
                    and pending["version"] == expected["version"]
                    and all(pending[key] == value for key, value in settings.items())
                )
            elif current["version"] != previous["version"]:
                require(current["version"] == expected["version"])
                result = inspect_service(lightsail, service)
                require(result == expected and time.monotonic() < deadline)
                require(fenced() is not False and time.monotonic() < deadline)
                return result
            time.sleep(10)
    except Exception:
        # Even SDK validation errors can include the submitted environment.
        raise ValueError("Reconcile uncertain Lightsail replacement") from None
    raise ValueError("Timed out. Reconcile Lightsail replacement")
