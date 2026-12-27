"""Restrict external connections to a direct, verified Neon endpoint."""

import re

from .deployment import (
    API_KEYS,
    SDK_KEY_FILE,
    InvalidSetting,
    api_keys,
    credentials,
    validate_inputs,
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


def serving_inputs(values):
    """Use one credential channel per recipient."""
    mode = values.get("TEA_SECRET_SOURCE", "files")
    prefix = "TEA_INPUT_"
    fields = {
        k.removeprefix(prefix): v for k, v in values.items() if k.startswith(prefix)
    }
    if mode == "files" and not fields:
        return credentials(api_keys())
    if (
        mode != "lightsail"
        or values.get("TEA_DATABASE") != "neon"
        or set(fields) - {SDK_KEY_FILE} != set(API_KEYS)
        or any(
            k in values
            for k in ("BOOTSTRAP_PASSWORD", "MIGRATE_PASSWORD", "BACKUP_PASSWORD")
        )
    ):
        raise InvalidSetting("TEA_SECRET_SOURCE")
    return validate_inputs(fields)
