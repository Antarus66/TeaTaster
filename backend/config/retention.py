"""Run one scheduled operation using the restricted runtime role."""

import os
import sys
from pathlib import Path

import django
from django.core.management import call_command
from django.db import connection

from .database import LOCK, verify_runtime_access
from .deployment import (
    API_KEYS,
    DATABASE_KEYS,
    SDK_KEY_FILE,
    validate_retention_journal,
)
from .health import database_is_ready


def run(action):
    if (
        action not in ("sessions", "deliver", "expire", "preview")
        or os.environ.get("DJANGO_SETTINGS_MODULE") != "config.production"
        or os.environ.get("TEA_JOB") != "retention"
        or os.environ.get("TEA_SECRET_SOURCE", "files") != "files"
        or any(key.startswith("TEA_INPUT_") for key in os.environ)
        or any(
            key in os.environ
            for key in (
                *API_KEYS,
                *DATABASE_KEYS,
                SDK_KEY_FILE,
                "BACKUP_PASSWORD",
            )
        )
        or {path.name for path in Path("/run/secrets").iterdir()}
        != {"RUNTIME_PASSWORD"}
    ):
        raise ValueError
    validate_retention_journal(os.environ, action)
    if os.environ.get("TEA_DATABASE") == "neon" and action in ("deliver", "expire"):
        from .journal_identity import validate_client

        validate_client(os.environ)
    django.setup()
    try:
        # Hold the setup lock across independent batch commits.
        with connection.cursor() as cursor:
            cursor.execute("SET lock_timeout = '5s'")
            cursor.execute(LOCK)
            verify_runtime_access(cursor)
            if not database_is_ready():
                raise RuntimeError
        if action == "sessions":
            call_command("clearsessions")
        elif action == "preview":
            call_command("expire_trash", "--dry-run")
        else:
            # Never rely on the previous timer firing or succeeding.
            call_command("deliver_removals")
            if action == "expire":
                call_command("expire_trash", "--apply")
    finally:
        connection.close()


if __name__ == "__main__":
    try:
        run(*sys.argv[1:])
    except Exception:
        sys.exit("Retention job failed. Check restricted inputs and recovery.")
