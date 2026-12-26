from concurrent.futures import ThreadPoolExecutor
from threading import Barrier, Event
from unittest.mock import patch

from django.core.exceptions import ValidationError
from django.db import connections, transaction
from django.test import TestCase, TransactionTestCase

from tea.features.wheels.models import CatalogNode, Head, WheelVersion

from ..queries import export_review
from ..seeding import seed
from ..services import import_review, publish
from ..snapshots import named_nodes


class PublicationTests(TransactionTestCase):
    def test_review_racing_a_new_publication(self):
        base = seed()
        manifest = export_review()
        started = Event()

        def apply_review():
            try:
                started.set()
                import_review(manifest)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic():
                Head.objects.select_for_update().get(pk=1)
                task = pool.submit(apply_review)
                self.assertTrue(started.wait(5))
                leaf = CatalogNode.objects.get(seed="lemon")
                leaf.cs = "Citronová kůra"
                latest = publish(leaf, base.pk)
            with self.assertRaisesRegex(ValueError, "Stale head"):
                task.result(timeout=10)
        self.assertEqual(Head.objects.get().current_id, latest.pk)
        for version, expected in [(latest, leaf.cs), (base, "Citron")]:
            labels = {n["id"]: n["cs"] for n in named_nodes(version.root)}
            self.assertEqual(labels[str(leaf.pk)], expected)

    def test_race_and_rollback(self):
        base = seed().pk
        original = CatalogNode.objects.get(seed="lemon").en
        ready = None

        def edit(label):
            try:
                node = CatalogNode.objects.get(seed="lemon")
                node.en = label
                if ready is not None:
                    ready.wait()
                publish(node, base)
                return True
            except ValidationError:
                return False
            finally:
                connections.close_all()

        with patch(
            "tea.features.wheels.services.publish_snapshot", side_effect=RuntimeError
        ) as writer:
            self.assertRaises(RuntimeError, edit, "Rollback")
        writer.assert_called_once()
        self.assertEqual(CatalogNode.objects.get(seed="lemon").en, original)
        self.assertEqual(Head.objects.get().current_id, base)
        self.assertEqual(WheelVersion.objects.count(), 1)
        self.assertNotEqual(CatalogNode.objects.get(seed="lemon").en, "Rollback")
        ready = Barrier(2, timeout=10)
        with ThreadPoolExecutor(2) as pool:
            self.assertEqual(sum(pool.map(edit, ["A", "B"])), 1)
        self.assertEqual(WheelVersion.objects.count(), 2)
        self.assertNotEqual(Head.objects.get().current_id, base)
        self.assertIn(CatalogNode.objects.get(seed="lemon").en, ["A", "B"])


class ValidationTests(TestCase):
    def test_invalid_changes_leave_publication_unchanged(self):
        base = seed()
        lemon = CatalogNode.objects.get(seed="lemon")
        for field, value in [
            ("en", "  "),
            ("ua", ""),
            ("cs", "  "),
            ("cs", "a\u0301"),
            ("en", "a\u0301"),
            ("ua", "a\u0301"),
            ("kind", "category"),
            ("parent", lemon),
        ]:
            with self.subTest(field=field), self.assertRaises(ValidationError):
                node = CatalogNode.objects.get(
                    seed="berries" if field == "parent" else "lemon"
                )
                setattr(node, field, value)
                publish(node, base.pk)
        branch = CatalogNode.objects.get(seed="berries")
        branch.parent = branch
        with self.assertRaises(ValidationError):
            publish(branch, base.pk)
        self.assertEqual(Head.objects.get().current_id, base.pk)
        self.assertEqual(WheelVersion.objects.count(), 1)
        self.assertEqual(CatalogNode.objects.get(pk=lemon.pk).en, lemon.en)
