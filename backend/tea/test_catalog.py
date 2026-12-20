from django.test import TestCase
from django.core.exceptions import ValidationError
from django.db import DatabaseError,transaction
from .models import CatalogNode, WheelVersion, Head


class TreeTests(TestCase):
    def test_structure(self):
        a=CatalogNode.objects.create(en="A",ua="А",kind="category",position=0)
        b=CatalogNode.objects.create(en="B",ua="Б",kind="category",position=0,parent=a)
        self.assertNotEqual(a.id,b.id)
        a.parent=b
        self.assertRaises(ValidationError,a.full_clean)
        a.parent=None
        a.kind="leaf"
        self.assertRaises(ValidationError,a.full_clean)
        self.assertRaises(ValidationError,b.full_clean)

    def test_immutable(self):
        version=WheelVersion.objects.create(root={})
        for operation in (lambda: WheelVersion.objects.update(root={"new":1}),version.delete):
            with self.assertRaises(DatabaseError),transaction.atomic():
                operation()


class SeedTests(TestCase):
    def test_seed(self):
        from .catalog import read,seed
        version=seed()
        self.assertEqual(seed(),version)
        self.assertEqual(WheelVersion.objects.count(),1)
        en,ua=[read(k)["aromas"] for k in ("en","ua")]
        keys={str(n.id):n.seed for n in CatalogNode.objects.all()}
        self.assertEqual(len(keys),146)

        def compare(raw,node):
            self.assertEqual(raw.get("color",""),node["color"])
            for child,current in zip(raw.get("children",[]),node.get("children",[]),strict=True):
                key=child["name"]
                self.assertEqual((keys[current["id"]],current["en"],current["ua"]),(key,en[key],ua[key]))
                compare(child,current)
        compare(read("aroma-schema"),version.root)
