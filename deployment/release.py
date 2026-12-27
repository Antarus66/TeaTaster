"""Bind the operator's release decision to the running private candidate."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys

from launch import Deployment, ROOT

CONTROLS = (
    "preflight-and-isolation", "runtime-grants", "restore-and-rollback", "readiness",
    "regression-tests", "deploy-warnings", "staging-tls-redirect-hsts", "staging-private-origins",
    "staging-session-csrf", "staging-github", "staging-google", "staging-facebook",
    "staging-browser-policy", "staging-staff-mfa-recovery", "staging-limits", "staging-alert-delivery",
)


def digest(value):
    return sha256(json.dumps(value, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def candidate(folder, project, policy, rotation):
    stack = Deployment(folder, project)
    if not all(re.fullmatch(r"[a-zA-Z0-9._-]{1,80}", v) for v in (policy, rotation)):
        raise ValueError("version identifier")
    images = {}
    hashes = stack.run("config", "--hash", "*", capture_output=True, text=True).stdout
    expected = dict(line.split() for line in hashes.splitlines())
    for service in ("db", "provision", "migrate", "api", "web", "gateway"):
        cid = stack.run("ps", "--all", "-q", service, capture_output=True).stdout.strip()
        if not cid:
            raise ValueError("missing running service")
        state = subprocess.check_output(
            ["docker", "inspect", "-f", '{{.Image}} {{index .Config.Labels "com.docker.compose.config-hash"}} '
             '{{.State.Status}} {{.State.ExitCode}} {{if .State.Health}}{{.State.Health.Status}}{{end}}',
             cid.decode()],
            env=stack.env, text=True,
        ).split()
        wanted = "exited" if service in ("provision", "migrate") else "running"
        if state[1] != expected[service] or state[2:4] != [wanted, "0"]:
            raise ValueError("configuration or setup drift")
        if service in ("db", "api", "gateway") and state[4:] != ["healthy"]:
            raise ValueError("service health")
        images[service] = state[0]
    if images["api"] != images["migrate"] or images["api"] != images["provision"]:
        raise ValueError("backend image mismatch")
    stack.run("exec", "-T", "api", "python", "-m", "config.probe",
              capture_output=True, stdin=subprocess.DEVNULL)
    config = json.loads((folder / "config.json").read_text())
    mode = config.get("CSP_MODE", "report-only")
    source = (ROOT / "deployment/gateway/browser.conf").read_bytes()
    expected_policy = source
    if mode == "enforce":
        expected_policy = source.replace(b"add_header Content-Security-Policy-Report-Only ",
                                         b"add_header Content-Security-Policy ")
    actual = stack.run("exec", "-T", "gateway", "cat", "/etc/nginx/browser.conf",
                       capture_output=True).stdout
    if actual != expected_policy:
        raise ValueError("browser policy drift")
    config["compose"] = (ROOT / "compose.production.yaml").read_text()
    for name in ("TLS_CERT", "STAFF_CA"):
        config[name] = sha256((folder / name).read_bytes()).hexdigest()
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    return dict(project=project, revision=revision, images=images,
                csp_mode=mode, csp_policy_version=sha256(source).hexdigest(),
                configuration=digest(config), policy=policy, credential_version=rotation)


def template(identity):
    def row():
        return dict(candidate=digest(identity), owner="", timestamp="", evidence="", result="pending")

    return dict(candidate=identity, checks={name: row() for name in CONTROLS}, approval=row())


def timestamp(row, fingerprint, expected):
    if (not isinstance(row, dict) or row.get("candidate") != fingerprint
            or row.get("result") != expected
            or not all(isinstance(row.get(k), str) and row[k].strip()
                       for k in ("owner", "timestamp", "evidence"))):
        return None
    try:
        when = datetime.fromisoformat(row["timestamp"].replace("Z", "+00:00"))
        if when.tzinfo and when <= datetime.now(timezone.utc):
            return when
    except ValueError:
        pass
    return None


def decision(identity, record):
    if not isinstance(record, dict) or record.get("candidate") != identity:
        return "Blocked by candidate mismatch"
    checks = record.get("checks")
    if not isinstance(checks, dict):
        return "Blocked by missing checklist"
    fingerprint = digest(identity)
    times = {key: timestamp(checks.get(key), fingerprint, "pass") for key in CONTROLS}
    missing = [key for key, when in times.items() if not when]
    if missing:
        return "Blocked by " + ", ".join(missing)
    approval = timestamp(record.get("approval"), fingerprint, "approved")
    if not approval or approval < max(times.values()):
        return "Eligible for operator approval. Public rollout remains blocked."
    return "Approved"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("project")
    parser.add_argument("policy_version")
    parser.add_argument("credential_version")
    parser.add_argument("action", choices=("template", "check"))
    args = parser.parse_args()
    try:
        identity = candidate(args.folder.resolve(), args.project, args.policy_version,
                             args.credential_version)
        if args.action == "template":
            print(json.dumps(template(identity), indent=2))
            return
        status = decision(identity, json.load(sys.stdin))
    except (OSError, ValueError, subprocess.CalledProcessError):
        sys.exit("Blocked by invalid candidate or checklist")
    print(status)
    sys.exit(0 if status == "Approved" else 1)


if __name__ == "__main__":
    main()
