"""Grant runtime access and check effective PostgreSQL privileges."""

from psycopg import sql

READ_ONLY = {
    "django_migrations",
    "tea_catalognode",
    "tea_descriptordecision",
    "tea_membershiparchive",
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


def grant_runtime_access(cursor, names):
    cursor.execute("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM tea_runtime, PUBLIC")
    cursor.execute(
        "REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM tea_runtime, PUBLIC"
    )
    for name in sorted(names):
        actions = "SELECT" if name in READ_ONLY else "SELECT, INSERT, UPDATE, DELETE"
        cursor.execute(
            sql.SQL("GRANT {} ON TABLE public.{} TO tea_runtime").format(
                sql.SQL(actions), sql.Identifier(name)
            )
        )
    cursor.execute(SEQUENCES)
    writable = names - READ_ONLY
    for sequence, owner, _, _ in cursor.fetchall():
        if owner in writable:
            cursor.execute(
                sql.SQL("GRANT USAGE ON SEQUENCE public.{} TO tea_runtime").format(
                    sql.Identifier(sequence)
                )
            )


def verify_identity(cursor):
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


def verify_relations(cursor, expected):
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
    remaining = expected.copy()
    for name, readable, writable, any_write, elevated in cursor.fetchall():
        can_write = name in remaining and name not in READ_ONLY
        if (
            elevated
            or readable != (name in remaining)
            or writable != can_write
            or any_write != can_write
        ):
            raise RuntimeError("Unexpected relation privileges")
        remaining.discard(name)
    if remaining:
        raise RuntimeError("Incomplete application schema")


def verify_sequences(cursor, expected):
    cursor.execute(SEQUENCES)
    writable_tables = expected - READ_ONLY
    for _, owner, usage, elevated in cursor.fetchall():
        if elevated or usage != (owner in writable_tables):
            raise RuntimeError("Unexpected sequence privileges")
