"""Verify collection isolation and deferred database integrity."""

from django.contrib.auth.models import User
from django.core.management import call_command
from django.db import IntegrityError, connection, transaction
from django.test import Client, TestCase

from ..models import (
    CatalogNode,
    Family,
    FamilyMembership,
    Head,
    Placement,
    Wheel,
)
from ..services import publish, publish_wheel


class MembershipTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.tea = Placement.objects.filter(composition_id="TeaWheel")
        cls.room = Placement.objects.filter(composition_id="TeaRoom")

    def test_scoped_family_with_unplaced_work(self):
        room = self.room.get(family__seed="fruits")
        before = list(room.members.values())
        draft = Placement.objects.create(family=room.family)
        member = FamilyMembership.objects.filter(
            placement__composition_id="TeaWheel"
        ).first()
        member.placement = draft
        member.labels = {"cs": "Zeleň"}
        member.save()
        group = self.tea.create(
            composition_id="TeaWheel", family=room.family, position=100
        )
        self.assertEqual(group.pk, draft.pk)
        self.assertEqual(group.members.get().pk, member.pk)
        group.unplace()
        self.assertIsNone(group.composition_id)
        self.assertEqual(group.members.get().labels, {"cs": "Zeleň"})
        self.assertEqual(list(room.members.values()), before)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Placement.objects.create(family=room.family)

    def test_collisions_fail_at_commit(self):
        root = self.tea.filter(parent=None).first()
        child = root.children.first()
        second = self.tea.filter(parent=None).exclude(pk=root.pk).first()
        member = FamilyMembership.objects.filter(
            placement__composition_id="TeaWheel"
        ).first()
        reference = self.room.filter(parent=None).first()
        with connection.cursor() as cursor:
            cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
            cursor.execute("SET CONSTRAINTS ALL DEFERRED")
            for invalid in (
                lambda: self.tea.filter(pk=root.pk).update(parent=child),
                lambda: self.tea.filter(pk=child.pk).update(parent=reference),
                lambda: self.tea.filter(pk=second.pk).update(position=root.position),
                lambda: root.members.create(
                    descriptor=member.descriptor, position=child.position
                ),
                lambda: member.placement.members.create(
                    descriptor=member.descriptor, position=45
                ),
                lambda: Placement.objects.create(
                    composition_id="TeaWheel", family=None
                ),
                lambda: Placement.objects.create(
                    family=Family.objects.first(), position=1
                ),
            ):
                with self.assertRaises(IntegrityError), transaction.atomic():
                    invalid()
                    cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")

    def test_local_reference_visibility_and_labels(self):
        node = CatalogNode.objects.get(seed="lemon")
        tea = Wheel.objects.get(key="shino")
        current = tea.current
        node.en = "Local citrus"
        node.retired = True
        publish(node, Head.objects.get().current_id)
        parent = node.parent
        for retired in (True, False):
            parent.retired = retired
            publish(parent, Head.objects.get().current_id)
        node.refresh_from_db()
        self.assertTrue(node.retired)
        self.assertEqual(node.en, "Local citrus")
        self.assertFalse(node.aroma.retired)
        self.assertNotEqual(node.aroma.en, node.en)
        self.assertEqual(publish_wheel(tea.pk).root, current.root)

    def test_collection_editor_detects_unpublished_changes_and_csrf(self):
        path = "/admin/tea/composition/TeaWheel/change/"
        staff = User.objects.create_user("editor", is_staff=True)
        self.client.force_login(staff)
        self.assertIn("/admin/login/", self.client.get(path).url)
        user = User.objects.create_superuser("admin")
        csrf = Client(enforce_csrf_checks=True)
        csrf.force_login(user)
        self.assertEqual(csrf.post(path, {}).status_code, 403)
        self.client.force_login(user)
        response = self.client.get(path)
        form = response.context["adminform"].form
        data = {
            "layout": form.initial["layout"],
            "revision": form.instance.current_id,
            "placement_set-TOTAL_FORMS": "0",
            "placement_set-INITIAL_FORMS": "0",
        }
        group = self.tea.filter(parent=None).first()
        self.tea.filter(pk=group.pk).update(position=200)
        result = self.client.post(path, data)
        self.assertIn(
            "Collection changed", str(result.context["adminform"].form.errors)
        )
        group.refresh_from_db()
        self.assertEqual(group.position, 200)
