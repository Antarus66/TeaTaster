"""Bind the operator's release decision to the running private candidate."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys

from journal import unique
from launch import Deployment, ROOT
from config.deployment import domain, production_host
from config.social import PRODUCTION_PROVIDERS, PROVIDERS

# Every supported provider needs protected evidence for its release state.
ENABLED_LOGIN = (
    "authorization", "token-exchange", "callback", "retry", "cancellation",
    "invalid-state-denied", "repeat-login", "safe-return", "logout",
)
DISABLED_LOGIN = (
    "sign-in-hidden", "login-post-denied", "callback-get-denied",
    "no-token-exchange", "credentials-absent",
)
PROVIDER_CHECKS = {
    f"staging-{name}": ENABLED_LOGIN if name in PRODUCTION_PROVIDERS else DISABLED_LOGIN
    for name in PROVIDERS
}

CONTROLS = (
    "preflight-and-isolation", "runtime-grants", "restore-and-rollback", "readiness",
    "regression-tests", "deploy-warnings", "staging-tls-redirect-hsts", "staging-private-origins",
    "staging-session-csrf", *PROVIDER_CHECKS,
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


def hardening_template(identity):
    def row():
        return dict(candidate=digest(identity), owner="", timestamp="", evidence="", result="pending")

    checks = {name: row() for name in CONTROLS}
    for name, cases in PROVIDER_CHECKS.items():
        checks[name]["observations"] = dict.fromkeys(cases, "pending")
    return dict(candidate=identity, checks=checks, approval=row())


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


def hardening_decision(identity, record):
    if not isinstance(record, dict) or record.get("candidate") != identity:
        return "Blocked by candidate mismatch"
    checks = record.get("checks")
    if not isinstance(checks, dict):
        return "Blocked by missing checklist"
    fingerprint = digest(identity)
    times = {key: timestamp(checks.get(key), fingerprint, "pass") for key in CONTROLS}
    for name, cases in PROVIDER_CHECKS.items():
        if times[name] and checks[name].get("observations") != dict.fromkeys(cases, "pass"):
            times[name] = None
    missing = [key for key, when in times.items() if not when]
    if missing:
        return "Blocked by " + ", ".join(missing)
    approval = timestamp(record.get("approval"), fingerprint, "approved")
    if not approval or approval < max(times.values()):
        return "Eligible for operator approval. Public rollout remains blocked."
    return "Approved"


# These observations supplement the original hardening controls. Only
# protected records from the intended host count as staging evidence.
STAGING = {
    **PROVIDER_CHECKS,
    "staging-tls-redirect-hsts": (
        "https-redirect", "fixed-domain", "unknown-host-denied", "trusted-forwarding",
        "spoofed-forwarding-denied", "hsts-disposition",
    ),
    "staging-private-origins": (
        "direct-access-denied", "debug-off", "schema-denied", "readers-denied",
        "public-ready-denied", "internal-ready", "origin-isolation",
    ),
    "staging-session-csrf": (
        "secure-session", "httponly", "same-site", "secure-csrf", "foreign-write-denied",
        "missing-token-denied",
    ),
    "staging-browser-policy": (
        "nonce", "enforced", "assets-allowed", "untrusted-script-denied", "framing-denied",
    ),
    "staging-staff-mfa-recovery": (
        "nonstaff-denied", "missing-factor-denied", "revocation", "outage-denied", "recovery",
    ),
    "staging-limits": ("login", "callback", "share", "data", "recovery"),
    "staging-private-data": (
        "foreign-read-denied", "foreign-write-denied", "anonymous-denied", "no-store",
        "safe-error", "logs-without-tokens", "logs-without-private-data",
    ),
    "staging-v2-edge": (
        "retired-before-redirect", "all-listeners", "negotiation", "etag", "if-match",
        "csrf", "cache", "vary", "private-operations",
    ),
    "runtime-grants": ("least-privilege", "ddl-denied", "migration-write-denied"),
    "preflight-and-isolation": ("environment-separation", "test-settings-denied"),
    "staging-security-alert": ("restricted-destination", "security-receipt"),
    "staging-availability-alert": ("restricted-destination", "availability-receipt"),
    "staging-backup": ("automatic", "encrypted", "access", "keys", "all-generations-expire"),
    "restore-and-rollback": ("empty-target", "reconciliation", "sessions", "grants", "rollback"),
    "staging-provider-policy": ("minimum-permissions", "minimal-profile", "no-unused-tokens"),
}
LOCAL = (
    "regression-tests", "identity", "rights", "documents", "terms", "storage", "account",
    "retention", "sharing", "free-service", "dependency-audit", "secret-scan",
    "stories-and-journeys", "strict-api",
)
CONDITIONS = {
    "2.5": "upstream-notices",
    "3.2": "business-details",
    "4.7": "material-change",
    "5.5": "consent",
    "5.6": "prior-blocking",
    "5.7": "withdrawal",
    "7.6": "log-expiry",
    "8.14": "reporting-duty",
    "9.5": "provider-document-links",
    "9.6": "deletion-instructions",
    "9.7": "deletion-callback",
}
OPERATIONS = {
    "/api/v1/ready/": "GET",
    "/api/v2/session/": "GET DELETE",
    "/api/v2/wheels/current/": "GET",
    "/api/v2/wheels/{id}/": "GET",
    "/api/v2/tea-types/": "GET",
    "/api/v2/teas/": "GET POST",
    "/api/v2/teas/{id}/": "GET PATCH",
    "/api/v2/tastings/": "GET POST",
    "/api/v2/tastings/{id}/": "GET PATCH",
    "/api/v2/tastings/{id}/state/": "GET PATCH",
    "/api/v2/tastings/{id}/sharing/": "GET PATCH",
    "/api/v2/public/tastings/{token}/": "GET",
    "/api/v2/trash/": "GET",
    "/api/v2/trash/purges/": "POST",
    "/api/v2/account/terms/": "GET POST",
    "/api/v2/account/terms/dismissals/": "POST",
    "/api/v2/account/": "GET DELETE",
    "/api/v2/account/export/": "GET",
    "/api/v2/account/auth/signup/": "POST",
    "/api/v2/account/auth/sign-in/": "POST",
    "/api/v2/account/auth/verify-email/": "GET POST",
    "/api/v2/account/auth/password-reset/": "POST",
    "/api/v2/account/auth/password-reset/confirm/": "GET POST",
    "/api/v2/account/auth/reauthenticate/": "POST",
    "/api/v2/membership/": "GET",
    "/api/v2/membership-invitations/inspect/": "GET POST",
    "/api/v2/membership-invitations/proof/": "POST",
    "/api/v2/membership-invitations/accept/": "POST",
    "/api/v2/admin/memberships/matrix/": "GET PATCH",
    "/api/v2/admin/memberships/members/": "GET",
    "/api/v2/admin/memberships/plans/": "GET POST",
    "/api/v2/admin/memberships/plans/{key}/": "GET PATCH DELETE",
    "/api/v2/admin/memberships/grants/": "GET POST",
    "/api/v2/admin/memberships/grants/{grant_id}/": "GET DELETE",
    "/api/v2/admin/memberships/grants/{grant_id}/replacement/": "POST",
    "/api/v2/admin/memberships/invitations/": "GET POST",
    "/api/v2/admin/memberships/invitations/{invitation_id}/": "GET PATCH",
    "/api/v2/admin/memberships/invitations/{invitation_id}/resend/": "POST",
}
STRICT_CASES = (
    "generated-pair", "aliases", "plain-json", "negotiated", "closed-controls", "problems",
    "empty-204", "head", "methods", "retired", "purged-replay", "occurrence", "conditional-grant",
) + tuple(f"{method} {path}" for path, methods in OPERATIONS.items() for method in methods.split())
CHECKS = tuple(dict.fromkeys((*CONTROLS, *STAGING, *LOCAL, *CONDITIONS.values())))
MAIL_CHECK = "staging-transactional-email"
MAIL_IDENTITY = {
    "region": "eu-central-1",
    "sender": "accounts@notify.teawheel.com",
}
MAIL_OBSERVATIONS = (
    "effective-a-la-carte-pricing",
    "verified-domain-and-shared-pool",
    "regional-production-access",
    "alerts-and-suppression",
    "smtp-starttls",
    "inbox-verification-and-login",
    "inbox-password-reset-and-login",
    "canonical-https-links",
    "aligned-dkim-and-dmarc",
    "human-mail-continuity",
)
HEX = r"[a-f0-9]{64}"
LABEL = r"[A-Za-z0-9._-]{1,80}"


def _matches(pattern, value):
    return isinstance(value, str) and re.fullmatch(pattern, value) is not None


def _valid_identity(identity):
    if not isinstance(identity, dict) or not isinstance(identity.get("host"), str):
        return False
    try:
        domain(identity["host"], "host")
    except ValueError:
        return False
    images = identity.get("images")
    expected = {"api", "web", "gateway", "provision", "migrate"}
    return (
        _matches(r"[a-f0-9]{40}", identity.get("revision"))
        and all(_matches(HEX, identity.get(key)) for key in (
            "configuration", "documents", "rollback", "source", "input_digest", "csp_policy_version"
        ))
        and all(_matches(LABEL, identity.get(key)) for key in (
            "project", "policy", "credential_version"
        ))
        and identity.get("csp_mode") in ("report-only", "enforce")
        and ("account_mail" not in identity or identity["account_mail"] == MAIL_IDENTITY)
        and isinstance(images, dict)
        and expected <= images.keys() <= expected | {"db"}
        and images["api"] == images["provision"] == images["migrate"]
        and all(_matches("sha256:" + HEX, image) for image in images.values())
    )


def launch_identity(identity, *, host, documents, rollback, source, input_digest):
    """Add independently inspected launch inputs to the running identity."""
    details = dict(host=host, documents=documents, rollback=rollback, source=source,
                   input_digest=input_digest)
    result = identity | details
    if not _valid_identity(result) or any(
        key in identity and identity[key] != value for key, value in details.items()
    ):
        raise ValueError("invalid launch identity")
    return result


def _required_checks(identity):
    return (*CHECKS, MAIL_CHECK) if "account_mail" in identity else CHECKS


def _observations(name):
    if name == MAIL_CHECK:
        return MAIL_OBSERVATIONS
    return STRICT_CASES if name == "strict-api" else STAGING.get(name, ())


def _scope(name):
    if name in LOCAL:
        return "candidate"
    if name in CONDITIONS.values():
        return "applicability"
    return "staging"


def template(identity):
    """A rehearsal can prepare a template, never a trusted receipt."""
    record = hardening_template(identity)
    record["approval"].update(scope="operator", expires="")
    for name in _required_checks(identity):
        row = dict(record["approval"], scope=_scope(name))
        if _observations(name):
            row["observations"] = {key: "pending" for key in _observations(name)}
        if name in CONDITIONS.values():
            row.update(applicability="unresolved", basis="")
        record["checks"][name] = row
    return record


def _verified_time(row, expected, fingerprint, result, now):
    if not isinstance(row, dict) or row.keys() != expected.keys():
        return None
    if row["scope"] != expected["scope"] or not _matches(LABEL, row["owner"]):
        return None
    if not _matches(r"ref-[A-Za-z0-9_-]{1,72}", row["evidence"]):
        return None
    when = timestamp(row, fingerprint, result)
    try:
        expiry = datetime.fromisoformat(row["expires"].replace("Z", "+00:00"))
        if when and when <= now < expiry:
            return when
    except (AttributeError, TypeError, ValueError):
        pass
    return None


def _checked(name, row, expected, fingerprint, now):
    if not isinstance(row, dict):
        return None
    result = "pass"
    if name in CONDITIONS.values():
        if not _matches(r"ref-[A-Za-z0-9_-]{1,72}", row.get("basis")):
            return None
        if row.get("applicability") == "inapplicable":
            result = "inapplicable"
        elif row.get("applicability") != "applicable":
            return None
    if _observations(name) and row.get("observations") != dict.fromkeys(_observations(name), "pass"):
        return None
    return _verified_time(row, expected, fingerprint, result, now)


def decision(identity, record, *, verified=None, now=None):
    """Require independent reviewer receipts and a separate owner decision."""
    if not _valid_identity(identity) or not isinstance(record, dict):
        return "Blocked by incomplete launch identity"
    if identity["csp_mode"] != "enforce":
        return "Blocked by staging-browser-policy"
    if record.get("candidate") != identity or set(record) != {"candidate", "checks", "approval"}:
        return "Blocked by candidate mismatch"
    if (not isinstance(verified, dict) or verified is record or verified.get("candidate") != identity
            or set(verified) - {"checks", "candidate", "approval"}):
        return "Blocked by missing protected evidence"
    checks, trusted = record["checks"], verified.get("checks")
    if not isinstance(checks, dict) or not isinstance(trusted, dict) or checks is trusted:
        return "Blocked by incomplete checklist"
    required = _required_checks(identity)
    if (checks.keys() | trusted.keys()) - set(required):
        return "Blocked by unknown controls"
    expected, fingerprint = template(identity), digest(identity)
    now = now or datetime.now(timezone.utc)
    times = {}
    for name in required:
        row = checks.get(name)
        if row == trusted.get(name):
            times[name] = _checked(name, row, expected["checks"][name], fingerprint, now)
    missing = [key for key in required if not times.get(key)]
    if missing:
        detail = ""
        if "strict-api" in missing:
            for source in (checks, trusted):
                api = source.get("strict-api")
                cases = api.get("observations") if isinstance(api, dict) else None
                if isinstance(cases, dict):
                    failed = [case for case in STRICT_CASES if cases.get(case) != "pass"]
                    if failed:
                        detail = " (" + ", ".join(failed) + ")"
                        break
        return "Blocked by " + ", ".join(missing) + detail
    if checks["staging-security-alert"]["evidence"] == checks["staging-availability-alert"]["evidence"]:
        return "Blocked by duplicate alert receipt"
    approval = record.get("approval")
    when = _verified_time(approval, expected["approval"], fingerprint, "approved", now)
    if (not when or when <= max(times.values()) or verified.get("approval") != approval
            or verified.get("approval") is approval):
        return "Eligible for operator approval. Public rollout remains blocked."
    return hardening_decision(identity, record)


def _protected(path):
    """Only operator-controlled files outside the candidate checkout."""
    if path.resolve().is_relative_to(ROOT) or path.resolve() != path or not path.is_file():
        raise ValueError("protected record")
    with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW)) as stream:
        metadata = os.fstat(stream.fileno())
        if metadata.st_mode & 0o077 or not stat.S_ISREG(metadata.st_mode):
            raise ValueError("protected permissions")
        return json.load(stream, object_pairs_hook=unique)


def _compose_launch(folder, identity):
    details = _protected(folder / "launch.json")
    config = json.loads((folder / "config.json").read_text())
    if set(details) != {"documents", "rollback"}:
        raise ValueError("invalid launch manifest")
    if subprocess.check_output(["git", "status", "--porcelain"], cwd=ROOT):
        raise ValueError("unclean candidate")
    # Use the same input pair and checkout fingerprint as strict API verification.
    program = "import {candidate} from './verification/api/candidate.mjs'; console.log(JSON.stringify(candidate()))"
    evidence = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", program], cwd=ROOT / "frontend", stderr=subprocess.PIPE
    ))
    if evidence["revision"] != identity["revision"]:
        raise ValueError("revision drift")
    return launch_identity(identity, host=production_host(config), source=evidence["source"],
                           input_digest=evidence["input"], **details)


def _trusted(folder, identity):
    path = folder / "evidence" / digest(identity)
    return dict(candidate=identity, checks=_protected(path / "checks.json"),
                approval=_protected(path / "approval.json") if (path / "approval.json").exists() else None)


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
        folder = args.folder.resolve()
        identity = _compose_launch(folder, identity)
        if args.action == "template":
            print(json.dumps(template(identity), indent=2))
            return
        submission = json.load(sys.stdin, object_pairs_hook=unique)
        status = decision(identity, submission, verified=_trusted(folder, identity))
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        sys.exit("Blocked by invalid candidate or checklist")
    print(status)
    sys.exit(0 if status == "Approved" else 1)


if __name__ == "__main__":
    main()
