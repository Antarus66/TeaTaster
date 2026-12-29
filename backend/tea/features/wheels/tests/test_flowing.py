"""Exercise upgrades, competing editors and retained publications."""

from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from threading import Barrier, Event
from unittest.mock import patch

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connections, transaction
from django.test import TestCase, TransactionTestCase

from ..models import CatalogNode, FamilyAroma, Head, Wheel, WheelFamily, WheelVersion
from ..queries import read_seed
from ..seeding import initialize_catalog, print_edition, seed
from ..seeding.flowing import SKIPPED, update_minimalist
from ..services import choose_default, publish_wheel, set_availability
from ..snapshots import iter_leaf_eligibility
from .legacy import seed_legacy


def bootstrap():
    seed()
    print_edition()
    initialize_catalog()
    return Wheel.objects.get(key="minimal")


class FlowingTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.wheel = bootstrap()
        cls.first = cls.wheel.current
        cls.family = cls.wheel.families.get(seed="minimal-family-0")

    def test_publication_preserves_default_hidden_state_and_shared_memberships(self):
        other = Wheel.objects.create(key="garden", name="Garden", style="lotus")
        WheelFamily.objects.create(wheel=other, family=self.family, position=0)
        fixed = publish_wheel(other.pk)
        choose_default(other.pk)
        set_availability(self.wheel.pk, False)
        links = list(
            FamilyAroma.objects.filter(placement__family=self.family).order_by("pk")
        )
        seed_legacy()
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current.revision, 3)
        self.assertEqual(Head.objects.get().default_wheel, other)
        self.assertEqual(
            Head.objects.get().hidden_choices,
            [self.wheel.pk],
        )
        self.assertEqual(
            list(
                FamilyAroma.objects.filter(placement__family=self.family).order_by("pk")
            ),
            links,
        )
        self.assertEqual(publish_wheel(other.pk).root, fixed.root)
        prior = WheelVersion.objects.get(pk=self.first.pk)
        self.assertEqual(prior.root, self.first.root)
        self.assertEqual(
            self.wheel.current.edition,
            self.first.edition | {"artwork_version": 2},
        )
        self.assertEqual(self.wheel.families.count(), 60)

    def test_unpublished_local_alias_is_preserved(self):
        link = FamilyAroma.objects.get(
            placement__family=self.family, descriptor__seed="mown-grass"
        )
        link.labels = {"en": "Fresh cuttings"}
        link.save()
        warning = StringIO()
        seed_legacy(stderr=warning)
        self.assertIn(SKIPPED, warning.getvalue())
        link.refresh_from_db()
        self.assertEqual(link.labels, {"en": "Fresh cuttings"})
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current_id, self.first.pk)

    def test_stock_check_detects_changes_before_and_after_publication(self):
        position = self.wheel.wheelfamily_set.get(family=self.family)
        position.position = 16
        position.save()
        self.assertEqual(update_minimalist(), SKIPPED)
        custom = publish_wheel(self.wheel.pk)
        self.assertEqual(update_minimalist(), SKIPPED)
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current_id, custom.pk)
        self.assertFalse(
            CatalogNode.objects.filter(seed__startswith="flowing-").exists()
        )

    def test_incomplete_stock_data_cannot_be_published(self):
        def omit_note(name):
            result = read_seed(name)
            if name == "flowing-hues":
                result[0]["groups"][0]["aromas"].pop()
            return result

        with (
            patch("tea.features.wheels.seeding.flowing.read_seed", omit_note),
            self.assertRaisesRegex(ValidationError, "Incomplete"),
        ):
            update_minimalist()
        self.assertEqual(WheelVersion.objects.count(), 4)
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current, self.first)

    def test_failed_publication_rolls_back_category_and_link_writes(self):
        previous = list(self.wheel.wheelfamily_set.all())
        with (
            patch(
                "tea.features.wheels.seeding.flowing.publish_wheel",
                side_effect=RuntimeError,
            ),
            self.assertRaises(RuntimeError),
        ):
            call_command("seed_wheel")
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current_id, self.first.pk)
        self.assertEqual(self.wheel.artwork_version, 1)
        self.assertEqual(list(self.wheel.wheelfamily_set.all()), previous)
        self.assertFalse(
            CatalogNode.objects.filter(seed__startswith="flowing-").exists()
        )
        self.assertIsNone(update_minimalist())

    def test_restore_keeps_both_versions_and_repeat_seed_respects_rollback(self):
        call_command("seed_wheel")
        self.wheel.refresh_from_db()
        successor = self.wheel.current
        with self.assertRaises(CommandError):
            call_command("seed_wheel", "--restore-minimalist-v1")
        call_command("seed_wheel")
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current, successor)
        self.assertEqual(self.wheel.artwork_version, 2)
        self.assertEqual(self.wheel.composition.families.count(), 60)
        self.assertEqual(WheelVersion.objects.get(pk=successor.pk).root, successor.root)
        self.assertEqual(publish_wheel(self.wheel.pk).root, successor.root)
        self.assertEqual(
            WheelVersion.objects.get(pk=self.first.pk).root, self.first.root
        )

    def test_republish_keeps_artwork_and_protects_edits_from_rollback(self):
        call_command("seed_wheel")
        self.wheel.refresh_from_db()
        previous = self.wheel.current
        group = CatalogNode.objects.get(seed="flowing-group-0-0")
        group.en = "Early leaves"
        group.save()
        with self.assertRaises(CommandError):
            call_command("seed_wheel", "--restore-minimalist-v1")
        changed = publish_wheel(self.wheel.pk)
        self.assertEqual(changed.edition, previous.edition)
        self.assertEqual(changed.revision, 3)
        self.assertEqual(changed.root["children"][0]["children"][0]["en"], group.en)
        self.assertEqual(
            list(iter_leaf_eligibility(changed.root)),
            list(iter_leaf_eligibility(previous.root)),
        )
        call_command("seed_wheel")
        self.wheel.refresh_from_db()
        self.assertEqual(self.wheel.current, changed)
        with self.assertRaises(CommandError):
            call_command("seed_wheel", "--restore-minimalist-v1")

    def test_version_two_is_scoped_to_nested_minimalist(self):
        wheel = self.wheel
        wheel.artwork_version = 2
        for key, style in (("elsewhere", "minimalist"), ("minimal", "lotus")):
            wheel.key = key
            wheel.style = style
            self.assertRaises(ValidationError, wheel.full_clean)
        wheel.refresh_from_db()
        wheel.artwork_version = 2
        wheel.premium = True
        with self.assertRaisesRegex(ValidationError, "different free default"):
            wheel.full_clean()
        Wheel.objects.filter(pk=wheel.pk).update(artwork_version=2)
        with self.assertRaisesRegex(ValidationError, "subgroups"):
            publish_wheel(wheel.pk)
        self.assertEqual(WheelVersion.objects.count(), 4)
        later = self.first.edition | {"artwork_version": 2}
        for edition, revision in (
            (self.first.edition, 3),
            (later, 1),
            (later, 2),
            (later | {"key": "other"}, 3),
            (later | {"style": "lotus"}, 3),
            (later | {"artwork_version": True}, 1),
        ):
            self.assertFalse(
                WheelVersion(edition=edition, revision=revision).selectable
            )
        self.assertFalse(
            WheelVersion(edition=later, revision=3, premium=True).selectable
        )


class CompetingPublicationTests(TransactionTestCase):
    def test_parallel_seeding_publishes_only_once(self):
        wheel = bootstrap()
        ready = Barrier(2, timeout=10)

        def run():
            try:
                ready.wait()
                return update_minimalist()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            jobs = [pool.submit(run) for _ in range(2)]
            self.assertEqual([job.result(timeout=15) for job in jobs], [None, None])
        wheel.refresh_from_db()
        self.assertEqual(wheel.current.revision, 3)
        self.assertEqual(WheelVersion.objects.filter(edition__key="minimal").count(), 2)

    def test_editor_with_the_head_lock_wins_without_lost_changes(self):
        wheel = bootstrap()
        started = Event()

        def run():
            try:
                started.set()
                return update_minimalist()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic():
                Head.objects.select_for_update().get(pk=1)
                job = pool.submit(run)
                self.assertTrue(started.wait(timeout=10))
                wheel.name = "My edits"
                wheel.save(update_fields=["name"])
            self.assertEqual(job.result(timeout=15), SKIPPED)
        wheel.refresh_from_db()
        self.assertEqual(wheel.name, "My edits")
        self.assertEqual(wheel.current.revision, 1)
