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
    Placement,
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
        cls.shino = Wheel.objects.get(key="shino")
        cls.mountains = Wheel.objects.get(key="cloudy-mountains")
        cls.citrus = Wheel.objects.get(key="citrus")

    def test_published_choices_pinned_ids_and_complete_compositions(self):
        with self.assertNumQueries(3):
            current = self.client.get(CURRENT).json()
        self.assertEqual(current["id"], self.shino.current_id)
        self.assertEqual(current["edition"], self.shino.edition)
        self.assertEqual(
            current["alternatives"],
            [
                wheel.edition | {"id": wheel.current_id}
                for wheel in (
                    self.shino,
                    self.minimal,
                    self.room,
                    self.lotus,
                    self.mountains,
                    self.citrus,
                    Wheel.objects.get(key="ink-currents"),
                    Wheel.objects.get(key="ripple-pools"),
                    Wheel.objects.get(key="mountain-fan"),
                )
            ],
        )
        for choice in current["alternatives"]:
            data = self.client.get(f"/api/v2/wheels/{choice['id']}/").json()
            self.assertEqual(data["edition"] | {"id": data["id"]}, choice)
            self.assertNotIn("alternatives", data)
        self.assertEqual(self.lotus.current.root, self.minimal.current.root)
        self.assertEqual(
            WheelVersion.objects.get(edition__key="lotus", revision=2).root,
            self.room.current.root,
        )
        outer = dict(iter_leaf_eligibility(self.room.current.root))
        minimal = dict(iter_leaf_eligibility(current["root"]))
        self.assertEqual((len(outer), sum(outer.values())), (142, 120))
        self.assertEqual(len(current["root"]["children"]), 16)
        original = WheelVersion.objects.get(edition__key="minimal", revision=1)
        pinned = self.client.get(f"/api/v2/wheels/{original.pk}/").json()
        earlier = dict(iter_leaf_eligibility(pinned["root"]))
        self.assertEqual((len(earlier), sum(earlier.values())), (144, 144))
        self.assertEqual(len(set(earlier).intersection(outer)), 49)
        self.assertEqual((len(minimal), sum(minimal.values())), (136, 136))
        self.assertEqual(len(set(minimal).intersection(outer)), 48)
        self.assertTrue(minimal.keys() < earlier.keys())
        lime, fruit = [
            str(Aroma.objects.get(seed=k).pk) for k in ("lime", "lime-fruit")
        ]
        self.assertNotEqual(lime, fruit)
        self.assertIn(fruit, earlier)
        self.assertNotIn(lime, earlier)
        self.assertTrue({lime, fruit}.isdisjoint(minimal))
        self.assertTrue({lime, fruit} <= outer.keys())

    def test_premium_editions_require_both_a_grant_and_release(self):
        from tea.tests.fixtures import accepted_member, payload

        user = accepted_member("premium")
        self.client.force_login(user)
        identity = user.identity
        premium = Wheel.objects.filter(premium=True).select_related("current")
        self.assertEqual(premium.count(), 5)
        for wheel in premium:
            self.assertTrue(wheel.premium and wheel.current.premium_option)
            body = payload() | {"wheel": wheel.current_id}
            for granted, released, status in (
                (False, True, 400),
                (True, False, 400),
                (True, True, 201),
                (False, False, 200),
            ):
                identity.premium_styles = granted
                identity.save(update_fields=["premium_styles"])
                with patch(
                    "tea.features.tastings.validators.is_enabled", return_value=released
                ):
                    response = self.client.post(
                        "/api/v2/tastings/", body, content_type="application/json"
                    )
                self.assertEqual(response.status_code, status, response.content)

    def test_shino_has_its_own_tree_and_reuses_all_aromas(self):
        tree = self.shino.current.root
        self.assertEqual(self.shino.edition["style"], "shino")
        self.assertEqual(len(tree["children"]), 16)
        groups = [g for f in tree["children"] for g in f["children"]]
        self.assertEqual(len(groups), 44)
        leaves = dict(iter_leaf_eligibility(tree))
        self.assertEqual((len(leaves), sum(leaves.values())), (136, 136))
        self.assertEqual(len(list(iter_leaf_eligibility(tree["children"][3]))), 12)
        self.assertEqual(
            set(leaves), set(dict(iter_leaf_eligibility(self.minimal.current.root)))
        )
        choose_default(self.room.pk)
        old_id = self.shino.current_id
        call_command("seed_wheel")
        self.shino.refresh_from_db()
        self.assertEqual(self.shino.current_id, old_id)
        self.assertEqual(Head.objects.get().default_wheel, self.room)
        self.assertEqual(publish_wheel(self.shino.pk).root, tree)

    def test_admin_permissions_default_selection_and_reseed(self):
        path = "/admin/tea/wheel/"
        action = {"action": "set_default", "_selected_action": self.room.pk}
        staff = User.objects.create_user("staff", is_staff=True)
        self.client.force_login(staff)
        denied = self.client.post(path, action)
        self.assertEqual(denied.status_code, 302)
        self.assertIn("/admin/login/", denied.url)
        self.assertEqual(Head.objects.get().default_wheel, self.shino)
        self.client.force_login(User.objects.create_superuser("admin"))
        self.assertEqual(self.client.post(path, action).status_code, 302)
        call_command("seed_wheel")
        self.assertEqual(Head.objects.get().default_wheel, self.room)
        self.assertEqual(self.client.get(CURRENT).json()["id"], self.room.current_id)
        self.assertEqual(WheelVersion.objects.count(), 13)
        Head.objects.update(current=None)
        self.assertEqual(self.client.get(CURRENT).status_code, 404)

    def test_reject_premium_and_invalid_defaults(self):
        hidden = Wheel.objects.get(key="ink-currents")
        empty = Wheel.objects.create(key="empty", name="Unpublished", style="lotus")
        for key in [self.minimal.pk, self.lotus.pk, empty.pk, hidden.pk, 99999, None]:
            with self.assertRaises(ValidationError):
                choose_default(key)
            self.assertEqual(Head.objects.get().default_wheel, self.shino)
        self.assertEqual(len(self.client.get(CURRENT).json()["alternatives"]), 9)
        self.shino.premium = True
        self.assertRaises(ValidationError, self.shino.full_clean)

    def test_add_and_reuse_family_without_changing_original_publications(self):
        family = component("category", "Fruit").family
        custom = component("leaf", "Rind").aroma
        lemon = Aroma.objects.get(seed="lemon")
        draft = Placement.objects.create(family=family)
        FamilyAroma.objects.create(placement=draft, descriptor=custom, position=1)
        original = FamilyAroma.objects.get(
            placement__composition_id="TeaWheel", descriptor=lemon
        )
        parent = original.placement.parent
        original.delete()
        FamilyAroma.objects.create(placement=draft, descriptor=lemon, position=0)
        Placement.objects.create(
            composition_id="TeaWheel",
            family=family,
            parent=parent,
            position=99,
        )
        wheel = self.citrus
        initial = publish_wheel(wheel.pk)
        choose_default(wheel.pk)
        self.assertIn((str(custom.pk), True), list(iter_leaf_eligibility(initial.root)))
        self.assertIn((str(lemon.pk), True), list(iter_leaf_eligibility(initial.root)))
        self.assertEqual(self.client.get(CURRENT).json()["edition"], initial.edition)
        FamilyAroma.objects.filter(descriptor=custom).delete()
        later = publish_wheel(wheel.pk)
        self.assertEqual(later.revision, initial.revision)
        self.assertEqual(later.edition["artwork_version"], 1)
        self.assertEqual(later.edition["style"], "citrus")
        self.assertEqual(len(list(iter_leaf_eligibility(later.root))), 136)
        self.assertEqual(self.client.get(CURRENT).json()["id"], later.pk)
        pinned = self.client.get(f"/api/v2/wheels/{initial.pk}/").json()
        self.assertEqual(pinned["root"], initial.root)
        self.assertEqual(pinned["edition"], initial.edition)
        self.assertEqual(self.room.current, Head.objects.get().current)
        self.assertEqual(export_review()["head"], self.room.current_id)
        with self.assertRaises(DatabaseError), transaction.atomic():
            WheelVersion.objects.filter(pk=initial.pk).update(edition=later.edition)

    def test_reference_parent_cannot_enter_grouped_wheel(self):
        source = Placement.objects.get(
            composition_id="TeaWheel", family__seed="flowing-group-0-0"
        )
        original_parent = source.parent
        source.parent = Placement.objects.get(
            composition_id="TeaRoom", family__seed="fruits"
        )
        with self.assertRaisesMessage(ValidationError, "from this composition"):
            source.full_clean()
        # A malformed direct write must also fail at publication.
        source.save(update_fields=["parent"])
        before = list(Wheel.objects.order_by("pk").values_list("current_id", flat=True))
        with self.assertRaisesMessage(ValidationError, "complete hierarchy"):
            publish_wheel(self.citrus.pk)
        self.assertEqual(
            list(Wheel.objects.order_by("pk").values_list("current_id", flat=True)),
            before,
        )

        source.parent = original_parent
        source.save()

    def test_reassigning_an_aroma_drops_the_old_aliases(self):
        old = FamilyAroma.objects.get(
            placement__composition=self.minimal.composition,
            descriptor__seed="mown-grass",
        )
        self.assertIn("en", old.labels)
        original = self.minimal.current
        new = component("leaf", "Rind").aroma
        self.client.force_login(User.objects.create_superuser("admin"))
        url = f"/admin/tea/family/{old.family_id}/change/"
        data = {
            "revision": self.client.get(url)
            .context["adminform"]
            .form.initial["revision"],
            "familyaroma_set-INITIAL_FORMS": 1,
            "familyaroma_set-TOTAL_FORMS": 1,
            "familyaroma_set-0-id": old.pk,
            "familyaroma_set-0-aroma": new.pk,
            "familyaroma_set-0-position": old.position,
        }
        self.assertEqual(self.client.post(url, data).status_code, 302)
        old.refresh_from_db()
        self.assertEqual(old.aroma_id, new.pk)
        self.assertEqual(old.labels, {})
        stale = self.client.post(url, data)
        self.assertIn("revision", stale.context["adminform"].form.errors)
        later = publish_wheel(self.minimal.pk)
        note = next(n for n in named_nodes(later.root) if n["id"] == str(new.pk))
        self.assertEqual([note[k] for k in ("en", "ua", "cs")], ["Rind"] * 3)
        original.refresh_from_db()
        self.assertNotIn(str(new.pk), dict(iter_leaf_eligibility(original.root)))

    def test_reference_prunes_empty_branches_and_preserves_the_editor(self):
        parent = CatalogNode(
            kind="category", position=0, en="Fruit", ua="Fruit", cs="Fruit"
        )
        empty = publish(parent, self.room.current_id)
        self.assertNotIn(str(parent.pk), {n["id"] for n in named_nodes(empty.root)})
        leaf = CatalogNode(
            kind="leaf", parent=parent, position=0, en="Zest", ua="Zest", cs="Zest"
        )
        filled = publish(leaf, empty.pk)
        self.assertIn(str(leaf.pk), dict(iter_leaf_eligibility(filled.root)))
        leaf.retired = True
        pruned = publish(leaf, filled.pk)
        self.assertEqual(export_review()["head"], pruned.pk)
        self.lotus.refresh_from_db()
        self.assertEqual(self.lotus.current.root, self.minimal.current.root)
        self.assertNotEqual(self.lotus.current.root, pruned.root)
        self.assertNotIn(str(parent.pk), {n["id"] for n in named_nodes(pruned.root)})
        self.assertFalse(WheelFamily.objects.filter(family_id=parent.pk).exists())
        self.assertTrue(CatalogNode.objects.filter(pk=parent.pk).exists())
        leaf.retired = False
        restored = publish(leaf, pruned.pk)
        self.assertEqual(filled.root, restored.root)

    def test_unknown_artwork_cannot_publish_or_replace_the_default(self):
        choose_default(self.room.pk)
        Wheel.objects.filter(pk=self.minimal.pk).update(artwork_version=99)
        original = self.minimal.current
        count = WheelVersion.objects.count()
        with self.assertRaisesRegex(ValidationError, "Unsupported artwork"):
            publish_wheel(self.minimal.pk)
        self.assertEqual(WheelVersion.objects.count(), count)
        self.minimal.refresh_from_db()
        self.assertEqual(self.minimal.current, original)
        self.assertRaises(ValidationError, choose_default, self.minimal.pk)

        # A historical publication can outlive a supported renderer.
        historical = WheelVersion.objects.create(
            root=original.root, edition=self.minimal.edition
        )
        Wheel.objects.filter(pk=self.minimal.pk).update(
            current=historical, artwork_version=1
        )
        self.assertRaises(ValidationError, choose_default, self.minimal.pk)
        current = self.client.get(CURRENT).json()
        self.assertEqual(current["id"], self.room.current_id)
        self.assertEqual(
            [option["key"] for option in current["alternatives"]],
            [
                "shino",
                "room",
                "lotus",
                "cloudy-mountains",
                "citrus",
                "ink-currents",
                "ripple-pools",
                "mountain-fan",
            ],
        )
        pinned = self.client.get(f"/api/v2/wheels/{historical.pk}/").json()
        self.assertEqual(pinned["edition"], historical.edition)

    def test_invalid_publication_rolls_back(self):
        initial = self.minimal.current
        count = WheelVersion.objects.count()
        CatalogNode.objects.filter(seed="flowing-group-0-0").update(en="Changed")
        with (
            patch.object(Wheel, "save", side_effect=RuntimeError),
            self.assertRaises(RuntimeError),
        ):
            publish_wheel(self.minimal.pk)
        first = Placement.objects.filter(composition=self.minimal.composition).first()
        saved_parent = first.parent
        first.parent = first
        first.save()
        self.assertRaises(ValidationError, publish_wheel, self.minimal.pk)
        first.parent = saved_parent
        first.save()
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
        self.assertEqual(room.current.root, published.root)
        self.assertEqual(WheelVersion.objects.get(pk=published.pk).root, published.root)
        self.assertEqual(
            Wheel.objects.get(key="lotus").current.root,
            Wheel.objects.get(key="minimal").current.root,
        )
        self.assertEqual(CatalogNode.objects.get(seed="lemon").pk, lemon.pk)
        labels = {n["id"]: n["en"] for n in named_nodes(published.root)}
        self.assertEqual(labels[str(lemon.pk)], "Lemon zest")
        self.assertEqual(Head.objects.get().default_wheel.key, "shino")


class ConcurrentDefaultTests(TransactionTestCase):
    def test_competing_free_choices_replace_one_pointer(self):
        call_command("seed_wheel")
        keys = list(Wheel.objects.filter(premium=False).values_list("pk", flat=True))
        ready = Barrier(len(keys), timeout=10)

        def select(pk):
            try:
                ready.wait()
                choose_default(pk)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(len(keys)) as pool:
            list(pool.map(select, keys))
        self.assertIn(Head.objects.get().default_wheel_id, keys)
