"""Replay old upgrade paths without reversing the live test schema."""

from uuid import uuid4

from django.core.management.color import no_style
from django.db import connection, transaction
from django.db.migrations.executor import MigrationExecutor


def historical_fixture(test, revision):
    """Project this test's rows into an isolated historical schema."""
    quote = connection.ops.quote_name
    schema = quote(f"history_{uuid4().hex}")
    with connection.cursor() as cursor:
        cursor.execute("SELECT current_schema(), current_setting('search_path')")
        source, path = cursor.fetchone()
        cursor.execute(f"CREATE SCHEMA {schema}")

    def restore():
        with connection.cursor() as cursor:
            cursor.execute("SELECT set_config('search_path', %s, false)", [path])
            cursor.execute(f"DROP SCHEMA {schema} CASCADE")

    test.addCleanup(restore)
    with connection.cursor() as cursor:
        cursor.execute(f"SET search_path TO {schema}")
    executor = MigrationExecutor(connection)
    targets = [("tea", revision), *executor.loader.graph.leaf_nodes("auth")]
    old = executor.migrate(targets).apps
    models = [old.get_model("auth", "User"), *old.get_app_config("tea").get_models()]
    with transaction.atomic(), connection.cursor() as cursor:
        # Replace the factory tea types with the fixture's original IDs.
        old.get_model("tea", "TeaType").objects.all().delete()
        for model in models:
            table = quote(model._meta.db_table)
            columns = ", ".join(quote(f.column) for f in model._meta.concrete_fields)
            cursor.execute(
                f"INSERT INTO {table} ({columns}) "
                f"SELECT {columns} FROM {quote(source)}.{table}"
            )
        for statement in connection.ops.sequence_reset_sql(no_style(), models):
            cursor.execute(statement)
    return old
