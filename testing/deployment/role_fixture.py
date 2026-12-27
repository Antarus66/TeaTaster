"""Runs only inside the synthetic no-network test worker with a private socket."""

from concurrent.futures import ThreadPoolExecutor
import os
import secrets
import sys

import psycopg
from django.db import connections

from config.database import LOCK, migrate, verify_runtime
from config.database_roles import grant_reader, provision_reader, provision_roles

SOCKET = "/var/run/postgresql"
os.environ.update(
    DB_HOST=SOCKET,
    POSTGRES_DB="tea",
    POSTGRES_USER="tea_migrate",
    DJANGO_SETTINGS_MODULE="config.settings",
    DJANGO_SECRET_KEY=secrets.token_urlsafe(),
    TEA_DATABASE="neon",
)


def connect(name):
    return psycopg.connect(host=SOCKET, dbname="tea", user=name, connect_timeout=5)


def provision(attempt):
    with connect("postgres") as connection:
        connection.execute(LOCK)
        provision_roles(
            connection,
            {
                "MIGRATE_PASSWORD": secrets.token_urlsafe(),
                "RUNTIME_PASSWORD": secrets.token_urlsafe(),
            },
        )
        provision_reader(connection, secrets.token_urlsafe())
        if attempt == "interrupt":
            raise InterruptedError


def exercise():
    # The wrapper initializes this marker only in its new unnetworked database.
    with connect("postgres") as connection:
        assert sys.argv[0] == "-c" and len(sys.argv) == 2
        if connection.execute(
            "SELECT current_setting('fixture.rehearsal')"
        ).fetchone() != (sys.argv[1],):
            raise RuntimeError("Not a disposable rehearsal")
    try:
        provision("interrupt")
    except InterruptedError:
        pass
    with connect("postgres") as connection:
        assert not connection.execute(
            "SELECT 1 FROM pg_roles WHERE rolname IN ('tea_runtime', 'tea_migrate', 'tea_backup')"
        ).fetchone()

    provision("first")
    migrate()
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(provision, ["first retry", "second retry"]))
    migrate()
    with connect("tea_migrate") as connection:
        with connection.cursor() as cursor:
            try:
                with connection.transaction():
                    grant_reader(cursor)
                    cursor.execute("REVOKE SELECT ON tea_tasting FROM tea_backup")
                    raise InterruptedError
            except InterruptedError:
                pass

    with connect("tea_backup") as connection:
        assert connection.execute("SHOW transaction_read_only").fetchone() == ("on",)
        assert (
            connection.execute("SELECT COUNT(*) FROM tea_catalognode").fetchone()[0]
            == 170
        )
        assert connection.execute("SELECT COUNT(*) FROM tea_tasting").fetchone() == (0,)
        assert connection.execute("""
            SELECT bool_and(has_sequence_privilege(oid, 'SELECT') AND
                            NOT has_sequence_privilege(oid, 'USAGE,UPDATE'))
            FROM pg_class WHERE relkind='S' AND relnamespace='public'::regnamespace
        """).fetchone() == (True,)
        connection.commit()
        # Read-only by default is insufficient. Verify underlying grants separately.
        connection.execute("SET TRANSACTION READ WRITE")
        for statement in (
            "DELETE FROM tea_tasting",
            "INSERT INTO tea_tasting DEFAULT VALUES",
            "CREATE TABLE public.extra_table(id integer)",
            "UPDATE django_migrations SET name=name",
        ):
            try:
                with connection.transaction():
                    connection.execute(statement)
            except psycopg.errors.InsufficientPrivilege:
                continue
            raise AssertionError("Reader has write access")

    connections.close_all()
    connections["default"].settings_dict["USER"] = "tea_runtime"
    verify_runtime()

    with connect("postgres") as connection:
        connection.execute("ALTER ROLE tea_backup CREATEDB")
    try:
        provision("elevated")
    except RuntimeError as error:
        assert "Unexpected deployment role authority" in str(error)
    else:
        raise AssertionError("Setup tolerated an elevated backup role")
    print("roles verified")


if __name__ == "__main__":
    exercise()
