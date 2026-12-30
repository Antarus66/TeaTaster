"""Install Neon login credentials on a direct owner session."""

from .deployment import DATABASE_USERS

# The provider needs a password at commit. Keep values out of the
# submitted SQL, use a temporary invoker function, and refuse nested
# statement tracking. The caller owns the transaction and setup lock.
_LOGGING = """
SELECT current_setting('pg_stat_statements.track', true) IN ('top', 'none')
   AND current_setting('log_statement') = 'none'
   AND current_setting('log_min_duration_statement') = '-1'
   AND current_setting('log_min_duration_sample') = '-1'
   AND current_setting('log_transaction_sample_rate')::numeric = 0
   AND current_setting('log_parameter_max_length_on_error') = '0'
   AND coalesce(current_setting('pgaudit.log', true), 'none') = 'none'
   AND coalesce(current_setting('auto_explain.log_min_duration', true), '-1') = '-1'
   AND current_setting('password_encryption') = 'scram-sha-256'
   AND current_user = 'tea_owner' AND session_user = current_user
   AND current_database() = 'tea'
"""
_CREATE = """
CREATE FUNCTION pg_temp.tea_set_login(target text, secret text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $fn$
BEGIN
    IF target IS NULL OR target NOT IN ('tea_migrate','tea_runtime','tea_backup')
        OR secret IS NULL OR length(secret) < 32 THEN
        RAISE EXCEPTION 'Invalid setup input';
    END IF;
    EXECUTE format('ALTER ROLE %I PASSWORD %L', target, secret);
EXCEPTION WHEN query_canceled OR assert_failure OR OTHERS THEN
    RAISE EXCEPTION 'Database login setup failed';
END
$fn$
"""


def set_neon_password(conn, name, password):
    if (
        conn.autocommit
        or conn.info.user != DATABASE_USERS["owner"]
        or not conn.pgconn.ssl_in_use
        or conn.execute(_LOGGING).fetchone() != (True,)
    ):
        raise RuntimeError("Unverified Neon setup session")
    conn.execute(_CREATE)
    conn.execute(
        "SELECT pg_temp.tea_set_login(%s::text, %s::text)",
        [name, password],
    )
    conn.execute("DROP FUNCTION pg_temp.tea_set_login(text, text)")
