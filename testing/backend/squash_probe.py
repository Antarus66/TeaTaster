"""Compare direct installation with both historical migration paths."""

import os

BASE = ("tea", "0017_merge_styles_and_terms")
FIRST = ("tea", "0018_wheel_catalog")
LAST = ("tea", "0031_descriptor_decisions")
SQUASH = ("tea", "0018_squashed_0031_wheel_catalog")


def _connection():
    if os.environ.get("DJANGO_SECRET_KEY") != "verification-only":
        raise RuntimeError("Run only inside the disposable upgrade stack.")
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    import django
    from django.db import connection

    django.setup()
    return connection


def bootstrap_legacy(target: str):
    """Reach a pre-squash checkpoint from a disposable older image."""
    from django.db.migrations.executor import MigrationExecutor

    connection = _connection()
    executor = MigrationExecutor(connection)
    step = ("tea", target)
    assert step in executor.loader.disk_migrations[SQUASH].replaces[:-1]
    executor.loader.replace_migrations = False
    executor.loader.build_graph()
    assert not any(backwards for _, backwards in executor.migration_plan([step]))
    executor.migrate([step])
    return MigrationExecutor(connection)


def _schema(connection):
    """Compare definitions independently of generated database names."""
    queries = {
        "columns": """
            SELECT table_name, column_name, data_type, is_nullable,
                   character_maximum_length, is_identity, column_default
            FROM information_schema.columns WHERE table_name LIKE 'tea_%'
        """,
        "constraints": """
            SELECT c.relname, k.contype, pg_get_constraintdef(k.oid, true)
            FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid
            WHERE c.relname LIKE 'tea_%'
        """,
        "indexes": """
            SELECT tablename, substring(indexdef FROM ' USING .*')
            FROM pg_indexes WHERE tablename LIKE 'tea_%'
        """,
        "triggers": """
            SELECT t.tgname, pg_get_triggerdef(t.oid), pg_get_functiondef(t.tgfoid)
            FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid
            WHERE c.relname LIKE 'tea_%' AND NOT t.tgisinternal
        """,
        "view": "SELECT pg_get_viewdef('tea_catalognode'::regclass)",
    }
    results = {}
    with connection.cursor() as cursor:
        for key, query in queries.items():
            cursor.execute(query)
            results[key] = sorted(cursor.fetchall())
    return results


def _populated(connection):
    from django.db.migrations.executor import MigrationExecutor

    executor = MigrationExecutor(connection)
    apps = executor.loader.project_state([BASE]).apps
    node = apps.get_model("tea", "CatalogNode").objects.create(
        kind="leaf", position=1, en="Test", ua="Проба", cs="Zkouška"
    )
    root = {"children": [{"id": str(node.pk), "kind": "leaf", "en": node.en}]}
    version = apps.get_model("tea", "WheelVersion").objects.create(root=root)
    with connection.cursor() as cursor:
        # Check our fixture's FK before the next migration alters it.
        cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
        cursor.execute("SET CONSTRAINTS ALL DEFERRED")
    executor.migrate([SQUASH])
    current = executor.loader.project_state([SQUASH]).apps
    assert current.get_model("tea", "SensoryDescriptor").objects.get(pk=node.pk)
    restored = current.get_model("tea", "WheelVersion").objects.get(pk=version.pk)
    assert restored.legacy_root == root


def check_squash():
    """Replay all routes in one disposable database."""
    from django.db import transaction
    from django.db.migrations.executor import MigrationExecutor
    from django.test.utils import CaptureQueriesContext

    connection = _connection()
    initial = MigrationExecutor(connection)
    assert not initial.loader.applied_migrations
    initial.migrate([BASE])
    with transaction.atomic():
        partial = bootstrap_legacy(FIRST[1])
        assert SQUASH not in partial.loader.graph.nodes
        partial.migrate([LAST])
        expected = _schema(connection)
        models = partial.loader.project_state([LAST]).models
        transaction.set_rollback(True)
    with transaction.atomic():
        _populated(connection)
        assert _schema(connection) == expected
        transaction.set_rollback(True)

    direct = MigrationExecutor(connection)
    assert FIRST not in direct.loader.applied_migrations
    assert direct.loader.project_state([SQUASH]).models == models
    with CaptureQueriesContext(connection) as captured:
        direct.migrate([SQUASH])
    sql = " ".join(q["sql"] for q in captured).lower().replace('"', "")
    assert "create table tea_sensorydescriptor" in sql
    for obsolete in ("aroma", "familyaroma", "wheelfamily"):
        assert f"create table tea_{obsolete}" not in sql
    assert _schema(connection) == expected
    assert not MigrationExecutor(connection).migration_plan([SQUASH])
    print("Verified direct wheel schema", {k: len(v) for k, v in expected.items()})
