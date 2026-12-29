"""Validate and run the isolated production Compose project."""
import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import ssl
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from config.deployment import (
    DATABASE_KEYS, MOUNTS, SDK_KEY_FILE, api_keys, credentials, validate_config,
)
from config.social import PROVIDERS


def load(folder):
    if folder.is_relative_to(ROOT) or any(c in str(folder) for c in "$\n:"):
        raise ValueError("configuration directory")
    try:
        data = json.loads((folder / "config.json").read_text())
    except (OSError, ValueError):
        raise ValueError("config.json") from None
    if not isinstance(data, dict):
        raise ValueError("config.json")
    values = {key: str(value) for key, value in data.items()}
    values["PUBLIC_HOST"] = validate_config(values)
    credentials(dict.fromkeys(DATABASE_KEYS + api_keys(folder)), folder)
    try:
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(folder / "TLS_CERT", folder / "TLS_KEY", password=b"")
    except (OSError, ValueError):
        raise ValueError("TLS_CERT or TLS_KEY") from None
    try:
        ssl.create_default_context(cafile=str(folder / "STAFF_CA"))
    except OSError:
        raise ValueError("STAFF_CA") from None
    result = subprocess.run(
        ["openssl", "verify", "-partial_chain", "-trusted", str(folder / "TLS_CERT"),
         "-verify_hostname", values["PUBLIC_HOST"], str(folder / "TLS_CERT")],
        capture_output=True, text=True,
    )
    if result.returncode:
        raise ValueError("TLS_CERT expiry or host")
    values["INPUT_DIR"] = str(folder)
    return values


def validate_services(model, folder):
    services = model["services"]
    mounts = MOUNTS | {"api": api_keys(folder)}
    secret_names = {*DATABASE_KEYS, *MOUNTS["api"], SDK_KEY_FILE, "POSTGRES_PASSWORD"}
    # Disabled provider credentials must never move into the environment.
    for provider in PROVIDERS:
        secret_names.update((provider.upper() + "_ID", provider.upper() + "_SECRET"))
    jobs = {"api": "serve", "migrate": "migrate", "provision": "provision"}
    if services.keys() != mounts.keys():
        raise ValueError("service inventory")
    for name, service in services.items():
        recipients = {item["source"] for item in service.get("secrets", [])}
        if recipients != set(mounts[name]):
            raise ValueError(name + " secrets")
        for key in recipients:
            if model["secrets"][key]["file"] != str(folder / key):
                raise ValueError(key)
        if service.get("network_mode") or (service.get("ports") and name != "gateway"):
            raise ValueError(name + " ports")
        volumes = [(v.get("type"), v.get("source"), v.get("target")) for v in service.get("volumes", [])]
        expected = {
            "db": [("volume", "tea-data", "/var/lib/postgresql/data")],
            "api": [("volume", "tea-removals", "/var/lib/tea-removals")],
        }
        if volumes != expected.get(name, []):
            raise ValueError(name + " mounts")
        env = service.get("environment", {})
        if env.get("DEBUG", "0") != "0" or "LOCAL_GITHUB_CALLBACK" in env:
            raise ValueError(name + " environment")
        if any(key.startswith("TEA_AUTH_") for key in env):
            raise ValueError(name + " provider override")
        if secret_names.intersection(env) or any(key.startswith("TEA_INPUT_") for key in env):
            raise ValueError(name + " secret environment")
        if name == "api" and service.get("healthcheck", {}).get("test") != [
            "CMD", "python", "-m", "config.liveness"
        ]:
            raise ValueError("api liveness")
        if name in jobs and service.get("command") != ["python", "-m", "config.database", jobs[name]]:
            raise ValueError(name + " command")
        if name in ("api", "migrate") and (
                env.get("DJANGO_SETTINGS_MODULE") != "config.production"
                or env.get("TEA_JOB") != name or "GUNICORN_CMD_ARGS" in env):
            raise ValueError(name + " production settings")
        if service.get("build", {}).get("target") == "development":
            raise ValueError(name + " build")


class Deployment:
    def __init__(self, folder, project):
        if not re.fullmatch("tea-release-[a-z0-9-]+", project):
            raise ValueError("project")
        # Never inherit Compose overrides, a checkout .env or shell credentials.
        self.env = {k: v for k, v in os.environ.items()
                    if k in {"HOME", "PATH", "DOCKER_HOST", "DOCKER_CONTEXT", "DOCKER_CONFIG",
                             "DOCKER_CERT_PATH", "DOCKER_TLS_VERIFY", "SSH_AUTH_SOCK"}}
        self.env.update(load(folder))
        self.base = ["docker", "compose", "--env-file", os.devnull, "-p", project,
                     "-f", str(ROOT / "compose.production.yaml")]
        if SDK_KEY_FILE in api_keys(folder):
            self.base.extend(["-f", str(ROOT / "deployment/compose.launchdarkly.yaml")])
        model = json.loads(self.run("config", "--format", "json", stdout=subprocess.PIPE,
                                    stdin=subprocess.DEVNULL).stdout)
        validate_services(model, folder)

    def run(self, *args, **kwargs):
        return subprocess.run([*self.base, *args], env=self.env, cwd=ROOT, check=True, **kwargs)

    def restore(self):
        # A logical restore creates objects as their new owner. No cluster roles travel
        # with the dump. Refuse to import into an initialized application database.
        self.run("up", "--no-build", "-d", "--wait", "db", stdin=subprocess.DEVNULL)
        count = self.run("exec", "-T", "db", "psql", "-U", "tea_bootstrap", "-d", "tea",
                         "-Atc", "SELECT count(*) FROM pg_class WHERE relnamespace='public'::regnamespace",
                         capture_output=True, stdin=subprocess.DEVNULL)
        if count.stdout.strip() != b"0":
            raise ValueError("restore requires an empty database")
        self.run("run", "--rm", "-T", "--no-deps", "provision", stdin=subprocess.DEVNULL)
        self.run("exec", "-T", "db", "pg_restore", "-U", "tea_migrate", "-d", "tea",
                 "--no-owner", "--no-privileges", "--single-transaction",
                 stdin=sys.stdin.buffer, stderr=subprocess.DEVNULL)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("project")
    parser.add_argument("action", choices=["check", "build", "up", "stop", "deploy-check",
                                           "backup", "restore"])
    args = parser.parse_args()
    folder = args.folder.resolve()
    try:
        deployment = Deployment(folder, args.project)
        if args.action == "check":
            print("Preflight passed")
        elif args.action == "deploy-check":
            deployment.run("exec", "-T", "api", "python", "manage.py", "check", "--deploy")
        else:
            with (folder / ".launch.lock").open("a") as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                if args.action == "build":
                    deployment.run("build", "api", "web", "gateway")
                elif args.action == "stop":
                    deployment.run("stop")
                elif args.action == "backup":
                    if sys.stdout.isatty():
                        raise ValueError("redirect backup to a private file")
                    deployment.run("exec", "-T", "db", "pg_dump", "-Fc", "-U", "tea_bootstrap",
                                   "-d", "tea", "--no-acl", "--no-owner")
                elif args.action == "restore":
                    deployment.restore()
                else:
                    # Re-evaluate the one-shot jobs and mounted credentials on every rollout.
                    deployment.run("stop", "gateway", "api", "web")
                    deployment.run("up", "--no-build", "--force-recreate", "-d", "--wait",
                                   "--wait-timeout", "180")
    except ValueError as exc:
        sys.exit(f"Invalid deployment setting: {exc}")
    except BlockingIOError:
        sys.exit("Another deployment holds the lock")
    except (OSError, subprocess.CalledProcessError):
        sys.exit("Deployment failed. Check prerequisites and service status.")


if __name__ == "__main__":
    main()
