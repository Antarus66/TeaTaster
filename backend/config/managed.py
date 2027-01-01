"""Validate managed database and serving credential inputs."""

import re
from pathlib import Path

from .deployment import (
    API_KEYS,
    SDK_KEY_FILE,
    InvalidSetting,
    api_keys,
    credentials,
    validate_inputs,
)
from .mail_settings import (
    SES_FROM,
    SES_HOST,
    SES_PORT,
    SMTP_FROM,
    SMTP_HOST,
    SMTP_PASSWORD,
    SMTP_PORT,
    SMTP_USER,
    password_state,
    validate_mail_inputs,
)


def connection_options(values):
    profile = values.get("TEA_DATABASE", "compose")
    endpoint = values.get("TEA_NEON_HOST")
    if profile == "compose" and endpoint is None:
        return {"host": "db"}
    if profile != "neon" or not endpoint:
        raise InvalidSetting("TEA_DATABASE")
    if (
        not re.fullmatch(r"ep-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.aws\.neon\.tech", endpoint)
        or "-pooler." in endpoint
    ):
        raise InvalidSetting("TEA_NEON_HOST")
    return {
        "host": endpoint,
        "port": "5432",
        "sslmode": "verify-full",
        "sslrootcert": "/etc/ssl/certs/ca-certificates.crt",
        "connect_timeout": 8,
    }


def configure_database(database, values):
    options = connection_options(values)
    database["HOST"] = options.pop("host")
    database["PORT"] = options.pop("port", "5432")
    if options:
        database["OPTIONS"] = options
        database["CONN_MAX_AGE"] = 0


def managed_mail_environment(profile):
    """Convert the reviewed password profile into API-only settings."""
    if profile is None:
        return {}
    if not isinstance(profile, dict):
        raise InvalidSetting("password_auth")
    mode = profile.get("mode")
    if mode not in ("disabled", "login-only", "account-mail"):
        raise InvalidSetting("password_auth")
    mail = mode == "account-mail"
    if set(profile) != ({"mode", "username"} if mail else {"mode"}):
        raise InvalidSetting("password_auth")
    values = {
        "TEA_PASSWORD_AUTH": "0" if mode == "disabled" else "1",
        "TEA_PASSWORD_AUTH_MAIL": "1" if mail else "0",
    }
    if mail:
        values.update(
            {
                SMTP_HOST: SES_HOST,
                SMTP_PORT: SES_PORT,
                SMTP_FROM: SES_FROM,
                SMTP_USER: profile["username"],
            }
        )
    validate_mail_inputs(values, managed=True)
    return values


def validate_api_secret_names(values, names):
    """Check credential names before fetching values."""
    _, mail = password_state(values)
    required = {*API_KEYS, SMTP_PASSWORD} if mail else set(API_KEYS)
    if set(names) - {SDK_KEY_FILE} != required:
        raise InvalidSetting("TEA_SECRET_SOURCE")


def serving_inputs(values, folder=Path("/run/secrets")):
    """Use one credential channel per recipient."""
    mode = values.get("TEA_SECRET_SOURCE", "files")
    prefix = "TEA_INPUT_"
    fields = {
        k.removeprefix(prefix): v for k, v in values.items() if k.startswith(prefix)
    }
    validate_mail_inputs(values, managed=mode == "lightsail")
    _, mail = password_state(values)
    smtp_file = (folder / SMTP_PASSWORD).exists()
    if mode == "files" and not fields:
        if smtp_file and not mail:
            raise InvalidSetting(SMTP_PASSWORD)
        keys = api_keys(folder)
        return credentials((*keys, SMTP_PASSWORD) if mail else keys, folder)
    if (
        mode != "lightsail"
        or values.get("TEA_DATABASE") != "neon"
        or smtp_file
        or any(
            k in values
            for k in ("BOOTSTRAP_PASSWORD", "MIGRATE_PASSWORD", "BACKUP_PASSWORD")
        )
    ):
        raise InvalidSetting("TEA_SECRET_SOURCE")
    validate_api_secret_names(values, fields)
    return validate_inputs(fields)
