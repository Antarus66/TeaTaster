"""Install the current catalog directly, preserving old upgrade paths.

Keep the replaced files during the transition. They supply the frozen
model state and the original conversions for previously populated sites.
"""

from django.conf import settings
from django.db import migrations
from django.db.migrations.loader import MigrationLoader

HISTORY = (
    "0018_wheel_catalog",
    "0019_wheel_availability",
    "0020_termsnoticedismissal",
    "0020_shino",
    "0021_merge_shino_terms",
    "0022_shino_default",
    "0022_citrus",
    "0023_citrus_shino",
    "0021_cloudy_mountains",
    "0022_merge_shino_mountains",
    "0024_merge_citrus_mountains",
    "0025_picker_order",
    "0026_shared_compositions",
    "0027_illustrated_editions",
    "0028_named_wheels",
    "0029_sensory_vocabulary",
    "0030_collection_memberships",
    "0031_descriptor_decisions",
)


def historical():
    # Resolve the original operations after Django has loaded this file.
    loader = MigrationLoader(None, load=False)
    loader.load_disk()
    return [loader.disk_migrations["tea", name] for name in HISTORY]


def populated(connection):
    # Hold the lock through the empty-table check and replacement.
    with connection.cursor() as cursor:
        cursor.execute("""
            LOCK TABLE tea_catalognode, tea_wheelversion, tea_pick, tea_head
            IN ACCESS EXCLUSIVE MODE
        """)
        cursor.execute("""
            SELECT EXISTS (SELECT FROM tea_catalognode)
                OR EXISTS (SELECT FROM tea_wheelversion)
                OR EXISTS (SELECT FROM tea_pick)
                OR EXISTS (SELECT FROM tea_head)
        """)
        return cursor.fetchone()[0]


def upgrade_existing(connection, state):
    # No replaced migration was recorded yet. Older installations may
    # already have publications, receipts or an unfinished tree.
    for original in historical():
        with connection.schema_editor() as editor:
            state = original.apply(state, editor)
        # Finish FK checks before a subsequent ALTER TABLE.
        with connection.cursor() as cursor:
            cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
            cursor.execute("SET CONSTRAINTS ALL DEFERRED")


def install_tables(editor, before, after):
    for app, name in sorted(after.models.keys() - before.models.keys()):
        if app != "tea":
            continue
        model = after.apps.get_model(app, name)
        if model._meta.managed and not model._meta.proxy:
            editor.create_model(model)

    versions = after.apps.get_model("tea", "WheelVersion")
    original = before.apps.get_model("tea", "WheelVersion")
    editor.alter_field(
        versions,
        original._meta.get_field("root"),
        versions._meta.get_field("legacy_root"),
    )
    for name in ("edition", "premium", "overrides", "shared", "issuer"):
        editor.add_field(versions, versions._meta.get_field(name))
    for constraint in versions._meta.constraints:
        editor.add_constraint(versions, constraint)
    head = after.apps.get_model("tea", "Head")
    for name in ("default_wheel", "hidden_choices", "picker_order"):
        editor.add_field(head, head._meta.get_field(name))


def install_guards(editor):
    editor.execute("""
        ALTER TABLE tea_pick
            DROP CONSTRAINT tea_pick_node_id_89cd07ae_fk_tea_catalognode_id,
            ADD CONSTRAINT pick_descriptor FOREIGN KEY (node_id)
                REFERENCES tea_sensorydescriptor(id) DEFERRABLE INITIALLY DEFERRED;
        DROP TABLE tea_catalognode;
        ALTER TABLE tea_wheelversion ADD CONSTRAINT publication_provenance
            CHECK ((issuer_id IS NULL) = (shared_id IS NULL));
        CREATE TRIGGER protect_composition BEFORE UPDATE OR DELETE
            ON tea_compositionversion FOR EACH ROW EXECUTE FUNCTION immutable_wheel();
        INSERT INTO tea_composition (name) VALUES ('TeaWheel'), ('TeaRoom');
    """)
    # Reuse the frozen guard definitions. Django's create_model has
    # already created the varchar pattern indexes in the last step.
    placements, decisions = historical()[-2:]
    guards = [
        placements.operations[-1],
        *[op for op in decisions.operations if isinstance(op, migrations.RunSQL)][:-1],
    ]
    if len(guards) != 3 or not all(isinstance(op, migrations.RunSQL) for op in guards):
        raise RuntimeError("Unexpected catalog guard migration layout.")
    for operation in guards:
        editor.execute(operation.sql, None)


class InstallCatalog(migrations.SeparateDatabaseAndState):
    reversible = False
    reduces_to_sql = False

    def state_forwards(self, app_label, state):
        for original in historical():
            original.mutate_state(state, preserve=False)

    def describe(self):
        return "Install the current wheel schema or upgrade an existing catalog"

    def database_forwards(self, app_label, schema_editor, from_state, to_state):
        if populated(schema_editor.connection):
            upgrade_existing(schema_editor.connection, from_state)
        else:
            # Flush generated foreign keys and indexes while still in
            # the outer transaction that records the replacement.
            with schema_editor.connection.schema_editor() as editor:
                install_tables(editor, from_state, to_state)
            install_guards(schema_editor)


class Migration(migrations.Migration):
    dependencies = [
        ("tea", "0017_merge_styles_and_terms"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    replaces = [("tea", name) for name in HISTORY]
    operations = [InstallCatalog()]
