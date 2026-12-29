"""Preserve local choices and pinned versions."""

from django.apps import apps
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import IntegrityError, connection, transaction
from django.db.migrations.loader import MigrationLoader
from django.test import TestCase

from ..models import (
    CatalogNode,
    Composition,
    CompositionVersion,
    FamilyAroma,
    Head,
    MembershipArchive,
    Placement,
    Wheel,
    WheelVersion,
)
from ..services import publish, publish_wheel
from ..snapshots import iter_leaf_eligibility, version_source


class SharedCatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")

    def test_inventory(self):
        self.assertEqual(
            set(Composition.objects.values_list("pk", flat=True)),
            {"TeaWheel", "TeaRoom"},
        )
        tea = Composition.objects.get(pk="TeaWheel")
        room = Composition.objects.get(pk="TeaRoom")
        self.assertEqual(Placement.objects.filter(composition=tea).count(), 48)
        self.assertEqual(
            FamilyAroma.objects.filter(placement__composition=tea).count(), 128
        )
        ids = dict(iter_leaf_eligibility(tea.current.root))
        other = dict(iter_leaf_eligibility(room.current.root))
        self.assertEqual(
            (len(ids), len(other), len(ids.keys() & other.keys())), (128, 142, 66)
        )
        self.assertEqual(WheelVersion.objects.filter(shared=tea.current).count(), 8)
        self.assertEqual(CompositionVersion.objects.filter(composition=tea).count(), 1)
        self.assertFalse(MembershipArchive.objects.exists())
        for family in tea.current.root["children"]:
            self.assertEqual([len(g["children"]) for g in family["children"]], [4, 4])
        for wheel in Wheel.objects.select_related("current"):
            expected = room if wheel.key == "room" else tea
            self.assertEqual(wheel.composition_id, expected.pk)
            self.assertEqual(wheel.current.shared_id, expected.current_id)
            self.assertIsNone(wheel.current.legacy_root)
            self.assertEqual(
                list(iter_leaf_eligibility(wheel.current.root)),
                list(iter_leaf_eligibility(expected.current.root)),
            )
        self.assertFalse(
            CatalogNode.objects.filter(
                seed__regex="^(shino|citrus)-(family|group)-"
            ).exists()
        )

    def test_repeat_and_publish(self):
        versions = {v.pk: version_source(v) for v in WheelVersion.objects.all()}
        citrus = Wheel.objects.get(key="citrus")
        Head.objects.update(hidden_choices=[citrus.pk])
        old = Composition.objects.get(pk="TeaWheel").current_id
        category = CatalogNode.objects.get(seed="flowing-group-16-0")
        category.en = "New group"
        category.save(update_fields=["en"])
        call_command("seed_wheel")
        self.assertEqual(
            {v.pk: version_source(v) for v in WheelVersion.objects.all()}, versions
        )
        publish_wheel(citrus.pk)
        new = Composition.objects.get(pk="TeaWheel").current_id
        self.assertNotEqual(old, new)
        self.assertFalse(
            Wheel.objects.filter(composition_id="TeaWheel")
            .exclude(current__shared_id=new)
            .exists()
        )
        self.assertEqual(Head.objects.get().hidden_choices, [citrus.pk])
        self.assertEqual(
            {
                v.pk: version_source(v)
                for v in WheelVersion.objects.filter(pk__in=versions)
            },
            versions,
        )

    def test_reference_edit_is_local(self):
        lotus = Wheel.objects.get(key="lotus")
        old = lotus.current_id
        node = CatalogNode.objects.get(seed="lemon")
        node.en = "Reference lemon"
        publish(node, Head.objects.get().current_id)
        lotus.refresh_from_db()
        self.assertEqual(lotus.current_id, old)
        self.assertEqual(lotus.current.revision, 6)

    def test_integrity(self):
        for name in ("TeaWheel", "Third"):
            with self.assertRaises(IntegrityError), transaction.atomic():
                Composition.objects.create(name=name)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Wheel.objects.update(composition_id=None)
        with self.assertRaises(IntegrityError), transaction.atomic():
            WheelVersion.objects.create(
                root={}, shared=CompositionVersion.objects.first()
            )
        sample = Wheel.objects.get(key="shino").current
        sample.overrides = {"unknown": {"id": "different"}}
        with self.assertRaises(ValidationError):
            _ = sample.root


def remove_obsolete():
    migration = MigrationLoader(None).disk_migrations[
        "tea", "0032_remove_obsolete_teawheel"
    ]
    with connection.schema_editor(atomic=False) as editor:
        editor.execute("SET CONSTRAINTS ALL IMMEDIATE")
        editor.execute("SET CONSTRAINTS ALL DEFERRED")
        migration.operations[0].code(apps, editor)


class PendingUpgradeTests(TestCase):
    def test_pending_translation_upgrade(self):
        from ..seeding import initialize_catalog, print_edition, seed, seed_shino

        seed()
        print_edition()
        initialize_catalog()
        seed_shino()
        room = Wheel.objects.get(key="room")
        remove_obsolete()
        call_command("seed_wheel")
        self.assertEqual(Wheel.objects.get(key="room").pk, room.pk)
        self.assertEqual(WheelVersion.objects.exclude(edition__key="room").count(), 8)
        self.assertEqual(CatalogNode.objects.count(), 280)


class PopulatedUpgradeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        from .legacy import seed_legacy

        seed_legacy()

    def test_inventory_and_slot_transfer(self):
        from ..seeding.consolidation import consolidate, preflight_report
        from ..seeding.illustrated import promote

        wheels = {w.key: w for w in Wheel.objects.select_for_update()}
        before = {
            v.pk: (v.published, version_source(v)) for v in WheelVersion.objects.all()
        }
        report = preflight_report(wheels)
        for key in ("shino", "cloudy-mountains", "citrus"):
            for field in ("ordered_ids", "boundaries"):
                self.assertEqual(report[key][field], report["minimal"][field])
        self.assertNotEqual(report["shino"]["labels"], report["minimal"]["labels"])
        self.assertEqual(report["lotus"]["ordered_ids"], report["room"]["ordered_ids"])
        Head.objects.update(
            hidden_choices=["folds", wheels["lotus"].pk],
            picker_order={"premium": ["ripple", "brush", "folds"]},
        )
        default = Head.objects.get().default_wheel_id
        for _ in range(2):
            consolidate()
            promote()
            call_command("seed_wheel")
        self.assertEqual(WheelVersion.objects.count(), len(before) + 9)
        self.assertEqual(
            {
                v.pk: (v.published, version_source(v))
                for v in WheelVersion.objects.filter(pk__in=before)
            },
            before,
        )
        head = Head.objects.get()
        self.assertEqual(default, head.default_wheel_id)
        keys = [
            Wheel.objects.get(style=style).pk for style in ("ripple", "brush", "folds")
        ]
        self.assertEqual(head.hidden_choices, [keys[-1], wheels["lotus"].pk])
        self.assertEqual(head.picker_order, {"premium": list(map(str, keys))})
        self.assertEqual(CompositionVersion.objects.count(), 2)

    def test_remove_obsolete_teawheel(self):
        from tea.features.tastings.models import Tasting
        from tea.features.wheels.seeding.consolidation import consolidate
        from tea.features.wheels.seeding.illustrated import promote

        from .test_descriptor_review import save_old_picks

        consolidate()
        promote()
        room = Wheel.objects.get(key="room")
        source = version_source(room.current)
        old = Wheel.objects.get(key="minimal").current
        note = next(iter_leaf_eligibility(old.root))[0]
        save_old_picks(old, note)
        remove_obsolete()
        self.assertFalse(Tasting.objects.exists())
        self.assertFalse(WheelVersion.objects.filter(pk=old.pk).exists())
        self.assertFalse(MembershipArchive.objects.exists())
        self.assertEqual(CompositionVersion.objects.count(), 2)
        room.refresh_from_db()
        self.assertEqual(version_source(room.current), source)
        self.assertEqual(WheelVersion.objects.exclude(edition__key="room").count(), 8)
        self.assertEqual(
            Placement.objects.filter(composition_id="TeaWheel").count(), 48
        )
        self.assertEqual(CatalogNode.objects.count(), 280)

    def test_unrecognized_membership_and_work_abort(self):
        from ..models import WheelFamily
        from ..seeding.consolidation import consolidate

        before = WheelFamily.objects.count()
        for update in ({"retired": True}, {"cs": "Changed"}, {"color": "#000000"}):
            with transaction.atomic():
                CatalogNode.objects.filter(seed="citrus-group-0-0").update(**update)
                with self.assertRaisesMessage(ValidationError, "citrus"):
                    consolidate()
                self.assertEqual(WheelFamily.objects.count(), before)
                self.assertFalse(
                    Placement.objects.filter(composition_id="TeaWheel").exists()
                )
                self.assertFalse(CompositionVersion.objects.exists())
                transaction.set_rollback(True)
        citrus = Wheel.objects.get(key="citrus")
        entries = list(
            FamilyAroma.objects.filter(
                placement__family__wheelfamily__wheel=citrus
            ).order_by("placement", "position")[:2]
        )
        entries[0].position, entries[1].position = (
            entries[1].position,
            entries[0].position,
        )
        FamilyAroma.objects.bulk_update(entries, ["position"])
        publish_wheel(citrus.pk)
        with self.assertRaisesMessage(ValidationError, "citrus"):
            consolidate()
        self.assertEqual(WheelFamily.objects.count(), before)
        self.assertFalse(CompositionVersion.objects.exists())

    def test_slot_conflict_rolls_back_last_publication(self):
        from ..seeding.consolidation import consolidate
        from ..seeding.illustrated import promote

        consolidate()
        before = WheelVersion.objects.count()
        Head.objects.update(picker_order={"premium": ["brush", "brush"]})
        with self.assertRaises(ValidationError):
            promote()
        self.assertEqual(WheelVersion.objects.count(), before)
        self.assertEqual(Wheel.objects.count(), 6)
        Wheel.objects.create(key="ink-currents", style="brush", name="Reserved")
        with self.assertRaises(ValidationError):
            promote()
        self.assertEqual(WheelVersion.objects.count(), before)
