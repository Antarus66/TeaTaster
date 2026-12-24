from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import call, patch

from django.db import connection, connections
from django.test import TestCase, TransactionTestCase
from django.test.utils import CaptureQueriesContext

from .. import seeding
from ..models import CatalogNode, Head, WheelVersion
from ..seeding import print_edition, read_seed, seed
from ..services import publish_snapshot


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
    def test_single_schema_read_and_no_transform_on_retry(self):
        seed()
        with (
            patch.object(seeding, "read_seed", wraps=read_seed) as read,
            patch.object(
                seeding, "publish_snapshot", wraps=publish_snapshot
            ) as publish,
            CaptureQueriesContext(connection) as queries,
        ):
            version = print_edition()
            self.assertEqual(read.call_args_list.count(call("aroma-schema")), 1)
            publish.assert_called_once_with(Head.objects.get(), revision=2)
            read.reset_mock()
            publish.reset_mock()
            self.assertEqual(print_edition(), version)
            read.assert_not_called()
            publish.assert_not_called()
        first = next(q["sql"] for q in queries if q["sql"].startswith("SELECT"))
        self.assertIn(Head._meta.db_table, first)
        self.assertIn("FOR UPDATE", first)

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
        positions = dict(CatalogNode.objects.values_list("seed", "position"))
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
        for position, branch in enumerate(data["branches"], 14):
            root, *leaves = branch["nodes"]
            self.assertEqual(positions[root["seed"]], position)
            self.assertEqual(
                [positions[n["seed"]] for n in leaves], list(range(len(leaves)))
            )

    def test_print_corrections_and_every_original_position(self):
        original = seed()
        print_edition()
        data = read_seed("print")
        nodes = {node.seed: node for node in CatalogNode.objects.all()}
        for key, color in data["colors"].items():
            self.assertEqual(nodes[key].color, color)
        for key, label in data["ua"].items():
            self.assertEqual(nodes[key].ua, label)

        positions = {str(node.id): node.position for node in nodes.values()}

        def compare(parent, reverse):
            children = parent.get("children", [])
            ordered = reversed(children) if reverse else children
            for position, child in enumerate(ordered):
                self.assertEqual(positions[child["id"]], position)
                compare(child, reverse)

        for index, family in enumerate(original.root["children"]):
            self.assertEqual(positions[family["id"]], index)
            compare(family, reverse=index >= 7)

    def test_seed_preserves_ids_and_edits(self):
        seed()
        original = dict(CatalogNode.objects.values_list("seed", "id"))
        CatalogNode.objects.filter(seed="plant").update(ua="Зелений")
        CatalogNode.objects.filter(seed="berries").update(color="#111111")
        CatalogNode.objects.filter(seed="paper").update(position=20)
        current = print_edition()
        self.assertEqual(seed(), current)
        self.assertEqual(print_edition(), current)
        latest = dict(CatalogNode.objects.values_list("seed", "id"))
        self.assertLessEqual(original.items(), latest.items())
        self.assertEqual(CatalogNode.objects.get(seed="plant").ua, "Зелений")
        self.assertEqual(CatalogNode.objects.get(seed="berries").color, "#111111")
        self.assertEqual(CatalogNode.objects.get(seed="paper").position, 20)
        self.assertEqual(WheelVersion.objects.count(), 2)

    def test_late_failure_preserves_original_catalog_and_allows_retry(self):
        original = seed()
        nodes = CatalogNode.objects.order_by("pk")
        before = list(nodes.values())

        def fail_after_publish(head, revision):
            publish_snapshot(head, revision)
            raise RuntimeError("Publication interrupted")

        with (
            patch.object(seeding, "publish_snapshot", fail_after_publish),
            self.assertRaisesRegex(RuntimeError, "Publication interrupted"),
        ):
            print_edition()
        self.assertEqual(list(nodes.values()), before)
        self.assertEqual(WheelVersion.objects.get().root, original.root)
        self.assertEqual(Head.objects.get().current_id, original.pk)
        current = print_edition()
        self.assertEqual(current.revision, 2)
        self.assertEqual(Head.objects.get().current_id, current.pk)
        self.assertEqual(nodes.count(), 170)


class ConcurrentPrintTests(TransactionTestCase):
    def test_concurrent_expansions_publish_once(self):
        seed()
        ready = Barrier(2, timeout=10)

        def expand():
            try:
                ready.wait()
                return print_edition().pk
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            attempts = [pool.submit(expand) for _ in range(2)]
            current = [attempt.result(timeout=15) for attempt in attempts]
        self.assertEqual(current, [Head.objects.get().current_id] * 2)
        self.assertEqual(WheelVersion.objects.count(), 2)
        self.assertEqual(CatalogNode.objects.count(), 170)
