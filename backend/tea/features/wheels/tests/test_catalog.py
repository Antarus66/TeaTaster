"""Exercise the administrator's editable source and pinned editions."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import DatabaseError, connections, transaction
from django.test import TestCase, TransactionTestCase

from ..models import (
    Aroma,
    CatalogNode,
    FamilyAroma,
    Head,
    Wheel,
    WheelFamily,
    WheelVersion,
)
from ..queries import export_review
from ..seeding import initialize_catalog, print_edition, seed
from ..services import choose_default, publish, publish_wheel
from ..snapshots import iter_leaf_eligibility, named_nodes

CURRENT = "/api/v2/wheels/current/"


def component(kind, name):
    node = CatalogNode(
        standalone=True, position=0, kind=kind, en=name, ua=name, cs=name
    )
    publish(node, Head.objects.get().current_id)
    return node


class EditionTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.minimal = Wheel.objects.get(key="minimal")
        cls.room = Wheel.objects.get(key="room")
        cls.lotus = Wheel.objects.get(key="lotus")

    def test_free_choices_pinned_ids_and_complete_compositions(self):
        with self.assertNumQueries(3):
            current = self.client.get(CURRENT).json()
        self.assertEqual(current["id"], self.minimal.current_id)
        self.assertEqual(current["edition"], self.minimal.edition)
        self.assertEqual(
            current["alternatives"],
            [
                wheel.edition | {"id": wheel.current_id}
                for wheel in (self.minimal, self.room, self.lotus)
            ],
        )
        for choice in current["alternatives"]:
            data = self.client.get(f"/api/v2/wheels/{choice['id']}/").json()
            self.assertEqual(data["edition"] | {"id": data["id"]}, choice)
            self.assertNotIn("alternatives", data)
        self.assertEqual(self.lotus.current.root, self.room.current.root)
        outer = dict(iter_leaf_eligibility(self.room.current.root))
        minimal = dict(iter_leaf_eligibility(current["root"]))
        self.assertEqual((len(outer), sum(outer.values())), (142, 120))
        self.assertEqual(len(current["root"]["children"]), 16)
        self.assertEqual((len(minimal), sum(minimal.values())), (144, 144))
        self.assertEqual(len(set(minimal).intersection(outer)), 49)
        lime, fruit = [
            str(Aroma.objects.get(node__seed=k).pk) for k in ("lime", "lime-fruit")
        ]
        self.assertNotEqual(lime, fruit)
        self.assertIn(fruit, minimal)
        self.assertNotIn(lime, minimal)
        self.assertTrue({lime, fruit} <= outer.keys())

    def test_admin_permissions_default_selection_and_reseed(self):
        path = "/admin/tea/wheel/"
        action = {"action": "set_default", "_selected_action": self.lotus.pk}
        staff = User.objects.create_user("staff", is_staff=True)
        self.client.force_login(staff)
        denied = self.client.post(path, action)
        self.assertEqual(denied.status_code, 302)
        self.assertIn("/admin/login/", denied.url)
        self.assertEqual(Head.objects.get().default_wheel, self.minimal)
        self.client.force_login(User.objects.create_superuser("admin"))
        self.assertEqual(self.client.post(path, action).status_code, 302)
        call_command("seed_wheel")
        self.assertEqual(Head.objects.get().default_wheel, self.lotus)
        self.assertEqual(self.client.get(CURRENT).json()["id"], self.lotus.current_id)
        self.assertEqual(WheelVersion.objects.count(), 4)
        Head.objects.update(current=None)
        self.assertEqual(self.client.get(CURRENT).status_code, 404)

    def test_reject_invalid_defaults_and_never_serve_premium_options(self):
        hidden = Wheel.objects.create(
            key="locked", name="Preview", style="brush", premium=True
        )
        empty = Wheel.objects.create(key="empty", name="Unpublished", style="lotus")
        WheelFamily.objects.create(
            wheel=hidden, family=self.minimal.families.first(), position=0
        )
        publish_wheel(hidden.pk)
        for key in [empty.pk, hidden.pk, 99999, None]:
            with self.assertRaises(ValidationError):
                choose_default(key)
            self.assertEqual(Head.objects.get().default_wheel, self.minimal)
        self.assertEqual(len(self.client.get(CURRENT).json()["alternatives"]), 3)
        self.minimal.premium = True
        self.assertRaises(ValidationError, self.minimal.full_clean)

    def test_add_and_reuse_family_without_changing_original_publications(self):
        family = component("category", "Fruit").family
        custom = component("leaf", "Rind").aroma
        lemon = Aroma.objects.get(node__seed="lemon")
        FamilyAroma.objects.create(family=family, aroma=custom, position=1)
        FamilyAroma.objects.create(family=family, aroma=lemon, position=0)
        wheel = Wheel.objects.create(key="fruit", name="Fruit", style="lotus")
        WheelFamily.objects.create(wheel=wheel, family=family, position=0)
        initial = publish_wheel(wheel.pk)
        choose_default(wheel.pk)
        self.assertEqual(
            list(iter_leaf_eligibility(initial.root)),
            [(str(lemon.pk), True), (str(custom.pk), True)],
        )
        Wheel.objects.filter(pk=wheel.pk).update(
            name="Renamed", style="minimalist", artwork_version=2
        )
        self.assertEqual(self.client.get(CURRENT).json()["edition"], initial.edition)
        custom.node.retired = True
        publish(custom.node, Head.objects.get().current_id)
        later = publish_wheel(wheel.pk)
        self.assertEqual(later.revision, initial.revision)
        self.assertEqual(later.edition["artwork_version"], 2)
        self.assertEqual(self.client.get(CURRENT).json()["id"], later.pk)
        pinned = self.client.get(f"/api/v2/wheels/{initial.pk}/").json()
        self.assertEqual(pinned["root"], initial.root)
        self.assertEqual(pinned["edition"], initial.edition)
        self.assertEqual(self.room.current, Head.objects.get().current)
        self.assertEqual(export_review()["head"], self.room.current_id)
        with self.assertRaises(DatabaseError), transaction.atomic():
            WheelVersion.objects.filter(pk=initial.pk).update(edition=later.edition)

    def test_invalid_publication_rolls_back(self):
        initial = self.minimal.current
        count = WheelVersion.objects.count()
        with (
            patch.object(Wheel, "save", side_effect=RuntimeError),
            self.assertRaises(RuntimeError),
        ):
            publish_wheel(self.minimal.pk)
        first = self.minimal.wheelfamily_set.first()
        first.parent = first.family
        first.save()
        self.assertRaises(ValidationError, publish_wheel, self.minimal.pk)
        self.assertEqual(WheelVersion.objects.count(), count)
        self.minimal.refresh_from_db()
        self.assertEqual(self.minimal.current, initial)


class UpgradeTests(TestCase):
    def test_custom_legacy_tree_and_rollback(self):
        seed()
        baseline = print_edition()
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en = "Lemon zest"
        published = publish(lemon, baseline.pk)
        with (
            patch(
                "tea.features.wheels.seeding.build_composition",
                side_effect=RuntimeError,
            ),
            self.assertRaises(RuntimeError),
        ):
            initialize_catalog()
        self.assertFalse(Wheel.objects.exists())
        self.assertEqual(WheelVersion.objects.count(), 3)
        call_command("seed_wheel")
        call_command("seed_wheel")
        room = Wheel.objects.get(key="room")
        self.assertEqual(room.current_id, published.pk)
        self.assertEqual(Wheel.objects.get(key="lotus").current.root, published.root)
        self.assertEqual(CatalogNode.objects.get(seed="lemon").pk, lemon.pk)
        labels = {n["id"]: n["en"] for n in named_nodes(published.root)}
        self.assertEqual(labels[str(lemon.pk)], "Lemon zest")
        self.assertEqual(Head.objects.get().default_wheel.key, "minimal")


class ConcurrentDefaultTests(TransactionTestCase):
    def test_competing_free_choices_replace_one_pointer(self):
        call_command("seed_wheel")
        ready = Barrier(2, timeout=10)
        keys = list(Wheel.objects.exclude(key="minimal").values_list("pk", flat=True))

        def select(pk):
            try:
                ready.wait()
                choose_default(pk)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            list(pool.map(select, keys))
        self.assertIn(Head.objects.get().default_wheel_id, keys)
