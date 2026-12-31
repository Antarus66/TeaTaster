"""Run each job with its own PostgreSQL identity."""

import os
import sys

import psycopg

from .database_access import (
    grant_runtime_access,
    verify_identity,
    verify_relations,
    verify_sequences,
)
from .database_roles import grant_reader, provision_reader, provision_roles
from .deployment import DATABASE_KEYS, DATABASE_USERS, InvalidSetting, credentials
from .managed import connection_options

# Lock the session through migrations and catalog setup.
LOCK = "SELECT pg_advisory_lock(791530421)"


def provision():
    managed = os.environ.get("TEA_DATABASE") == "neon"
    keys = (*DATABASE_KEYS, "BACKUP_PASSWORD") if managed else DATABASE_KEYS
    passwords = credentials(keys, neon=managed)
    with psycopg.connect(
        **{"connect_timeout": 5, **connection_options(os.environ)},
        dbname="tea",
        user=DATABASE_USERS["owner" if managed else "bootstrap"],
        password=passwords["BOOTSTRAP_PASSWORD"],
    ) as conn:
        conn.execute(LOCK)
        provision_roles(conn, passwords, neon=managed)
        if managed:
            provision_reader(conn, passwords["BACKUP_PASSWORD"], neon=True)


def tables():
    from django.apps import apps

    return {
        m._meta.db_table
        for m in apps.get_models(include_auto_created=True)
        if m._meta.managed and not m._meta.proxy
    } | {"django_migrations", "tea_catalognode"}


def migrate():
    import django
    from django.core.management import call_command
    from django.db import connection, transaction

    django.setup()
    with connection.cursor() as cursor:
        cursor.execute(LOCK)
        call_command("migrate", interactive=False, verbosity=0)
        call_command("seed_wheel")
        with transaction.atomic():
            grant_runtime_access(cursor, tables())
            if os.environ.get("TEA_DATABASE") == "neon":
                grant_reader(cursor)
    connection.close()


def verify_runtime_access(cursor):
    verify_identity(cursor)
    expected = tables()
    verify_relations(cursor, expected)
    verify_sequences(cursor, expected)


def verify_runtime():
    import django
    from django.db import connection

    django.setup()
    with connection.cursor() as cursor:
        verify_runtime_access(cursor)
    connection.close()


def main():
    job = sys.argv[1]
    if job == "provision":
        provision()
    elif job == "migrate" and os.environ["TEA_JOB"] == "migrate":
        migrate()
    elif job == "serve" and os.environ["TEA_JOB"] == "api":
        if os.environ.get("TEA_SECRET_SOURCE") == "lightsail":
            # Do not let the platform credential provider reach the API.
            os.environ.pop("AWS_CONTAINER_CREDENTIALS_RELATIVE_URI", None)
        verify_runtime()
        os.execvp(
            "gunicorn",
            [
                "gunicorn",
                "config.wsgi",
                "-b",
                "0.0.0.0:8000",
                "--workers",
                "2",
                "--error-logfile",
                os.devnull,
            ],
        )
    else:
        raise ValueError("Invalid production job")


if __name__ == "__main__":
    try:
        main()
    except InvalidSetting as exc:
        sys.exit(f"Invalid deployment setting: {exc}")
    except Exception as exc:
        # Database errors can contain private values.
        sys.exit(f"Production job {sys.argv[1]} failed ({type(exc).__name__})")
