"""Exercise the Citrus publication and its installation boundaries."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db import connections
from django.test import TestCase, TransactionTestCase

from ..models import CatalogNode, Head, Wheel, WheelFamily, WheelVersion
from ..queries import read_migration_fixture
from ..seeding import initialize_catalog, print_edition, seed, seed_shino
from ..seeding.citrus import initialize_citrus
from ..seeding.consolidation import consolidate
from ..seeding.flowing import update_minimalist
from ..seeding.mountains import add_cloudy_mountains
from ..services import choose_default, publish_wheel, set_availability
from ..snapshots import iter_leaf_eligibility, named_nodes

ADMIN = "/admin/tea/wheel/availability/"
CURRENT = "/api/v2/wheels/current/"


def stock():
    seed()
    print_edition()
    initialize_catalog()
    update_minimalist()
    seed_shino()
    add_cloudy_mountains()


class CitrusTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        stock()

    def test_equal_vocabulary_separate_groups_and_shared_aromas(self):
        before = self.client.get(CURRENT).json()
        initialize_citrus()
        with self.assertNumQueries(3):
            after = self.client.get(CURRENT).json()
        wheel = Wheel.objects.get(key="citrus")
        self.assertEqual(Head.objects.get().hidden_choices, [])
        self.assertFalse(wheel.premium)
        self.assertFalse(wheel.current.premium)
        self.assertEqual(
            after["alternatives"].pop(), wheel.edition | {"id": wheel.current_id}
        )
        self.assertEqual(after, before)
        self.assertEqual(wheel.current.revision, 5)
        self.assertEqual(
            wheel.current.edition,
            dict(key="citrus", style="citrus", artwork_version=1, name="Citrus"),
        )
        with self.assertNumQueries(1):
            saved = self.client.get(f"/api/v2/wheels/{wheel.current_id}/").json()
        self.assertNotIn("alternatives", saved)
        self.assertEqual(saved["edition"], wheel.edition)
        self.assertEqual(len(saved["root"]["children"]), 16)
        expected = list(named_nodes(before["root"]))
        actual = list(named_nodes(saved["root"]))
        self.assertEqual(len(actual), 16 + 44 + 136)
        for previous, current in zip(expected, actual, strict=True):
            for field in ("en", "ua", "cs", "color", "kind"):
                self.assertEqual(previous[field], current[field])
            self.assertEqual(previous["id"] == current["id"], current["kind"] == "leaf")
        choices = dict(iter_leaf_eligibility(saved["root"]))
        self.assertEqual(len(choices), 136)
        self.assertTrue(all(choices.values()))
        fruit = saved["root"]["children"][3]
        self.assertEqual(len(list(iter_leaf_eligibility(fruit))), 12)

    def test_superuser_can_offer_and_reseed_preserves_staff_edits(self):
        initialize_citrus()
        wheel = Wheel.objects.get(key="citrus")
        set_availability(wheel.pk, False)
        initialize_citrus()
        with self.assertRaises(ValidationError):
            choose_default(wheel.pk)
        action = {"action": "enable", "choice": wheel.pk}
        self.client.force_login(User.objects.create_user("staff", is_staff=True))
        self.assertIn("/admin/login/", self.client.post(ADMIN, action).url)
        self.assertIn(wheel.pk, Head.objects.get().hidden_choices)
        self.client.force_login(User.objects.create_superuser("admin"))
        self.assertRedirects(self.client.post(ADMIN, action), ADMIN)
        choose_default(wheel.pk)
        group = CatalogNode.objects.get(seed="citrus-group-0-0")
        group.en = "New leaves"
        group.save()
        updated = publish_wheel(wheel.pk)
        self.assertEqual(updated.revision, 5)
        group.en = "Unfinished"
        group.save()
        count = WheelVersion.objects.count()
        with self.assertRaisesRegex(ValidationError, "unpublished"):
            consolidate()
        group.refresh_from_db()
        self.assertEqual(group.en, "Unfinished")
        self.assertEqual(WheelVersion.objects.count(), count)
        self.assertEqual(Head.objects.get().hidden_choices, [])
        self.assertEqual(self.client.get(CURRENT).json()["root"], updated.root)
        self.assertEqual(self.client.get(CURRENT).json()["id"], updated.pk)
        self.assertNotEqual(updated.root, wheel.current.root)

    def test_bad_pairings_or_invalid_depth_cannot_be_published(self):
        initialize_citrus()
        wheel = Wheel.objects.get(key="citrus")
        for change in (
            {"style": "lotus"},
            {"key": "other"},
            {"artwork_version": 2},
            {"premium": True},
        ):
            for field, value in change.items():
                setattr(wheel, field, value)
            self.assertRaises(ValidationError, wheel.full_clean)
            wheel.refresh_from_db()
        for revision in (1, 2, 3, 4):
            wrong = WheelVersion.objects.create(
                root=wheel.current.root, edition=wheel.edition, revision=revision
            )
            self.assertFalse(wrong.selectable)
            self.assertEqual(
                self.client.get(f"/api/v2/wheels/{wrong.pk}/").status_code, 404
            )
        rows = WheelFamily.objects.filter(wheel=wheel, family__seed="citrus-group-0-0")
        rows.update(parent=None, position=16)
        with self.assertRaisesRegex(ValidationError, "subgroups"):
            publish_wheel(wheel.pk)
        previous = wheel.current_id
        wheel.refresh_from_db()
        self.assertEqual(wheel.current_id, previous)

    def test_incomplete_seed_or_lost_aroma_cancels_publication(self):
        fixture = read_migration_fixture("citrus")
        del fixture[0]["groups"][0]["aromas"][0]["cs"]
        with patch(
            "tea.features.wheels.seeding.citrus.read_migration_fixture",
            return_value=fixture,
        ):
            with self.assertRaisesRegex(ValidationError, "vocabulary"):
                initialize_citrus()
        CatalogNode.objects.filter(seed="lemon").update(seed=None)
        with self.assertRaisesRegex(ValidationError, "identities"):
            initialize_citrus()
        self.assertFalse(Wheel.objects.filter(key="citrus").exists())
        self.assertFalse(
            CatalogNode.objects.filter(seed__startswith="citrus-").exists()
        )

    def test_reserved_identifiers_do_not_overwrite_existing_work(self):
        wheel = Wheel.objects.create(key="citrus", style="classic", name="My wheel")
        with self.assertRaisesRegex(ValidationError, "wheel key"):
            initialize_citrus()
        wheel.delete()
        CatalogNode.objects.filter(seed="sample-3-17").update(seed="citrus-family-0")
        with self.assertRaisesRegex(ValidationError, "family keys"):
            initialize_citrus()
        self.assertFalse(Wheel.objects.filter(key="citrus").exists())

    def test_publication_failure_rolls_back_and_preserves_visibility(self):
        default = Head.objects.get().default_wheel
        choose_default(Wheel.objects.get(key="lotus").pk)
        set_availability(default.pk, False)
        count = WheelVersion.objects.count()
        with (
            patch(
                "tea.features.wheels.seeding.citrus.publish_wheel",
                side_effect=RuntimeError,
            ),
            self.assertRaises(RuntimeError),
        ):
            initialize_citrus()
        self.assertEqual(WheelVersion.objects.count(), count)
        self.assertFalse(
            CatalogNode.objects.filter(seed__startswith="citrus-").exists()
        )
        self.assertFalse(Wheel.objects.filter(key="citrus").exists())
        self.assertEqual(Head.objects.get().hidden_choices, [default.pk])
        initialize_citrus()
        self.assertEqual(Head.objects.get().default_wheel.key, "lotus")
        self.assertEqual(
            Head.objects.get().hidden_choices,
            [default.pk],
        )


class ConcurrentCitrusTests(TransactionTestCase):
    def test_racing_initializers_publish_once(self):
        stock()
        ready = Barrier(2, timeout=15)

        def prepare():
            try:
                ready.wait()
                initialize_citrus()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            jobs = [pool.submit(prepare) for _ in range(2)]
            for job in jobs:
                job.result(timeout=30)
        wheel = Wheel.objects.get(key="citrus")
        self.assertEqual(WheelVersion.objects.get(revision=5), wheel.current)
        self.assertEqual(Head.objects.get().hidden_choices, [])
