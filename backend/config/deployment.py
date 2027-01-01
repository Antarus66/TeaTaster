"""Validate deployment inputs with the standard library."""

import ipaddress
import re
from pathlib import Path

from .social import PRODUCTION_PROVIDERS as PROVIDERS

DATABASE_USERS = {
    "bootstrap": "tea_bootstrap",
    "owner": "tea_owner",
    "migrate": "tea_migrate",
    "api": "tea_runtime",
}
DATABASE_KEYS = ("BOOTSTRAP_PASSWORD", "MIGRATE_PASSWORD", "RUNTIME_PASSWORD")
API_KEYS = ("RUNTIME_PASSWORD", "DJANGO_SECRET_KEY") + tuple(
    provider.upper() + suffix for provider in PROVIDERS for suffix in ("_ID", "_SECRET")
)
JOURNAL_KEYS = (
    "TEA_JOURNAL_CERTIFICATE",
    "TEA_JOURNAL_PRIVATE_KEY",
    "TEA_JOURNAL_TRUST_ANCHOR_ARN",
    "TEA_JOURNAL_PROFILE_ARN",
    "TEA_JOURNAL_ROLE_ARN",
    "TEA_JOURNAL_CLIENT",
)
SDK_KEY_FILE = "LAUNCHDARKLY_SDK_KEY"
MOUNTS = {
    "db": ("BOOTSTRAP_PASSWORD",),
    "provision": DATABASE_KEYS,
    "migrate": ("MIGRATE_PASSWORD",),
    "api": API_KEYS,
    "gateway": ("TLS_CERT", "TLS_KEY", "STAFF_CA"),
    "web": (),
}
BUDGETS = tuple(
    group + suffix
    for group in ("LOGIN", "CALLBACK", "SHARE", "DATA")
    for suffix in ("_RATE", "_BURST")
)


# Keep the exception name in startup diagnostics and preflight code.
class InvalidSetting(ValueError):  # noqa: N818
    """Report only the setting name at startup."""


def validate_retention_journal(values, action):
    """Keep non-delivery jobs independent of the managed identity."""
    if values.get("TEA_DATABASE") == "neon" and action in ("deliver", "expire"):
        validate_journal_identity(values)
        if not values.get("TEA_REMOVAL_BUCKET"):
            raise InvalidSetting("TEA_REMOVAL_BUCKET")
    elif any(
        name.startswith(("AWS_", "TEA_JOURNAL_")) or name == "TEA_REMOVAL_BUCKET"
        for name in values
    ):
        raise InvalidSetting("TEA_JOURNAL")


def validate_journal_identity(values, account=None):
    """Check the same identity in the controller and serving process."""
    fixed = ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN")
    if (
        values.get("AWS_DEFAULT_REGION") != "eu-central-1"
        or any(name in values for name in fixed)
        or {k for k in values if k.startswith("TEA_JOURNAL_")} != set(JOURNAL_KEYS)
        or not all(isinstance(values[k], str) and values[k] for k in JOURNAL_KEYS)
    ):
        raise InvalidSetting("TEA_JOURNAL")
    role = re.fullmatch(
        r"arn:aws:iam::([0-9]{12}):role/tea-journal", values["TEA_JOURNAL_ROLE_ARN"]
    )
    if not role or (account is not None and role[1] != account):
        raise InvalidSetting("TEA_JOURNAL_ROLE_ARN")
    prefix = f"arn:aws:rolesanywhere:eu-central-1:{role[1]}:"
    uuid = r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}"
    for name in ("trust-anchor", "profile"):
        key = "TEA_JOURNAL_" + name.upper().replace("-", "_") + "_ARN"
        if not re.fullmatch(prefix + name + "/" + uuid, values[key]):
            raise InvalidSetting(key)
    if not re.fullmatch("tea-journal-[0-9a-f]{16}", values["TEA_JOURNAL_CLIENT"]):
        raise InvalidSetting("TEA_JOURNAL_CLIENT")


def api_keys(folder=Path("/run/secrets")):
    """The feature flag credential is optional and API-only."""
    if (folder / SDK_KEY_FILE).exists():
        return (*API_KEYS, SDK_KEY_FILE)
    return API_KEYS


def domain(value, key):
    labels = value.split(".")
    if (
        len(labels) < 2
        or len(value) > 253
        or labels[-1] in ("localhost", "local", "internal")
        or not re.fullmatch("[a-z]{2,63}", labels[-1])
        or not all(
            re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
            for label in labels
        )
    ):
        raise InvalidSetting(key)
    return value


def production_host(values):
    for flag in ("DEBUG", "LOCAL_GITHUB_CALLBACK", "TEA_LOCAL_UNVERIFIED_EMAIL"):
        if values.get(flag, "0") != "0":
            raise InvalidSetting(flag)
    origin = values.get("PUBLIC_ORIGIN", "")
    if not origin.startswith("https://"):
        raise InvalidSetting("PUBLIC_ORIGIN")
    host = domain(origin[8:], "PUBLIC_ORIGIN")
    if values.get("ALLOWED_HOSTS", host) != host:
        raise InvalidSetting("ALLOWED_HOSTS")
    return host


def validate_config(values):
    host = production_host(values)
    if domain(values.get("STAFF_HOST", ""), "STAFF_HOST") == host:
        raise ValueError("STAFF_HOST")
    try:
        ipaddress.IPv4Address(values.get("BIND_IP", ""))
    except ValueError:
        raise ValueError("BIND_IP") from None
    ports = ("HTTP_PORT", "HTTPS_PORT")
    for key in ports + BUDGETS:
        if (
            not re.fullmatch("[1-9][0-9]{0,4}", values.get(key, ""))
            or int(values[key]) > 65535
        ):
            raise ValueError(key)
    if values["HTTP_PORT"] == values["HTTPS_PORT"]:
        raise ValueError("HTTPS_PORT")
    if values.get("CSP_MODE", "report-only") not in ("report-only", "enforce"):
        raise ValueError("CSP_MODE")
    allowed = {
        *ports,
        *BUDGETS,
        "CSP_MODE",
        "PUBLIC_ORIGIN",
        "STAFF_HOST",
        "BIND_IP",
        "DEBUG",
        "ALLOWED_HOSTS",
        "LOCAL_GITHUB_CALLBACK",
    }
    if values.keys() - allowed:
        raise ValueError("unexpected configuration field")
    return host


def credentials(keys, folder=Path("/run/secrets"), *, neon=False):
    return validate_inputs(values_from_files(keys, folder), neon=neon)


def values_from_files(keys, folder):
    result = {}
    for key in keys:
        try:
            value = (folder / key).read_text().rstrip("\n")
        except (OSError, UnicodeError):
            raise InvalidSetting(key) from None
        result[key] = value
    return result


def minimum_length(key, value, neon):
    if key == "DJANGO_SECRET_KEY":
        return 50
    if (
        key == "BOOTSTRAP_PASSWORD"
        and neon
        and re.fullmatch(r"npg_[A-Za-z0-9_-]{12,27}", value)
        and len(set(value[4:])) >= 5
    ):
        return 16
    if key in DATABASE_KEYS or key == "BACKUP_PASSWORD":
        return 32
    return 1 if key.endswith("_ID") else 16


def validate_inputs(values, *, neon=False):
    result = {}
    for key, value in values.items():
        if not isinstance(value, str):
            raise InvalidSetting(key)
        minimum = minimum_length(key, value, neon)
        if (
            len(value) < minimum
            or not value.isprintable()
            or value != value.strip()
            or value.lower().startswith(
                ("django-insecure-", "change-this", "local-development")
            )
            or value.lower() in {"test", "example", "fixture", "placeholder"}
            or (minimum > 1 and (len(set(value)) < 5 or value in result.values()))
        ):
            raise InvalidSetting(key)
        result[key] = value
    return result
