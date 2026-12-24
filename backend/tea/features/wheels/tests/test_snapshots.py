from django.test import TestCase

from ..seeding import print_edition, seed
from ..snapshots import iter_colored_leaves, iter_leaf_eligibility


class SnapshotTests(TestCase):
    def test_pinned_versions_need_no_live_queries(self):
        original = seed()
        printed = print_edition()
        with self.assertNumQueries(0):
            before = dict(iter_leaf_eligibility(original.root))
            after = dict(iter_leaf_eligibility(printed.root))
            colors = list(iter_colored_leaves(printed.root))
        self.assertEqual(len(before), 120)
        self.assertTrue(all(before.values()))
        self.assertEqual(len(after), 142)
        self.assertEqual({key for key, outer in after.items() if outer}, set(before))
        self.assertEqual([leaf["id"] for leaf in colors], list(after))

    def test_nested_ring_and_nearest_color(self):
        def leaf(key, color=""):
            return {"id": key, "kind": "leaf", "en": "Tea", "ua": "Чай", "color": color}

        nested = {
            "kind": "category",
            "color": "#333333",
            "children": [leaf("first"), leaf("second", "#222222")],
        }
        ring = {
            "kind": "category",
            "color": "#111111",
            "ring": "taste",
            "children": [nested, leaf("third")],
        }
        root = {"children": [ring, leaf("fourth")]}
        self.assertEqual(
            list(iter_leaf_eligibility(root)),
            [("first", False), ("second", False), ("third", False), ("fourth", True)],
        )
        self.assertEqual(
            list(iter_colored_leaves(root)),
            [
                {"id": key, "en": "Tea", "ua": "Чай", "color": color}
                for key, color in [
                    ("first", "#333333"),
                    ("second", "#222222"),
                    ("third", "#111111"),
                    ("fourth", "white"),
                ]
            ],
        )
