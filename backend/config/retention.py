"""Run one scheduled operation using the restricted runtime role."""

import os
import sys
from pathlib import Path

import django
from django.core.management import call_command
from django.db import connection

from .database import LOCK, verify_runtime_access
from .deployment import API_KEYS, DATABASE_KEYS
from .health import database_is_ready


def run(action):
    forbidden = set(API_KEYS + DATABASE_KEYS) - {"RUNTIME_PASSWORD"}
    if (
        action not in ("sessions", "deliver", "expire", "preview")
        or os.environ.get("DJANGO_SETTINGS_MODULE") != "config.production"
        or os.environ.get("TEA_JOB") != "retention"
        or any(key in os.environ for key in API_KEYS + DATABASE_KEYS)
        or any((Path("/run/secrets") / key).exists() for key in forbidden)
    ):
        raise ValueError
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
