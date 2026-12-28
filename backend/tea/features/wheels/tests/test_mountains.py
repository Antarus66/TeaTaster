"""Check the separate paper drawing and shared stock vocabulary."""

from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from threading import Barrier
from unittest.mock import patch

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import connections
from django.test import TestCase, TransactionTestCase

from ..models import CatalogNode, FamilyAroma, Head, Wheel, WheelFamily, WheelVersion
from ..seeding import initialize_catalog, print_edition, seed, seed_shino
from ..seeding.citrus import initialize_citrus
from ..seeding.flowing import update_minimalist
from ..seeding.mountains import add_cloudy_mountains
from ..services import choose_default, publish_wheel, set_availability

KEY = "cloudy-mountains"
EDITION = {
    "key": KEY,
    "style": KEY,
    "name": "Cloudy Mountains",
    "artwork_version": 1,
}


def stock():
    seed()
    print_edition()
    initialize_catalog()
    update_minimalist()
    return Wheel.objects.get(key="minimal")


class MountainEditionTests(TestCase):
    def test_earlier_cloudy_publication_keeps_its_id_and_follows_shino(self):
        stock()
        add_cloudy_mountains()
        original = Wheel.objects.get(key=KEY).current_id
        call_command("seed_wheel")
        offers = self.client.get("/api/v2/wheels/current/").json()["alternatives"]
        self.assertEqual(offers[0]["key"], "shino")
        self.assertEqual([row["key"] for row in offers[-2:]], [KEY, "citrus"])
        self.assertEqual(offers[-2]["id"], original)
        self.assertGreater(offers[0]["id"], original)

    def test_existing_citrus_pin_stays_last_after_adding_cloudy_mountains(self):
        stock()
        seed_shino()
        initialize_citrus()
        citrus = Wheel.objects.get(key="citrus")
        choose_default(citrus.pk)
        call_command("seed_wheel")
        current = self.client.get("/api/v2/wheels/current/").json()
        self.assertEqual(current["id"], citrus.current_id)
        offers = current["alternatives"]
        self.assertEqual(offers[0]["key"], "shino")
        self.assertEqual([row["key"] for row in offers[-2:]], [KEY, "citrus"])
        self.assertGreater(offers[-2]["id"], offers[-1]["id"])

    def test_exact_key_style_and_revision_before_legacy_artwork(self):
        for edition, revision in (
            (EDITION, 1),
            (EDITION, 2),
            (EDITION, 3),
            (EDITION, 5),
            (EDITION | {"artwork_version": 2}, 4),
            (EDITION | {"key": "other"}, 1),
            (EDITION | {"style": "lotus"}, 2),
            (EDITION | {"key": "minimal", "style": "minimalist"}, 4),
        ):
            with self.subTest(edition=edition, revision=revision):
                version = WheelVersion(edition=edition, revision=revision)
                self.assertFalse(version.selectable)
        self.assertTrue(WheelVersion(edition=EDITION, revision=4).selectable)
        for invalid in (
            {"style": "lotus"},
            {"key": "another"},
            {"artwork_version": 2},
            {"premium": True},
        ):
            self.assertRaises(ValidationError, Wheel(**(EDITION | invalid)).full_clean)

    def test_reject_incomplete_and_inner_or_aggregate_choices(self):
        source = stock()
        wheel = Wheel.objects.create(**EDITION)
        for row in source.wheelfamily_set.all():
            row.pk = None
            row.wheel = wheel
            row.save()
        version = publish_wheel(wheel.pk)
        self.assertTrue(version.selectable)
        self.assertEqual(version.revision, 4)
        group = CatalogNode.objects.get(seed="flowing-group-0-0")
        for field, value in (("cs", None), ("ring", "taste")):
            CatalogNode.objects.filter(pk=group.pk).update(**{field: value})
            self.assertRaises(ValidationError, publish_wheel, wheel.pk)
            group.save()
        wheel.wheelfamily_set.filter(family_id=group.pk).update(
            parent=None, position=16
        )
        self.assertRaises(ValidationError, publish_wheel, wheel.pk)
        wheel.refresh_from_db()
        self.assertEqual(wheel.current, version)


class MountainSeedTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.source = stock()
        seed_shino()
        initialize_citrus()

    def test_share_exact_tree_and_preserve_local_settings_and_edits(self):
        other = Wheel.objects.create(key="garden", name="Garden", style="lotus")
        group = self.source.families.get(node__seed="flowing-group-0-0")
        WheelFamily.objects.create(wheel=other, family=group, position=0)
        publish_wheel(other.pk)
        choose_default(other.pk)
        set_availability(self.source.pk, False)
        links = list(FamilyAroma.objects.order_by("pk").values())
        call_command("seed_wheel")
        wheel = Wheel.objects.get(key=KEY)
        original = wheel.current
        self.assertNotEqual(original.pk, self.source.current_id)
        self.assertEqual(original.edition, EDITION)
        self.assertEqual(original.root, self.source.current.root)
        self.assertEqual(wheel.families.count(), 60)
        self.assertEqual(Head.objects.get().default_wheel, other)
        self.assertEqual(list(FamilyAroma.objects.order_by("pk").values()), links)
        set_availability(wheel.pk, False)
        wheel.wheelfamily_set.filter(family=group).update(position=10)
        call_command("seed_wheel")
        wheel.refresh_from_db()
        self.assertEqual(wheel.current, original)
        self.assertEqual(wheel.wheelfamily_set.get(family=group).position, 10)
        self.assertEqual(Head.objects.get().hidden_choices, [self.source.pk, wheel.pk])
        self.assertEqual(WheelVersion.objects.filter(revision=4).count(), 1)

    def test_conflicting_key_keeps_draft(self):
        draft = Wheel.objects.create(key=KEY, name="Local", style="classic")
        warning = StringIO()
        call_command("seed_wheel", stderr=warning)
        self.assertIn("existing cloudy-mountains key", warning.getvalue())
        draft.refresh_from_db()
        self.assertEqual(draft.name, "Local")
        self.assertIsNone(draft.current_id)
        self.assertFalse(draft.families.exists())

    def test_incompatible_legacy_default_is_preserved_but_not_offered(self):
        # Before the key was reserved, a user could publish it as Lotus.
        wheel = Wheel.objects.create(key=KEY, style="lotus", name="Personal")
        previous = WheelVersion.objects.create(
            revision=2,
            edition=wheel.edition,
            root=Wheel.objects.get(key="lotus").current.root,
        )
        wheel.current = previous
        wheel.save(update_fields=["current"])
        Head.objects.update(default_wheel=wheel)
        warning = StringIO()
        call_command("seed_wheel", stderr=warning)
        self.assertIn(KEY, warning.getvalue())
        response = self.client.get("/api/v2/wheels/current/").json()
        self.assertEqual(response["edition"]["key"], "shino")
        self.assertNotIn(KEY, [option["key"] for option in response["alternatives"]])
        wheel.refresh_from_db()
        self.assertEqual(wheel.current_id, previous.pk)
        self.assertEqual(wheel.current.edition, previous.edition)

    def test_new_publication_can_replace_the_only_excluded_default(self):
        choose_default(Wheel.objects.get(key="room").pk)
        hidden = [
            self.source.pk,
            Wheel.objects.get(key="lotus").pk,
            Wheel.objects.get(key="shino").pk,
            Wheel.objects.get(key="citrus").pk,
        ]
        for choice in hidden:
            set_availability(choice, False)
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            call_command("seed_wheel")
            current = self.client.get("/api/v2/wheels/current/").json()
        self.assertEqual(current["edition"]["key"], KEY)
        self.assertEqual(len(current["alternatives"]), 1)
        self.assertEqual(Head.objects.get().hidden_choices, hidden)

    def test_preserve_local_membership_and_alias(self):
        link = FamilyAroma.objects.filter(
            family__node__seed="flowing-group-0-0"
        ).first()
        link.labels = {"en": "Local leaves"}
        link.save()
        warning = StringIO()
        call_command("seed_wheel", stderr=warning)
        self.assertIn("Review local Glazed Cup", warning.getvalue())
        link.refresh_from_db()
        self.assertEqual(link.labels, {"en": "Local leaves"})
        self.assertFalse(Wheel.objects.filter(key=KEY).exists())

    def test_failed_publication_removes_all_new_rows_and_retry_succeeds(self):
        count = WheelFamily.objects.count()
        with (
            patch(
                "tea.features.wheels.seeding.mountains.publish_wheel",
                side_effect=RuntimeError,
            ),
            self.assertRaises(RuntimeError),
        ):
            add_cloudy_mountains()
        self.assertEqual(WheelFamily.objects.count(), count)
        self.assertFalse(Wheel.objects.filter(key=KEY).exists())
        self.assertFalse(WheelVersion.objects.filter(revision=4).exists())
        self.assertIsNone(add_cloudy_mountains())
        self.assertEqual(WheelFamily.objects.count(), count + 60)
        self.assertEqual(WheelVersion.objects.filter(revision=4).count(), 1)

    def test_independent_publication_and_disable_without_losing_pins(self):
        call_command("seed_wheel")
        wheel = Wheel.objects.get(key=KEY)
        original = wheel.current
        pinned = f"/api/v2/wheels/{original.pk}/"
        before = self.client.get(pinned).json()
        current = "/api/v2/wheels/current/"
        choose_default(wheel.pk)
        self.assertEqual(self.client.get(current).json()["id"], original.pk)
        self.assertRaises(ValidationError, set_availability, wheel.pk, False)
        choose_default(self.source.pk)
        set_availability(wheel.pk, False)
        self.assertRaises(ValidationError, choose_default, wheel.pk)
        CatalogNode.objects.filter(seed="flowing-group-0-0").update(en="Local")
        changed = publish_wheel(wheel.pk)
        call_command("seed_wheel")
        self.source.refresh_from_db()
        self.assertEqual(self.source.current.root, original.root)
        self.assertNotEqual(changed.root, original.root)
        self.assertEqual(self.client.get(pinned).json(), before)
        options = self.client.get(current).json()["alternatives"]
        self.assertNotIn(KEY, [option["key"] for option in options])
        set_availability(wheel.pk, True)
        options = self.client.get(current).json()["alternatives"]
        self.assertIn(EDITION | {"id": changed.pk}, options)


class ConcurrentMountainTests(TransactionTestCase):
    def test_parallel_install_adds_only_one_publication(self):
        stock()
        ready = Barrier(2, timeout=10)

        def run():
            try:
                ready.wait()
                call_command("seed_wheel")
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            jobs = [pool.submit(run) for _ in range(2)]
            for job in jobs:
                job.result(timeout=15)
        self.assertEqual(Wheel.objects.filter(key=KEY).count(), 1)
        self.assertEqual(WheelVersion.objects.filter(revision=4).count(), 1)
        self.assertEqual(WheelFamily.objects.filter(wheel__key=KEY).count(), 60)
