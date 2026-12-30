"""Configure the two login roles and check migrator ownership."""

from psycopg import sql

from .deployment import DATABASE_USERS
from .neon_roles import set_neon_password


def configure_role(conn, name, password, *, neon=False):
    role = sql.Identifier(name)
    if not conn.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", [name]).fetchone():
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
    if neon:
        set_neon_password(conn, name, password)
        return
    # Standard PostgreSQL accepts a client-generated verifier.
    verifier = conn.pgconn.encrypt_password(
        password.encode(), name.encode(), b"scram-sha-256"
    ).decode()
    conn.execute(
        sql.SQL("ALTER ROLE {} PASSWORD {}").format(role, sql.Literal(verifier))
    )


def provision_roles(conn, passwords, *, neon=False):
    configure_role(
        conn, DATABASE_USERS["migrate"], passwords["MIGRATE_PASSWORD"], neon=neon
    )
    configure_role(
        conn, DATABASE_USERS["api"], passwords["RUNTIME_PASSWORD"], neon=neon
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
            "Unexpected object owner. Restore into a clean database as the migrator."
        )


def provision_reader(conn, password, *, neon=False):
    """Grant no ownership or elevated role to the backup login."""
    configure_role(conn, "tea_backup", password, neon=neon)
    conn.execute("REVOKE ALL ON DATABASE tea FROM tea_backup")
    conn.execute("REVOKE ALL ON SCHEMA public FROM tea_backup")
    conn.execute("GRANT CONNECT ON DATABASE tea TO tea_backup")
    conn.execute("GRANT USAGE ON SCHEMA public TO tea_backup")
    conn.execute("ALTER ROLE tea_backup SET default_transaction_read_only = on")


def grant_reader(cursor):
    for kind in ("TABLES", "SEQUENCES"):
        target = sql.SQL(" ON ALL {} IN SCHEMA public ").format(sql.SQL(kind))
        cursor.execute(sql.SQL("REVOKE ALL") + target + sql.SQL("FROM tea_backup"))
        cursor.execute(sql.SQL("GRANT SELECT") + target + sql.SQL("TO tea_backup"))
