"""Verify descriptor references and the editor projection."""

from uuid import uuid4

from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import IntegrityError, connection, transaction
from django.test import TestCase

from ..adapters import classification
from ..models import CatalogNode, Family, SensoryDescriptor


class VocabularyTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")

    def test_inventory(self):
        descriptors = SensoryDescriptor.objects
        self.assertEqual(descriptors.count(), 237)
        self.assertEqual(Family.objects.count(), 104)
        self.assertEqual(descriptors.filter(descriptor_type="texture").count(), 5)
        self.assertEqual(descriptors.filter(descriptor_type="taste").count(), 5)
        self.assertEqual(descriptors.filter(descriptor_type="character").count(), 12)
        self.assertEqual(descriptors.filter(en="Lime").count(), 2)
        self.assertEqual(len(set(descriptors.values_list("key", flat=True))), 237)
        self.assertEqual(classification(None, "taste"), ("taste", True))
        with self.assertRaises(ValidationError):
            classification(None, "taste", legacy=True)
        for obj in descriptors.all():
            self.assertEqual(classification(obj.seed, "")[0], obj.descriptor_type)

    def test_storage_enforces_roles(self):
        leaf = SensoryDescriptor.objects.get(seed="lemon")
        with self.assertRaises(IntegrityError), transaction.atomic():
            SensoryDescriptor.objects.filter(pk=leaf.pk).update(descriptor_type="bad")
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT confrelid::regclass::text FROM pg_constraint
                WHERE conrelid='tea_pick'::regclass AND conname='pick_descriptor'
            """)
            self.assertEqual(cursor.fetchone(), ("tea_sensorydescriptor",))
        self.assertEqual(CatalogNode.objects.get(pk=leaf.pk).kind, "leaf")
        with self.assertRaises(ValidationError):
            CatalogNode.objects.create(pk=leaf.pk, kind="category", position=0)

    def test_unseeded_keys_survive_renaming(self):
        pk = uuid4()
        item = SensoryDescriptor.objects.create(
            pk=pk, en="Clear", ua="Ясний", cs="Čistý"
        )
        key = item.key
        item.en = "Clean"
        item.save()
        self.assertEqual(SensoryDescriptor.objects.get(pk=pk).key, key)
