"""Named assignments, lost confirmations and concurrent writes."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase

from ..models import (
    CatalogNode,
    Composition,
    CompositionVersion,
    Head,
    Wheel,
    WheelName,
    WheelOperation,
    WheelVersion,
)
from ..queries import catalog_version
from ..services import choose_default, publish, reorder_choices, set_availability
from ..services.named import AssignmentError, assign_wheel
from .test_availability import ADMIN, CURRENT


def assignment(name, design="brush", collection="TeaWheel", wheel=None):
    data = dict(
        operation=uuid4(),
        name=name,
        design=design,
        collection=collection,
        catalog=catalog_version(),
        composition_version=Composition.objects.get(pk=collection).current_id,
    )
    if wheel:
        data.update(choice=wheel.pk, publication=wheel.current_id)
    return data


class NamedWheelsTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.admin = User.objects.create_superuser("admin")

    def setUp(self):
        self.client.force_login(self.admin)

    def test_unlimited_independent_wheels_and_repeat_setup(self):
        pair = assignment("New")
        ids = []
        for i in range(11):
            command = pair | {"operation": uuid4(), "name": f"New {i}"}
            result = assign_wheel(actor=self.admin.pk, **command)
            ids.append(result.issuer_id)
            self.assertEqual(result.shared_id, pair["composition_version"])
        self.assertEqual(Wheel.objects.count(), 20)
        self.assertEqual(Wheel.objects.filter(style="brush").count(), 12)
        self.assertEqual(CompositionVersion.objects.count(), 2)
        head = Head.objects.get()
        self.assertEqual(head.hidden_choices, ids)
        self.assertEqual(head.picker_order["premium"][-11:], list(map(str, ids)))
        for pk in ids[:2]:
            set_availability(pk, True)
        order = head.picker_order["premium"]
        reorder_choices("premium", order, order[::-1])
        wheel = Wheel.objects.get(pk=ids[1])
        original = wheel.current
        assign_wheel(
            actor=self.admin.pk, **assignment("Evening", "brush", "TeaRoom", wheel)
        )
        for _ in range(2):
            call_command("seed_wheel")
        wheel.refresh_from_db()
        self.assertEqual(wheel.name, "Evening")
        self.assertEqual(wheel.current.revision, 10)
        self.assertEqual(wheel.current.issuer_id, original.issuer_id)
        self.assertEqual(
            WheelVersion.objects.get(pk=original.pk).edition["name"], "New 1"
        )
        self.assertEqual(Wheel.objects.count(), 20)
        self.assertEqual(WheelName.objects.count(), 20)
        self.assertEqual(Head.objects.get().picker_order["premium"], order[::-1])
        with self.assertNumQueries(3):
            current = Client().get(CURRENT).json()
        self.assertEqual(len(current["alternatives"]), 11)
        self.assertEqual(current["premium_order"][0], wheel.key)

    def test_document_authority_names_and_receipts(self):
        data = {"action": "create", **assignment("  Cafe\u0301  ", "brush", "TeaRoom")}
        page = self.client.get(ADMIN)
        self.assertContains(page, 'href="/"')
        self.assertEqual(len(page.context["manager"]["designs"]), 9)
        self.assertEqual(len(page.context["manager"]["rows"]), 9)
        for key, value in (
            ("name", " "),
            ("name", "x" * 101),
            ("name", "SHINO"),
            ("name", "x\ny"),
            ("name", ["one", "two"]),
            ("design", "study"),
            ("design", "shino"),
            ("action", ["create", "edit"]),
            ("premium", False),
            ("key", "alias"),
            ("operation", "invalid"),
        ):
            with self.subTest(key=key):
                response = self.client.post(ADMIN, data | {key: value})
                self.assertEqual(response.status_code, 400)
                self.assertIn("error", response.context["manager"])
        self.assertEqual(WheelOperation.objects.count(), 0)
        client = Client(enforce_csrf_checks=True)
        client.force_login(self.admin)
        self.assertEqual(client.post(ADMIN, data).status_code, 403)
        self.assertEqual(Client().post(ADMIN, data).status_code, 302)
        created = self.client.post(ADMIN, data)
        self.assertEqual(created.status_code, 200)
        pk = created.context["manager"]["selected"]
        wheel = Wheel.objects.get(pk=pk)
        self.assertEqual(wheel.name, "Café")
        self.assertEqual(wheel.current.revision, 10)
        for name in ("CAFÉ", "Cafe\u0301"):
            duplicate = self.client.post(
                ADMIN, {"action": "create", **assignment(name)}
            )
            self.assertEqual(duplicate.status_code, 400)
            self.assertEqual(duplicate.context["manager"]["error"], "name")
        change = {
            "action": "edit",
            **assignment("</script>", "ripple", "TeaRoom", wheel),
        }
        saved = self.client.post(ADMIN, change)
        self.assertContains(saved, r"\u003C/script\u003E")
        self.assertEqual(saved.context["manager"]["selected"], pk)
        self.assertEqual(
            self.client.post(ADMIN, data).context["manager"]["selected"], pk
        )
        wheel.refresh_from_db()
        self.assertEqual(wheel.name, "</script>")
        self.assertEqual(wheel.current.revision, 11)
        for stale in (
            data | {"name": "new"},
            change | {"operation": uuid4()},
            data | {"operation": uuid4(), "catalog": "stale"},
            data | {"operation": uuid4(), "composition_version": 99999},
        ):
            self.assertEqual(self.client.post(ADMIN, stale).status_code, 409)
        self.client.force_login(User.objects.create_superuser("other"))
        self.assertEqual(self.client.post(ADMIN, data).status_code, 409)
        self.assertEqual(WheelOperation.objects.count(), 2)

    def test_edit_default_noop_and_atomic_rollback(self):
        wheel = Wheel.objects.get(key="shino")
        with self.assertRaisesMessage(AssignmentError, "default"):
            assign_wheel(actor=1, **assignment("new", wheel=wheel))
        noop = assignment(wheel.name, "shino", wheel=wheel)
        self.assertEqual(assign_wheel(actor=1, **noop).pk, wheel.current_id)
        choose_default(Wheel.objects.get(key="citrus").pk)
        change = assignment("new", wheel=wheel)
        with (
            patch.object(WheelOperation.objects, "create", side_effect=RuntimeError),
            self.assertRaises(RuntimeError),
        ):
            assign_wheel(actor=1, **change)
        wheel.refresh_from_db()
        self.assertEqual(wheel.name, "Shino")
        self.assertEqual(Head.objects.get().picker_order, {})
        assign_wheel(actor=1, **change)
        wheel.refresh_from_db()
        self.assertTrue(wheel.premium)
        self.assertEqual(Head.objects.get().picker_order["premium"][-1], str(wheel.pk))
        self.assertNotIn(str(wheel.pk), Head.objects.get().picker_order["free"])

    def test_reference_follows_consumers_after_room_reassignment(self):
        room = Wheel.objects.get(key="room")
        changed = assign_wheel(
            actor=1, **assignment("Cloud", "cloudy-mountains", wheel=room)
        )
        node = CatalogNode.objects.get(seed="lemon")
        node.en = "First reference"
        editor = publish(node, Head.objects.get().current_id)
        self.assertFalse(editor.selectable)
        self.assertEqual(
            self.client.get(f"/api/v2/wheels/{editor.pk}/").status_code, 404
        )
        for design, revision in (
            ("brush", 10),
            ("ripple", 11),
            ("folds", 12),
            ("lotus", 13),
        ):
            result = assign_wheel(actor=1, **assignment(design, design, "TeaRoom"))
            self.assertEqual(result.revision, revision)
        old = Composition.objects.get(pk="TeaRoom").current_id
        node.en = "Second reference"
        consumer = Wheel.objects.get(name="lotus")
        Wheel.objects.filter(pk=consumer.pk).update(artwork_version=999)
        with self.assertRaises(ValidationError):
            publish(node, editor.pk)
        self.assertEqual(Composition.objects.get(pk="TeaRoom").current_id, old)
        self.assertEqual(Wheel.objects.filter(current__shared_id=old).count(), 4)
        Wheel.objects.filter(pk=consumer.pk).update(artwork_version=1)
        published = publish(node, editor.pk)
        self.assertEqual(
            Wheel.objects.filter(current__shared_id=published.shared_id).count(), 4
        )
        self.assertEqual(Wheel.objects.get(pk=room.pk).current_id, changed.pk)
        self.assertEqual(len(Head.objects.get().hidden_choices), 4)

    def test_wrong_issuer_or_tree_denies_publication(self):
        ink = Wheel.objects.get(style="brush")
        room = Wheel.objects.get(key="room")
        publication = ink.current
        classic = {
            "key": "room",
            "style": "classic",
            "name": "Test",
            "artwork_version": 1,
        }
        for field in ({"premium": False}, {"composition": "TeaRoom"}):
            self.assertFalse(
                WheelVersion(edition=classic | field, revision=2).selectable
            )
        lotus = dict(key="lotus", style="lotus", name="Test", artwork_version=2)
        self.assertFalse(WheelVersion(edition=lotus, revision=6).selectable)
        for issuer, tree in ((room, ink.current.shared), (ink, room.current.shared)):
            forged = WheelVersion.objects.create(
                issuer=issuer,
                shared=tree,
                edition=publication.edition,
                premium=True,
                revision=publication.revision,
            )
            self.assertFalse(forged.premium_option)
            self.assertEqual(
                self.client.get(f"/api/v2/wheels/{forged.pk}/").status_code, 404
            )

    def test_cross_tier_edit_keeps_saved_receipt_and_private_name(self):
        from tea.features.sharing.models import ShareLink
        from tea.features.tastings.models import Tasting
        from tea.tests.fixtures import accepted_member, payload

        member = accepted_member("member")
        self.client.force_login(member)
        original = assign_wheel(
            actor=self.admin.pk, **assignment("Morning ink", "brush", "TeaRoom")
        )
        enabled = member.identity
        enabled.premium_styles = True
        enabled.save(update_fields=["premium_styles"])
        body = payload() | {"wheel": original.pk}
        url = "/api/v2/tastings/"
        with patch("tea.features.tastings.validators.is_enabled", return_value=True):
            result = self.client.post(url, body, content_type="application/json")
        self.assertEqual(result.status_code, 201)
        share = ShareLink.objects.create(tasting=Tasting.objects.get())
        changed = assign_wheel(
            actor=self.admin.pk, **assignment("Summer", "shino", wheel=original.issuer)
        )
        enabled.premium_styles = False
        enabled.save(update_fields=["premium_styles"])
        for update, status in (
            ({}, 200),
            ({"wheel": changed.pk}, 409),
            ({"draft_id": str(uuid4())}, 400),
        ):
            submitted = self.client.post(
                url, body | update, content_type="application/json"
            )
            self.assertEqual(submitted.status_code, status)
        saved = self.client.get(result["Location"]).json()["wheel"]
        self.assertEqual(saved["edition"], original.edition)
        public = Client().get(f"/api/v2/public/tastings/{share.token}/").json()
        self.assertEqual(public["wheel"], {"revision": 10, "root": original.root})

    def test_restricted_drawing_cannot_be_aliased(self):
        alias = assign_wheel(actor=1, **assignment("Other", "classic", "TeaRoom"))
        eligible = assign_wheel(actor=1, **assignment("Other ink", "brush", "TeaRoom"))
        set_availability(alias.issuer_id, True)
        set_availability(eligible.issuer_id, True)
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            with self.assertRaises(ValidationError):
                choose_default(alias.issuer_id)
            with self.assertRaises(AssignmentError):
                assign_wheel(actor=1, **assignment("Alias", "classic", "TeaRoom"))
            ids = {v["id"] for v in self.client.get(CURRENT).json()["alternatives"]}
            self.assertNotIn(alias.pk, ids)
            self.assertIn(eligible.pk, ids)


class ConcurrentCreationTests(TransactionTestCase):
    def test_name_and_operation_contention(self):
        call_command("seed_wheel")
        first = assignment("Twin")
        for second, expected in (
            (first, [True, True]),
            (assignment("TWIN"), [True, False]),
            (assignment("Another"), [True, True]),
        ):
            ready = Barrier(2, timeout=10)

            def create(data, ready=ready):
                try:
                    ready.wait()
                    assign_wheel(actor=1, **data)
                    return True
                except AssignmentError:
                    return False
                finally:
                    connections.close_all()

            with ThreadPoolExecutor(2) as pool:
                self.assertCountEqual(pool.map(create, [first, second]), expected)
        self.assertEqual(Wheel.objects.count(), 11)
