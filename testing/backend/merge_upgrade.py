"""Test both migration paths in fresh databases."""

import os
from datetime import timedelta
from uuid import uuid4

STYLES = ("tea", "0015_identity_premium_styles")
LAUNCH = ("tea", "0016_terms_receipt")
MERGED = ("tea", "0017_merge_styles_and_terms")
CATALOG = ("tea", "0018_wheel_catalog")
DROP = ("tea", "0032_remove_obsolete_teawheel")
LATEST = ("tea", "0037_invitationproof")
SQUASH = ("tea", "0018_squashed_0031_wheel_catalog")
DISMISSALS = ("tea", "0020_termsnoticedismissal")
MOUNTAINS = ("tea", "0021_cloudy_mountains")
COMBINED = ("tea", "0023_citrus_shino")
CITRUS = ("tea", "0022_citrus")
MEMBERSHIPS = ("tea", "0030_collection_memberships")
DECISIONS = ("tea", "0031_descriptor_decisions")
VOCABULARY = ("tea", "0029_sensory_vocabulary")
NAMED = ("tea", "0028_named_wheels")
ILLUSTRATED = ("tea", "0027_illustrated_editions")
SHARED = ("tea", "0026_shared_compositions")
PICKER_ORDER = ("tea", "0025_picker_order")
FULL_CATALOG = ("tea", "0024_merge_citrus_mountains")
AVAILABILITY = ("tea", "0019_wheel_availability")
DEFAULT = ("tea", "0022_shino_default")
JOINED = ("tea", "0021_merge_shino_terms")
SHINO = ("tea", "0020_shino")
CATALOG_JOIN = ("tea", "0022_merge_shino_mountains")


def check_history(start):
    import django
    from django.db import connection
    from django.db.migrations.executor import MigrationExecutor
    from django.utils.timezone import now

    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    django.setup()
    executor = MigrationExecutor(connection)
    assert not executor.loader.applied_migrations
    assert start in (STYLES, LAUNCH)
    targets = [start, *executor.loader.graph.leaf_nodes("auth")]
    executor.migrate(targets)
    models = executor.loader.project_state(targets).apps
    user = models.get_model("auth", "User").objects.create(username="merge-test")
    identities = models.get_model("tea", "Identity").objects
    identity = identities.create(user=user)
    reference = uuid4()
    if start == STYLES:
        assert identity.premium_styles is False
        identities.filter(pk=identity.pk).update(premium_styles=True)
    else:
        models.get_model("tea", "TermsReceipt").objects.create(
            user=user, version="1.0.0", locale="en", digest="a" * 64, accepted_at=now()
        )
        models.get_model("tea", "RecoveryPosition").objects.create(
            pk=1, committed=1, delivered=1
        )
        models.get_model("tea", "RemovalEvent").objects.create(
            position=1,
            kind="grant",
            reference=reference,
            expires=now() + timedelta(days=1),
        )

    executor = MigrationExecutor(connection)
    other = LAUNCH if start == STYLES else STYLES
    assert other not in executor.loader.applied_migrations
    assert not executor.loader.graph.nodes[MERGED].operations
    assert executor.loader.graph.leaf_nodes("tea") == [LATEST]
    # Start on the retained graph. Django must then recognize a
    # partially applied release and finish the original upgrades.
    executor.loader.replace_migrations = False
    executor.loader.build_graph()
    assert not executor.loader.graph.nodes[JOINED].operations
    executor.migrate([CATALOG])
    executor = MigrationExecutor(connection)
    assert executor.loader.graph.leaf_nodes("tea") == [LATEST]
    executor.migrate([AVAILABILITY])
    executor = MigrationExecutor(connection)
    assert not executor.migration_plan([AVAILABILITY])
    branch = SHINO if start == STYLES else DISMISSALS
    executor.migrate([branch])
    executor = MigrationExecutor(connection)
    assert not executor.migration_plan([branch])
    history = (JOINED, COMBINED) if start == STYLES else (MOUNTAINS, CATALOG_JOIN)
    for step in (
        *history,
        FULL_CATALOG,
        PICKER_ORDER,
        SHARED,
        ILLUSTRATED,
        NAMED,
        VOCABULARY,
        MEMBERSHIPS,
        DECISIONS,
        DROP,
    ):
        executor.migrate([step])
        executor = MigrationExecutor(connection)
        target = SQUASH if step == DECISIONS else step
        assert not executor.migration_plan([target])
    assert {
        STYLES,
        LAUNCH,
        MERGED,
        CATALOG,
        AVAILABILITY,
        DISMISSALS,
        SHINO,
        JOINED,
        DEFAULT,
        MOUNTAINS,
        CATALOG_JOIN,
        CITRUS,
        COMBINED,
        FULL_CATALOG,
        PICKER_ORDER,
        SHARED,
        ILLUSTRATED,
        NAMED,
        VOCABULARY,
        MEMBERSHIPS,
        DECISIONS,
        DROP,
    } <= executor.loader.applied_migrations.keys()
    assert executor.loader.graph.leaf_nodes("tea") == [LATEST]
    models = executor.loader.project_state([DROP]).apps
    styles = dict(models.get_model("tea", "Wheel")._meta.get_field("style").choices)
    assert styles["cloudy-mountains"] == "cloudy-mountains"
    assert styles["shino"] == "shino"
    assert styles["citrus"] == "citrus"
    assert not models.get_model("tea", "TermsNoticeDismissal").objects.exists()
    restored = models.get_model("tea", "Identity").objects.get(user_id=user.pk)
    assert restored.pk == identity.pk and restored.premium_styles is (start == STYLES)
    terms = models.get_model("tea", "TermsReceipt").objects
    events = models.get_model("tea", "RemovalEvent").objects
    if start == LAUNCH:
        assert terms.get(user_id=user.pk).digest == "a" * 64
        assert events.get(position=1).reference == reference
        assert (
            models.get_model("tea", "RecoveryPosition").objects.get(pk=1).delivered == 1
        )
    else:
        assert not terms.exists() and not events.exists()
    executor.migrate([LATEST])
    executor = MigrationExecutor(connection)
    models = executor.loader.project_state([LATEST]).apps
    upgraded = models.get_model("tea", "Identity").objects.get(user_id=user.pk)
    assert upgraded.pk == identity.pk
    grants = list(
        models.get_model("tea", "MembershipGrant")
        .objects.filter(identity_id=identity.pk)
        .values("plan__key", "ends_at", "revoked_at")
    )
    if start == STYLES:
        assert grants == [{"plan__key": "lover", "ends_at": None, "revoked_at": None}]
    else:
        assert grants == []
    plans = models.get_model("tea", "SubscriptionPlan").objects
    assert set(plans.values_list("key", flat=True)) == {"free", "lover", "master"}
    print("Verified", start[1], "through", LATEST[1])
