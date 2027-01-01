"""Only run on the private socket created by rehearsal.py."""

import json
import sys
import tempfile
from pathlib import Path

import django
import psycopg
from config.database import LOCK, migrate
from django.conf import settings
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

from __main__ import ACTIVITY, checked_plan, connect, guard, guard_plan, provision

marker, phase = json.load(sys.stdin)
django.setup()


def check_plan(existing):
    with connection.cursor() as cursor:
        cursor.execute(LOCK)
        assert guard(cursor) is existing
        plan = checked_plan(connection, MigrationExecutor(connection))
        guard_plan(plan, existing)
        return plan


def observe(*, fenced, idle, restricted=True):
    with connect("fixture_reader") as observer:
        observer.execute("SET search_path=pg_catalog")
        status = observer.execute(ACTIVITY, ("fixture_reader",)).fetchone()
        assert status == (restricted, fenced, idle, True, True), status


def prepare():
    provision("first")
    with connect("tea_owner") as owner:
        owner.execute("CREATE ROLE fixture_reader LOGIN")
        owner.execute("ALTER ROLE fixture_reader SET default_transaction_read_only = on")
        owner.execute("GRANT CONNECT ON DATABASE tea TO fixture_reader")
    assert check_plan(False)
    migrate()
    assert not check_plan(True)
    with connect("tea_migrate") as rival:
        rival.execute("SET lock_timeout = '200ms'")
        rival.commit()
        try:
            rival.execute(LOCK)
        except psycopg.errors.LockNotAvailable:
            rival.rollback()
        else:
            raise AssertionError("Concurrent maintenance acquired the lock")
        connection.close()
        rival.execute(LOCK)
        # Advisory locking does not fence application writes.
        with connect("tea_runtime") as writer:
            writer.execute("""
                INSERT INTO django_session (session_key, session_data, expire_date)
                VALUES ('fixture', 'before', now())
            """)
            with connect("tea_owner") as owner:
                owner.execute("ALTER ROLE tea_runtime NOLOGIN")
                assert owner.execute("""
                    SELECT count(*) FROM pg_stat_activity
                    WHERE datname='tea' AND usename='tea_runtime'
                """).fetchone() == (1,)
            try:
                connect("tea_runtime").close()
            except psycopg.OperationalError as error:
                assert "not permitted to log in" in str(error)
            else:
                raise AssertionError("New runtime login accepted")
            try:
                rival.execute("LOCK TABLE django_session IN ACCESS EXCLUSIVE MODE")
            except psycopg.errors.LockNotAvailable:
                rival.rollback()
            else:
                raise AssertionError("In-flight transaction failed to block DDL")
        rival.execute("LOCK TABLE django_session IN ACCESS EXCLUSIVE MODE")

    observe(fenced=True, idle=True)
    with connect("tea_backup"):
        observe(fenced=True, idle=False)
    with connect("tea_migrate") as admin:
        admin.execute("GRANT SELECT ON django_session TO fixture_reader")
    observe(fenced=True, idle=True, restricted=False)
    with connect("tea_migrate") as admin:
        admin.execute("REVOKE SELECT ON django_session FROM fixture_reader")
    observe(fenced=True, idle=True)


def upgrade():
    # Extend Django's real session migrations in temporary storage only.
    from django.contrib.sessions import migrations

    with tempfile.TemporaryDirectory() as folder:
        package = Path(folder, "synthetic_sessions")
        package.mkdir()
        (package / "__init__.py").touch()
        initial = Path(migrations.__file__).with_name("0001_initial.py")
        (package / initial.name).write_bytes(initial.read_bytes())
        sys.path.insert(0, folder)
        settings.MIGRATION_MODULES = {"sessions": package.name}
        header = """from django.db import migrations, models
class Migration(migrations.Migration):
    dependencies = [('sessions', '0001_initial')]
    operations = ["""
        candidate = package / "0002_add.py"
        candidate.write_text(
            header
            + """
        migrations.AddField('session', 'extra', models.TextField(null=True))]
"""
        )
        assert len(check_plan(True)) == 1
        migrate()
        assert not check_plan(True)
        # A fresh, independently checked attempt finds nothing left to apply.
        migrate()
        assert not check_plan(True)
        removal = package / "0003_loss.py"
        removal.write_text(
            header.replace("0001_initial", "0002_add")
            + """
        migrations.RemoveField('session', 'session_data')]
"""
        )
        try:
            check_plan(True)
        except RuntimeError as error:
            assert str(error) == "Setup blocked"
        else:
            raise AssertionError("Destructive migration accepted")
        connection.close()

    with connect("tea_owner") as owner:
        owner.execute("ALTER ROLE tea_runtime LOGIN")
    observe(fenced=False, idle=True)
    with connect("tea_runtime") as writer:
        row = writer.execute("""
            UPDATE django_session SET session_data='newer'
            WHERE session_key='fixture' AND session_data='before' AND extra IS NULL
            RETURNING session_data
        """).fetchone()
        assert row == ("newer",)


with connect("postgres") as server:
    if not __debug__ or server.info.server_version // 10000 != 17:
        raise RuntimeError("Require PostgreSQL 17 and enabled checks")
    if server.execute("SHOW fixture.rehearsal").fetchone() != (marker,):
        raise RuntimeError("Not the disposable rehearsal database")
{"prepare": prepare, "upgrade": upgrade}[phase]()
print("verified")
