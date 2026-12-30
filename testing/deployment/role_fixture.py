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
    with connect("tea_owner") as connection:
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


def verify_wheel_catalog(connection):
    """Prove the new tables and current publications are readable."""
    assert connection.execute("""
        SELECT count(*), count(DISTINCT key)
        FROM tea_sensorydescriptor
    """).fetchone() == (204, 204)
    assert connection.execute("""
        SELECT count(*) FROM tea_pick p
        LEFT JOIN tea_sensorydescriptor d ON p.node_id=d.id WHERE d.id IS NULL
    """).fetchone() == (0,)
    assert connection.execute("""
        SELECT c.name, count(*)
        FROM tea_composition c
        JOIN tea_compositionversion v ON v.id=c.current_id AND v.composition_id=c.name
        JOIN tea_wheel w ON w.composition_id=c.name
        JOIN tea_wheelname n ON n.wheel_id=w.id
        JOIN tea_wheelversion p ON p.issuer_id=w.id AND p.id=w.current_id
        WHERE p.shared_id=v.id AND p.root IS NULL
        GROUP BY c.name ORDER BY c.name
    """).fetchall() == [("TeaRoom", 1), ("TeaWheel", 8)]
    assert connection.execute("""
        SELECT (SELECT count(*) FROM tea_placement WHERE composition_id='TeaWheel'),
               (SELECT count(*) FROM tea_compositionversion),
               (SELECT count(*) FROM tea_wheeloperation)
    """).fetchone() == (48, 2, 0)
    assert connection.execute("""
        SELECT (SELECT count(*) FROM tea_placement WHERE composition_id='TeaRoom'),
               (SELECT count(*) FROM tea_familymembership),
               (SELECT count(DISTINCT descriptor_id) FROM tea_familymembership),
               (SELECT count(*) FROM tea_membershiparchive)
    """).fetchone() == (28, 270, 204, 0)
    # The two compositions share 66 descriptors. A total alone can hide a
    # missing aroma in one composition and an extra membership in the other.
    assert connection.execute("""
        SELECT p.composition_id, count(*), count(DISTINCT m.descriptor_id)
        FROM tea_familymembership m
        JOIN tea_placement p ON p.id=m.placement_id
        GROUP BY p.composition_id ORDER BY p.composition_id
    """).fetchall() == [("TeaRoom", 142, 142), ("TeaWheel", 128, 128)]
    assert connection.execute("""
        SELECT (SELECT count(*) FROM tea_descriptordecision),
               (SELECT count(*) FROM tea_sensorydescriptor WHERE canonical_id IS NOT NULL),
               (SELECT count(*) FROM tea_familymembership WHERE source_descriptor_id IS NOT NULL)
    """).fetchone() == (0, 0, 0)


def check_neon_setup():
    """Exercise the actual SQL on a disposable socket. No provider credentials."""
    from types import SimpleNamespace
    from config.neon_roles import set_neon_password

    marker = secrets.token_urlsafe(34) + "'"
    with connect("tea_owner") as c:
        try:
            set_neon_password(c, "tea_backup", marker)
        except RuntimeError:
            pass
        else:
            raise AssertionError("Plaintext connection accepted")
        # A local PostgreSQL socket has no TLS or tracking extension.
        # Substitute transport metadata only for the SQL compatibility test.
        local = SimpleNamespace(
            autocommit=False, info=c.info, pgconn=SimpleNamespace(ssl_in_use=True),
            execute=c.execute,
        )
        c.execute("SET LOCAL pg_stat_statements.track = 'all'")
        try:
            set_neon_password(local, "tea_backup", marker)
        except RuntimeError:
            pass
        else:
            raise AssertionError("Nested statement tracking accepted")
        c.execute("SET LOCAL pg_stat_statements.track = 'top'")
        for target, password in (("tea_owner", marker), ("tea_migrate", "short")):
            try:
                with c.transaction():
                    set_neon_password(local, target, password)
            except psycopg.errors.RaiseException as error:
                assert marker not in str(error) and password not in str(error)
            else:
                raise AssertionError("Unexpected password change")
        for role in ("tea_migrate", "tea_runtime", "tea_backup"):
            set_neon_password(local, role, secrets.token_urlsafe(34) + "'")
        assert c.execute(
            "SELECT to_regprocedure('pg_temp.tea_set_login(text,text)')"
        ).fetchone() == (None,)
        c.rollback()


def exercise():
    # The wrapper initializes this marker only in its new unnetworked database.
    with connect("postgres") as connection:
        assert sys.argv[0] == "-c" and len(sys.argv) == 2
        if connection.execute(
            "SELECT current_setting('fixture.rehearsal')"
        ).fetchone() != (sys.argv[1],):
            raise RuntimeError("Not a disposable rehearsal")
        # Only the disposable cluster initializer needs superuser rights.
        connection.execute("CREATE ROLE tea_owner LOGIN CREATEROLE NOSUPERUSER")
        connection.execute("ALTER DATABASE tea OWNER TO tea_owner")
    try:
        provision("interrupt")
    except InterruptedError:
        pass
    with connect("postgres") as connection:
        assert not connection.execute(
            "SELECT 1 FROM pg_roles WHERE rolname IN ('tea_runtime', 'tea_migrate', 'tea_backup')"
        ).fetchone()

    provision("first")
    check_neon_setup()
    migrate()
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(provision, ["first retry", "second retry"]))
    migrate()
    catalog_counts = (
        "SELECT standalone, count(*) FROM tea_catalognode GROUP BY standalone"
    )
    with connect("tea_migrate") as connection:
        expected = dict(connection.execute(catalog_counts).fetchall())
        assert expected[False] == 170 and expected[True] > 0
        verify_wheel_catalog(connection)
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
        assert dict(connection.execute(catalog_counts).fetchall()) == expected
        verify_wheel_catalog(connection)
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
            "UPDATE tea_composition SET name=name",
            "DELETE FROM tea_wheeloperation",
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
    with connect("tea_runtime") as connection:
        verify_wheel_catalog(connection)
        for table in ("tea_membershiparchive", "tea_descriptordecision"):
            query = "SELECT has_table_privilege(%s, 'INSERT,UPDATE,DELETE')"
            assert connection.execute(query, (table,)).fetchone() == (False,)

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
