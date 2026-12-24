from django.test import TestCase

from tea.features.wheels.models import CatalogNode, WheelVersion

from ..seeding import print_edition, read_seed, seed


class SeedTests(TestCase):
    def test_seed(self):
        version = seed()
        self.assertEqual(seed(), version)
        self.assertEqual(WheelVersion.objects.count(), 1)
        en, ua = [read_seed(k)["aromas"] for k in ("en", "ua")]
        keys = {str(n.id): n.seed for n in CatalogNode.objects.all()}
        self.assertEqual(len(keys), 146)

        def compare(raw, node):
            self.assertEqual(raw.get("color", ""), node["color"])
            for child, current in zip(
                raw.get("children", []), node.get("children", []), strict=True
            ):
                key = child["name"]
                self.assertEqual(
                    (keys[current["id"]], current["en"], current["ua"]),
                    (key, en[key], ua[key]),
                )
                compare(child, current)

        compare(read_seed("aroma-schema"), version.root)


class PrintTests(TestCase):
    def test_expansion(self):
        old = seed()
        version = print_edition()
        self.assertEqual(version, print_edition())
        self.assertEqual(len(old.root["children"]), 14)
        self.assertEqual(len(version.root["children"]), 16)
        leaves = CatalogNode.objects.filter(kind="leaf")
        self.assertEqual(len(set(leaves.values_list("id", flat=True))), 142)
        self.assertTrue(all(n.en and n.ua for n in leaves))

        keys = {str(node.pk): node.seed for node in CatalogNode.objects.all()}
        self.assertEqual(len(keys), 170)
        data = read_seed("print")
        for raw, branch in zip(
            data["branches"], version.root["children"][14:], strict=True
        ):
            self.assertEqual(branch["ring"], raw["ring"])
            for expected, actual in zip(
                raw["nodes"], [branch, *branch["children"]], strict=True
            ):
                self.assertEqual(keys[actual["id"]], expected["seed"])
                self.assertEqual(actual["en"], expected["en"])
                self.assertEqual(actual["ua"], expected["ua"])
                self.assertEqual(actual["color"], expected.get("color", ""))

    def test_seed_preserves_ids_and_edits(self):
        seed()
        original = dict(CatalogNode.objects.values_list("seed", "id"))
        CatalogNode.objects.filter(seed="plant").update(ua="Зелений")
        CatalogNode.objects.filter(seed="berries").update(color="#111111")
        current = print_edition()
        self.assertEqual(seed(), current)
        self.assertEqual(print_edition(), current)
        latest = dict(CatalogNode.objects.values_list("seed", "id"))
        self.assertLessEqual(original.items(), latest.items())
        self.assertEqual(CatalogNode.objects.get(seed="plant").ua, "Зелений")
        self.assertEqual(CatalogNode.objects.get(seed="berries").color, "#111111")
        self.assertEqual(WheelVersion.objects.count(), 2)
