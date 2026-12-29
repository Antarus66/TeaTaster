"""Protect old choices when editing a reviewed meaning."""

from django.contrib import admin
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import IntegrityError, connection, transaction
from django.test import TestCase

from ..models import (
    Aroma,
    CatalogNode,
    Family,
    FamilyMembership,
    Head,
    Placement,
    SensoryDescriptor,
    Wheel,
)
from ..services import publish, publish_wheel
from ..services.decisions import resolve_descriptor
from ..types import catalog_labels
from .test_descriptor_review import apply_review, audited, batch, decision


class AliasWriterTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.original = SensoryDescriptor.objects.get(seed="lemon")
        cls.survivor = SensoryDescriptor.objects.create(
            en="Reviewed citrus", ua="Лимон", cs="Citron", standalone=True
        )
        pair = [str(cls.survivor.pk), str(cls.original.pk)]
        report = audited(pair)
        apply_review(batch(report, decision(report, pair, reserve=[pair[1]])))
        cls.original.refresh_from_db()

    def test_seed_and_new_assignments(self):
        old, target = self.original, self.survivor
        wheel = Wheel.objects.get(key="shino")
        current = wheel.current
        call_command("seed_wheel")
        self.assertEqual(publish_wheel(wheel.pk), current)
        self.assertEqual(resolve_descriptor(key=old.seed), target)
        self.assertEqual(resolve_descriptor(identity=old.pk), target)
        self.assertFalse(
            admin.site._registry[Aroma].get_queryset(None).filter(pk=old.pk).exists()
        )
        draft = Placement.objects.create(family=Family.objects.first())
        created = draft.members.create(descriptor=old, position=10)
        self.assertEqual(created.descriptor_id, target.pk)
        self.assertIsNone(created.source_descriptor_id)
        with self.assertRaises(IntegrityError), transaction.atomic():
            draft.members.create(descriptor=target, position=12)

    def test_draft_cannot_repeat_an_existing_meaning(self):
        family = Family.objects.get(seed="fruits")
        draft = Placement.objects.create(family=family)
        draft.members.create(descriptor=self.original, position=10)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Placement.objects.create(
                family=family, composition_id="TeaWheel", position=500
            )
            with connection.cursor() as cursor:
                cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
        draft.refresh_from_db()
        self.assertIsNone(draft.composition_id)

    def test_context_and_review_reservations(self):
        node = CatalogNode.objects.get(pk=self.original.pk)
        expected = Head.objects.get().current_id
        clone = CatalogNode(
            kind="leaf", position=0, parent=node.parent, **catalog_labels(node)
        )
        with self.assertRaisesMessage(ValidationError, "Reuse"):
            publish(clone, expected)
        node.position = 1
        node.en = "Local lemon"
        head = publish(node, expected)
        node.refresh_from_db()
        self.assertEqual(node.en, "Local lemon")
        self.assertEqual(node.position, 1)
        self.assertEqual(self.original.en, "Lemon")
        clone.ua = "Лимонна шкірка"
        publish(clone, head.pk)
        link = FamilyMembership.objects.get(
            source_descriptor=self.original, placement__composition_id="TeaRoom"
        )
        self.assertEqual(link.descriptor_id, self.survivor.pk)

    def test_reordering_and_replacing(self):
        link = FamilyMembership.objects.get(
            source_descriptor=self.original, placement__composition_id="TeaWheel"
        )
        before = link.labels
        link.position = 500
        link.save()
        link.refresh_from_db()
        self.assertEqual(link.source_descriptor_id, self.original.pk)
        self.assertEqual(link.labels, before)
        link.descriptor = SensoryDescriptor.objects.create(
            standalone=True, en="Zest", cs="Kůra", ua="Цедра"
        )
        link.save()
        link.refresh_from_db()
        self.assertIsNone(link.source_descriptor_id)
        self.assertEqual(link.labels, {})

    def test_db_rejects_bad_redirects(self):
        target = SensoryDescriptor.objects.filter(pk=self.survivor.pk)
        alias = SensoryDescriptor.objects.filter(pk=self.original.pk)
        with connection.cursor() as cursor:
            cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
            cursor.execute("SET CONSTRAINTS ALL DEFERRED")
            for invalid in (
                lambda: target.update(canonical=self.original),
                lambda: target.update(canonical=self.survivor),
                lambda: target.update(retired=True),
                lambda: target.update(provisional=True),
                lambda: alias.update(en="Lost"),
                lambda: alias.update(canonical=None),
                lambda: alias.update(seed=None),
                lambda: target.update(key="descriptor:seed:changed"),
            ):
                with self.assertRaises(IntegrityError), transaction.atomic():
                    invalid()
                    cursor.execute("SET CONSTRAINTS ALL IMMEDIATE")
