from django.core.exceptions import ValidationError
from django.db import DatabaseError, transaction
from django.test import TestCase

from tea.features.wheels.models import CatalogNode, WheelVersion


class TreeTests(TestCase):
    def test_structure(self):
        a = CatalogNode.objects.create(
            cs="A", en="A", ua="А", kind="category", position=0
        )
        b = CatalogNode.objects.create(
            cs="B", en="B", ua="Б", kind="category", position=0, parent=a
        )
        self.assertNotEqual(a.id, b.id)
        a.parent = b
        self.assertRaises(ValidationError, a.full_clean)
        a.parent = None
        a.kind = "leaf"
        self.assertRaises(ValidationError, a.full_clean)
        self.assertRaises(ValidationError, b.full_clean)

    def test_immutable(self):
        version = WheelVersion.objects.create(root={})
        for operation in (
            lambda: WheelVersion.objects.update(legacy_root={"new": 1}),
            version.delete,
        ):
            with self.assertRaises(DatabaseError), transaction.atomic():
                operation()
