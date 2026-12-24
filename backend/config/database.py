"""Run each job with its own PostgreSQL identity."""

import os
import sys

import psycopg
from psycopg import sql

from .deployment import DATABASE_KEYS, DATABASE_USERS, InvalidSetting, credentials

MIGRATOR = DATABASE_USERS["migrate"]
RUNTIME = DATABASE_USERS["api"]
# Lock the session through migrations and catalog setup.
LOCK = "SELECT pg_advisory_lock(791530421)"
READ_ONLY = {
    "django_migrations",
    "django_content_type",
    "auth_permission",
    "socialaccount_socialapp",
}
SEQUENCES = """
    SELECT seq.relname, tbl.relname,
           has_sequence_privilege('tea_runtime', seq.oid, 'USAGE'),
           has_sequence_privilege('tea_runtime', seq.oid,
                                  'SELECT,UPDATE,USAGE WITH GRANT OPTION')
    FROM pg_class seq
    LEFT JOIN pg_depend d ON d.objid=seq.oid AND d.classid='pg_class'::regclass
                          AND d.refclassid='pg_class'::regclass
                          AND d.deptype IN ('a','i')
    LEFT JOIN pg_class tbl ON tbl.oid=d.refobjid
    WHERE seq.relkind='S' AND seq.relnamespace='public'::regnamespace
"""


def provision():
    passwords = credentials(DATABASE_KEYS)
    with psycopg.connect(
        host="db",
        dbname="tea",
        user=DATABASE_USERS["bootstrap"],
        password=passwords["BOOTSTRAP_PASSWORD"],
        connect_timeout=5,
    ) as conn:
        conn.execute(LOCK)
        for name, key in [
            (MIGRATOR, "MIGRATE_PASSWORD"),
            (RUNTIME, "RUNTIME_PASSWORD"),
        ]:
            role = sql.Identifier(name)
            if not conn.execute(
                "SELECT 1 FROM pg_roles WHERE rolname=%s", [name]
            ).fetchone():
                conn.execute(sql.SQL("CREATE ROLE {} LOGIN").format(role))
            if conn.execute(
                """
                SELECT 1 FROM pg_roles r WHERE rolname=%s AND (
                    rolsuper OR rolcreatedb OR rolcreaterole
                    OR rolreplication OR rolbypassrls
                    OR EXISTS (SELECT 1 FROM pg_auth_members WHERE member=r.oid))
            """,
                [name],
            ).fetchone():
                raise RuntimeError("Unexpected deployment role authority")
            # Keep passwords out of SQL and database diagnostics.
            verifier = conn.pgconn.encrypt_password(
                passwords[key].encode(), name.encode(), b"scram-sha-256"
            ).decode()
            conn.execute(
                sql.SQL("ALTER ROLE {} PASSWORD {}").format(role, sql.Literal(verifier))
            )
        conn.execute("REVOKE ALL ON DATABASE tea FROM PUBLIC")
        conn.execute("REVOKE ALL ON SCHEMA public FROM PUBLIC")
        conn.execute("GRANT CONNECT ON DATABASE tea TO tea_migrate, tea_runtime")
        conn.execute("GRANT USAGE, CREATE ON SCHEMA public TO tea_migrate")
        conn.execute("GRANT USAGE ON SCHEMA public TO tea_runtime")
        if conn.execute("""
            SELECT 1 FROM pg_class WHERE relnamespace='public'::regnamespace
              AND relkind IN ('r','p','S','v','m','f')
              AND relowner <> 'tea_migrate'::regrole
        """).fetchone():
            raise RuntimeError(
                "Unexpected object owner. Restore into a clean database "
                "as the migrator."
            )


def tables():
    from django.apps import apps

    return {
        m._meta.db_table
        for m in apps.get_models(include_auto_created=True)
        if m._meta.managed and not m._meta.proxy
    } | {"django_migrations"}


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
            cursor.execute(
                "REVOKE ALL ON ALL TABLES IN SCHEMA public FROM tea_runtime, PUBLIC"
            )
            cursor.execute(
                "REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM tea_runtime, PUBLIC"
            )
            for name in sorted(tables()):
                actions = (
                    "SELECT" if name in READ_ONLY else "SELECT, INSERT, UPDATE, DELETE"
                )
                cursor.execute(
                    sql.SQL("GRANT {} ON TABLE public.{} TO tea_runtime").format(
                        sql.SQL(actions), sql.Identifier(name)
                    )
                )
            cursor.execute(SEQUENCES)
            writable = tables() - READ_ONLY
            for sequence, owner, _, _ in cursor.fetchall():
                if owner in writable:
                    cursor.execute(
                        sql.SQL(
                            "GRANT USAGE ON SEQUENCE public.{} TO tea_runtime"
                        ).format(sql.Identifier(sequence))
                    )
    connection.close()


def verify_runtime():
    import django
    from django.db import connection

    django.setup()
    with connection.cursor() as cursor:
        cursor.execute("""
            SELECT current_user = 'tea_runtime'
              AND NOT (rolsuper OR rolcreatedb OR rolcreaterole
                    OR rolreplication OR rolbypassrls)
              AND NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member=r.oid)
              AND has_database_privilege(current_database(), 'CONNECT')
              AND NOT has_database_privilege(current_database(),
                                             'CREATE,TEMP,CONNECT WITH GRANT OPTION')
              AND has_schema_privilege('public','USAGE')
              AND NOT EXISTS (SELECT 1 FROM pg_namespace n
                              WHERE n.nspowner=r.oid
                                 OR has_schema_privilege(n.oid,'CREATE'))
              AND NOT EXISTS (SELECT 1 FROM pg_class WHERE relowner=r.oid)
              AND NOT EXISTS (SELECT 1 FROM pg_proc WHERE proowner=r.oid)
            FROM pg_roles r WHERE rolname=current_user
        """)
        if not cursor.fetchone()[0]:
            raise RuntimeError("Runtime identity has unexpected authority")
        cursor.execute("""
            SELECT relname, has_table_privilege(oid,'SELECT'),
                   has_table_privilege(oid,'INSERT')
                     AND has_table_privilege(oid,'UPDATE')
                     AND has_table_privilege(oid,'DELETE'),
                   has_any_column_privilege(oid,'INSERT,UPDATE,REFERENCES')
                     OR has_table_privilege(oid,'DELETE'),
                   has_table_privilege(
                       oid,
                       'TRUNCATE,REFERENCES,TRIGGER,MAINTAIN,'
                       'SELECT WITH GRANT OPTION,INSERT WITH GRANT OPTION,'
                       'UPDATE WITH GRANT OPTION,DELETE WITH GRANT OPTION'
                   )
            FROM pg_class WHERE relnamespace='public'::regnamespace
              AND relkind IN ('r','p','v','m','f')
        """)
        expected = tables()
        for name, readable, writable, any_write, elevated in cursor.fetchall():
            can_write = name in expected and name not in READ_ONLY
            if (
                elevated
                or readable != (name in expected)
                or writable != can_write
                or any_write != can_write
            ):
                raise RuntimeError("Unexpected relation privileges")
            expected.discard(name)
        if expected:
            raise RuntimeError("Incomplete application schema")
        cursor.execute(SEQUENCES)
        writable_tables = tables() - READ_ONLY
        for _, owner, usage, elevated in cursor.fetchall():
            if elevated or usage != (owner in writable_tables):
                raise RuntimeError("Unexpected sequence privileges")
    connection.close()


def main():
    job = sys.argv[1]
    if job == "provision":
        provision()
    elif job == "migrate" and os.environ["TEA_JOB"] == "migrate":
        migrate()
    elif job == "serve" and os.environ["TEA_JOB"] == "api":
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
