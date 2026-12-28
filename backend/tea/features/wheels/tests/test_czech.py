from copy import deepcopy
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import DatabaseError, IntegrityError, transaction
from django.test import TestCase

from ..models import CatalogNode, Head, WheelTranslation, WheelVersion
from ..queries import catalog_entries, export_review, standard_labels
from ..seeding import print_edition, read_seed, seed
from ..services import import_review, publish
from ..snapshots import named_nodes


class CzechTests(TestCase):
    def test_seed_context_and_exact_source(self):
        old = seed()
        current = print_edition()
        cs = read_seed("cs")
        catalog = catalog_entries()
        self.assertEqual(len(cs), 170)
        for version, count in [(old, 146), (current, 170)]:
            self.assertFalse(version.translations.exists())
            self.assertEqual(version.display_root, version.root)
            original = deepcopy(version.root)
            actual = {node["id"]: node.pop("cs") for node in named_nodes(original)}
            version.root = original
            expected = standard_labels(version, catalog, cs)
            self.assertEqual(len(expected), count)
            self.assertEqual(actual, expected)
            self.assertNotIn("cs", original)
            version.root["children"].reverse()
            self.assertEqual(standard_labels(version, catalog, cs), {})
        self.assertEqual(len(read_seed("print")["ua"]), 6)
        for key, word in {
            "lime": "Vápno",
            "lime-fruit": "Limetka",
            "alco": "Alkoholické nápoje",
            "alcohol": "Líh",
            "sweet": "Sladké ovoce",
            "sour": "Kyselé ovoce",
            "taste-sweet": "Sladký",
            "taste-sour": "Kyselý",
            "taste-astringent": "Svíravý",
            "taste-bitter": "Hořký",
            "cranberries": "Brusinky",
            "muscat": "Muškátový oříšek",
        }.items():
            self.assertEqual(cs[key], word)

    def test_custom_batch_and_rollback(self):
        original = seed()
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en, lemon.ua, lemon.cs = "Peel", "Цедра", None
        lemon.save()
        hidden = CatalogNode.objects.create(
            en="Herbs", ua="Трави", kind="category", retired=True, position=100
        )
        root = deepcopy(original.root)
        original_labels = {n["id"]: n.pop("cs") for n in named_nodes(root)}
        for node in named_nodes(root):
            if node["id"] == str(lemon.pk):
                node.update(en=lemon.en, ua=lemon.ua)
        old = WheelVersion.objects.create(root=root)
        Head.objects.update(current=old)
        self.assertEqual(old.display_root, root)
        with self.assertRaises(CommandError):
            call_command("wheel_czech", "check", stdout=StringIO())
        manifest = export_review()
        custom = manifest["versions"][-1]
        self.assertFalse(custom["approved"])
        self.assertFalse(manifest["catalog"]["approved"])
        with self.assertRaises(ValueError):
            import_review(manifest)
        for batch in (custom, manifest["catalog"]):
            batch.update(approved=True, reviewer="Synthetic", decision="Fruit peel")
            for row in batch["entries"]:
                if row["id"] == str(hidden.pk):
                    row["cs"] = "Byliny"
                elif row["id"] == str(lemon.pk):
                    row["cs"] = "Citronová kůra"
                else:
                    row["cs"] = original_labels[row["id"]]
        self.assertEqual(import_review(manifest, dry_run=True), (1, 2))
        with (
            patch.object(
                WheelTranslation.objects, "bulk_create", side_effect=RuntimeError
            ),
            self.assertRaises(RuntimeError),
        ):
            import_review(manifest)
        self.assertEqual(CatalogNode.objects.filter(cs=None).count(), 2)
        self.assertEqual(WheelTranslation.objects.count(), 0)
        self.assertEqual(import_review(manifest), (1, 2))
        self.assertEqual(import_review(manifest), (0, 0))
        call_command("wheel_czech", "check", stdout=StringIO())
        old.refresh_from_db()
        self.assertEqual(old.root, root)
        self.assertEqual(
            old.translations.get(language="cs").labels[str(lemon.pk)], "Citronová kůra"
        )
        self.assertEqual(original_labels[str(lemon.pk)], "Citron")
        self.assertEqual(Head.objects.get().current_id, old.pk)
        hidden.refresh_from_db()
        self.assertEqual(hidden.cs, "Byliny")

    def test_reseed_and_moved_source(self):
        for _ in range(2):
            call_command("seed_wheel")
        base = Head.objects.get().current
        citrus = CatalogNode.objects.get(seed="lemon")
        initial = export_review()
        citrus.parent = CatalogNode.objects.get(seed="berries")
        citrus.cs = "Citronová kůra"
        updated = publish(citrus, base.pk)
        for _ in range(2):
            call_command("seed_wheel")
        self.assertEqual(Head.objects.get().current_id, updated.pk)
        versions = WheelVersion.objects.all()
        self.assertEqual(versions.filter(edition__key="room").count(), 3)
        self.assertEqual(versions.filter(edition__key="lotus").count(), 2)
        self.assertCountEqual(
            versions.filter(edition__key="minimal").values_list("revision", flat=True),
            [1, 3],
        )
        self.assertEqual(WheelTranslation.objects.count(), 0)
        self.assertEqual(CatalogNode.objects.filter(standalone=False).count(), 170)
        labels = {n["id"]: n["cs"] for n in named_nodes(updated.root)}
        self.assertEqual(labels[str(citrus.pk)], citrus.cs)
        moved = export_review()
        before = next(v for v in initial["versions"] if v["id"] == base.pk)
        after = next(v for v in moved["versions"] if v["id"] == updated.pk)
        after["entries"] = before["entries"]
        with self.assertRaisesRegex(ValueError, "stale"):
            import_review(moved)
        CatalogNode.objects.filter(pk=citrus.pk).update(en="Different")
        with self.assertRaisesRegex(CommandError, "disagrees"):
            call_command("wheel_czech", "check", stdout=StringIO())

    def test_restore_missing_catalog_field_from_full_publication(self):
        seed()
        published = print_edition()
        CatalogNode.objects.update(cs=None)
        with self.assertRaises(CommandError):
            call_command("wheel_translations", "check", stdout=StringIO())
        manifest = export_review()
        self.assertEqual(import_review(manifest, dry_run=True), (0, 170))
        self.assertEqual(CatalogNode.objects.filter(cs=None).count(), 170)
        self.assertEqual(import_review(manifest), (0, 170))
        self.assertEqual(import_review(manifest), (0, 0))
        self.assertEqual(Head.objects.get().current_id, published.pk)
        self.assertFalse(WheelTranslation.objects.exists())
        self.assertEqual(CatalogNode.objects.get(seed="lemon").cs, "Citron")
        CatalogNode.objects.filter(seed="lemon").update(cs="Citronová kůra")
        with self.assertRaisesRegex(ValueError, "disagrees"):
            export_review()

    def test_original_only_upgrade_waits_for_review(self):
        root = deepcopy(seed().root)
        for node in named_nodes(root):
            node.pop("cs")
        original = WheelVersion.objects.create(root=root)
        Head.objects.update(current=original)
        CatalogNode.objects.filter(seed="lemon").update(cs=None)
        call_command("seed_wheel")
        self.assertEqual(Head.objects.get().current_id, original.pk)
        # Both published copies need a pinned translation supplement.
        self.assertEqual(import_review(export_review()), (2, 1))
        self.assertEqual(original.translations.count(), 1)
        self.assertEqual(
            WheelTranslation.objects.get(version__edition__key="lotus").labels,
            original.translations.get().labels,
        )
        call_command("seed_wheel")
        self.assertEqual(Head.objects.get().current.revision, 2)

    def test_validation(self):
        base = seed()
        manifest = export_review()
        for change in (
            lambda rows: rows.pop(),
            lambda rows: rows.append(rows[0]),
            lambda rows: rows.__setitem__(1, rows[0]),
            lambda rows: rows[0].update(id="unknown"),
            lambda rows: rows[0].update(path=[]),
            lambda rows: rows[0].update(en="Changed"),
            lambda rows: rows[0].update(cs=" "),
            lambda rows: rows[0].update(cs="Wrong"),
            lambda rows: rows[0].update(cs="a" * 101),
        ):
            invalid = deepcopy(manifest)
            change(invalid["versions"][0]["entries"])
            with self.assertRaisesRegex(ValueError, "version"):
                import_review(invalid)
        leaf = CatalogNode.objects.get(seed="lemon")
        leaf.cs = "Citronová kůra"
        with (
            patch.object(WheelVersion.objects, "create", side_effect=RuntimeError),
            self.assertRaises(RuntimeError),
        ):
            publish(leaf, base.pk)
        self.assertEqual(Head.objects.get().current_id, base.pk)
        self.assertEqual(CatalogNode.objects.get(pk=leaf.pk).cs, "Citron")
        published = publish(leaf, base.pk)
        with self.assertRaises(ValueError):
            import_review(manifest)
        labels = {n["id"]: n["cs"] for n in named_nodes(published.root)}
        self.assertEqual(labels[str(leaf.pk)], leaf.cs)

    def test_supplements_are_immutable_per_language_and_version(self):
        root = deepcopy(seed().root)
        names = {n["id"]: n.pop("cs") for n in named_nodes(root)}
        old = WheelVersion.objects.create(root=root)
        import_review(export_review())
        saved = old.translations.get()
        self.assertEqual(saved.labels, names)
        with self.assertRaises(IntegrityError), transaction.atomic():
            WheelTranslation.objects.create(version=old, language="cs", labels={})
        with self.assertRaises(DatabaseError), transaction.atomic():
            WheelTranslation.objects.update(labels={})
        with self.assertRaises(DatabaseError), transaction.atomic():
            saved.delete()
        old.refresh_from_db()
        self.assertEqual(old.root, root)

    def test_any_missing_language_uses_the_same_legacy_path(self):
        published = seed()
        for language in ("cs", "ua", "en"):
            root = deepcopy(published.root)
            labels = {n["id"]: n.pop(language) for n in named_nodes(root)}
            old = WheelVersion.objects.create(root=root)
            manifest = export_review()
            batch = manifest["versions"][-1]
            if not batch["approved"]:
                batch.update(
                    approved=True, reviewer="Synthetic", decision="Same edition"
                )
                for row in batch["entries"]:
                    row[language] = labels[row["id"]]
            self.assertEqual(import_review(manifest), (1, 0))
            self.assertEqual(import_review(manifest), (0, 0))
            old.refresh_from_db()
            self.assertEqual(old.root, root)
            self.assertEqual(old.display_root, published.root)
            response = self.client.get(f"/api/v1/wheels/{old.pk}/")
            self.assertEqual(response.json()["root"], published.root)
