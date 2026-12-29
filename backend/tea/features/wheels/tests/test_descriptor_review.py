"""Cross-collection vocabulary and historical identity checks."""

import json
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils.timezone import now

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.features.tastings.queries import descriptor_usage
from tea.tests.contention import ContentionCase

from ..models import (
    CatalogNode,
    DescriptorDecision,
    Family,
    FamilyMembership,
    Head,
    MembershipArchive,
    Placement,
    SensoryDescriptor,
    WheelVersion,
)
from ..services import publish
from ..services.audit import descriptor_inventory, normalized
from ..services.decisions import (
    guard_unkeyed_creation,
    resolve_descriptor,
    review_descriptors,
)
from ..snapshots import source_id
from ..types import catalog_labels


def audited(*pairs):
    return descriptor_inventory(descriptor_usage, nominations=pairs)


def decision(report, pair, outcome="merge", **values):
    candidate = next(c for c in report["candidates"] if set(c["ids"]) == set(pair))
    return {
        "id": str(uuid4()),
        "subjects": candidate["subjects"],
        "outcome": outcome,
        "approved": True,
        "survivor": pair[0] if outcome == "merge" else None,
        "reviewer": "Synthetic reviewer",
        "rationale": "Compared the complete context of both entries.",
        "evidence": "Synthetic bilingual tasting panel notes.",
        "supersedes": [],
        "reserve": [],
    } | values


def batch(report, *decisions):
    return {
        "version": report["version"],
        "source_digest": report["source_digest"],
        "batch_id": str(uuid4()),
        "decisions": list(decisions),
    }


def apply_review(manifest, *, apply=True):
    return review_descriptors(
        manifest, descriptor_usage, apply=apply, actor="Synthetic operator"
    )


def old_publication(*ids):
    return WheelVersion.objects.create(
        root={"children": [{"id": pk, "kind": "leaf", "en": "Archived"} for pk in ids]}
    )


def save_old_picks(version, *ids):
    owner = User.objects.create_user("test_owner")
    tea = Tea.objects.create(
        owner=owner, name="Private name", type=TeaType.objects.create(name="Test kind")
    )
    tasting = Tasting.objects.create(
        owner=owner,
        tea=tea,
        wheel=version,
        draft_id=uuid4(),
        notes="Private note",
        tracking=True,
        started_at=now(),
    )
    for index, pk in enumerate(ids, 1):
        group = ObservationGroup.objects.create(tasting=tasting, key=index)
        Pick.objects.create(group=group, node_id=pk, intensity=1)
    return tasting


def compensate(report, prior):
    correction = prior["evidence"]
    item = {
        "id": str(uuid4()),
        "subjects": prior["changes"]["after"],
        "outcome": "compensate",
        "approved": True,
        "survivor": None,
        "reviewer": correction["reviewer"],
        "rationale": "A later review found a mismatch.",
        "evidence": "Updated panel notes.",
        "supersedes": [prior["id"]],
        "reserve": [],
    }
    return batch(report, item)


def synthetic_pair(prefix="Test"):
    pair = []
    for scope, label in (("TeaWheel", "Here"), ("TeaRoom", "There")):
        placement = (
            Placement.objects.filter(
                composition_id=scope,
                family__isnull=False,
                members__isnull=False,
                ring="",
            )
            .order_by("pk")
            .first()
        )
        descriptor = SensoryDescriptor.objects.create(
            standalone=scope == "TeaWheel",
            seed=f"synthetic-{prefix}-{scope}",
            en=f"{prefix} {label}",
            ua=f"відгук {prefix} {label}",
            cs=f"vůně {prefix}",
        )
        FamilyMembership.objects.create(
            placement=placement,
            descriptor=descriptor,
            position=100 + placement.pk,
            labels={"en": f"{label} label"},
        )
        pair.append(str(descriptor.pk))
    return pair


class AuditTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")

    def test_inventory_and_candidates(self):
        with CaptureQueriesContext(connection) as captured:
            report = audited()
        self.assertLessEqual(len(captured), 24)
        self.assertEqual(report, audited())
        self.assertFalse(any("UPDATE " in row["sql"] for row in captured))
        for key, value in {
            "physical": 204,
            "active": 204,
            "canonical": 204,
            "historical_only": 0,
            "shared": 66,
            "aliases": 0,
            "collections": {"TeaWheel": 128, "TeaRoom": 142},
        }.items():
            self.assertEqual(report["summary"][key], value)
        entries = report["descriptors"]
        pairs = {
            frozenset(entries[pk]["seed"] for pk in entry["ids"])
            for entry in report["candidates"]
        }
        for seeds in (
            ("lime", "lime-fruit"),
            ("skin", "sample-15-2"),
            ("raw-earth", "sample-11-3"),
            ("muscat", "sample-9-2"),
        ):
            self.assertIn(frozenset(seeds), pairs)
        sandal = next(v for v in entries.values() if v["labels"]["en"] == "Sandal")
        self.assertIn("Sandalwood", {c["labels"].get("en") for c in sandal["contexts"]})
        self.assertFalse(DescriptorDecision.objects.exists())
        self.assertEqual(normalized("  A  O\u030c\n"), "a ǒ")
        self.assertNotEqual(normalized("kůže"), normalized("kuze"))

    def test_command_is_read_only_and_rejects_duplicate_fields(self):
        out = StringIO()
        call_command("review_descriptors", stdout=out)
        self.assertEqual(json.loads(out.getvalue()), audited())
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / "manifest.json"
            path.write_text('{"version":1,"version":2}')
            with self.assertRaises(CommandError):
                call_command("review_descriptors", "dry-run", str(path))
        self.assertFalse(DescriptorDecision.objects.exists())

    def test_archive_uses_frozen_captions_and_blocks_overlaps(self):
        version = WheelVersion.objects.get(edition__key="shino")
        group = version.root["children"][0]["children"][0]
        notes = [
            {"descriptor_id": row["id"], "ring": ""} for row in group["children"][:2]
        ]
        payload = {
            "schema": 1,
            "versions": [version.pk],
            "families": [{"members": notes, "ring": ""}],
        }
        source = MembershipArchive.objects.create(
            key="synthetic", payload=payload, digest=source_id(payload)
        )
        notes = source.payload["families"][0]["members"]
        pair = [n["descriptor_id"] for n in notes[:2]]
        scope = f"archive:{source.key}"

        def archived_label(report):
            entry = report["descriptors"][pair[0]]
            return next(c["labels"] for c in entry["contexts"] if c["scope"] == scope)

        report = audited(pair)
        candidate = next(c for c in report["candidates"] if set(c["ids"]) == set(pair))
        self.assertIn(scope, candidate["conflicts"])
        SensoryDescriptor.objects.filter(pk=pair[0]).update(en="New caption")
        self.assertEqual(archived_label(audited()), archived_label(report))

    def test_distinct_and_deferred_decisions(self):
        ids = dict(SensoryDescriptor.objects.values_list("seed", "pk"))
        lime = [str(ids[seed]) for seed in ("lime", "lime-fruit")]
        spice = [str(ids[seed]) for seed in ("muscat", "sample-9-2")]
        report = audited()
        preserve = decision(report, lime, "distinct")
        later = decision(report, spice, "defer")
        apply_review(batch(report, preserve, later))
        current = audited()
        self.assertEqual(len(current["decisions"]), 2)
        self.assertFalse(any(d["stale"] for d in current["decisions"]))
        self.assertFalse(SensoryDescriptor.objects.filter(canonical__isnull=False))
        with self.assertRaises(ValidationError):
            apply_review(batch(current, decision(current, lime)))
        SensoryDescriptor.objects.filter(pk=lime[0]).update(cs="Changed")
        self.assertEqual(sum(d["stale"] for d in audited()["decisions"]), 1)


class ReviewTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.pair = synthetic_pair()

    def test_reviewed_pair_preserves_occurrences_and_retries(self):
        first, second = self.pair
        report = audited()
        manifest = batch(report, decision(report, self.pair, reserve=[second]))
        preview = apply_review(manifest, apply=False)
        self.assertFalse(DescriptorDecision.objects.exists())
        versions = source_id([v.root for v in WheelVersion.objects.order_by("pk")])
        alias = SensoryDescriptor.objects.get(pk=second)
        editor = CatalogNode.objects.get(pk=second)
        result = apply_review(manifest)
        self.assertEqual(preview["changes"], result["changes"])
        self.assertTrue(apply_review(manifest)["replayed"])
        self.assertEqual(DescriptorDecision.objects.count(), 1)
        for key in (alias.key, alias.seed):
            self.assertEqual(
                resolve_descriptor(key=key), resolve_descriptor(identity=first)
            )
        summary = audited()["summary"]
        self.assertEqual(summary["canonical"], report["summary"]["canonical"] - 1)
        self.assertEqual(summary["physical"], report["summary"]["physical"])
        self.assertEqual(summary["active"], report["summary"]["active"])
        self.assertEqual(summary["active_canonical"], summary["active"] - 1)
        link = FamilyMembership.objects.get(source_descriptor_id=second)
        self.assertEqual(str(link.descriptor_id), first)
        self.assertEqual(link.labels, {"en": "There label", "ua": "відгук Test There"})
        self.assertEqual(
            catalog_labels(editor), catalog_labels(CatalogNode.objects.get(pk=second))
        )
        call_command("seed_wheel")
        self.assertEqual(
            source_id([v.root for v in WheelVersion.objects.order_by("pk")]), versions
        )
        self.assertFalse(audited()["decisions"][0]["stale"])
        command = dict(
            standalone=editor.standalone,
            parent_id=editor.parent_id,
            descriptor_type="aroma",
            labels=catalog_labels(editor),
        )
        repeat = CatalogNode(
            kind="leaf", parent=editor.parent, position=10, **command["labels"]
        )
        with self.assertRaisesMessage(ValidationError, "Reuse the reviewed descriptor"):
            publish(repeat, Head.objects.get(pk=1).current_id)
        with self.assertRaises(ValidationError):
            guard_unkeyed_creation(**command)
        guard_unkeyed_creation(
            **(command | {"labels": command["labels"] | {"ua": "Other"}})
        )
        SensoryDescriptor.objects.filter(pk=first).update(en="Changed")
        guard_unkeyed_creation(**command)

    def test_existing_link_and_new_assignment_have_distinct_wire_rules(self):
        first, second = self.pair
        report = audited()
        apply_review(batch(report, decision(report, self.pair)))
        existing = FamilyMembership.objects.get(source_descriptor_id=second)
        existing.position += 1
        existing.save()
        existing.refresh_from_db()
        self.assertEqual(str(existing.source_descriptor_id), second)
        self.assertTrue(existing.labels)
        other = SensoryDescriptor.objects.create(en="Other", ua="Інша", cs="Jiná")
        existing.descriptor = other
        existing.save(update_fields=["descriptor"])
        existing.refresh_from_db()
        self.assertIsNone(existing.source_descriptor_id)
        self.assertEqual(existing.labels, {})
        assignment = FamilyMembership.objects.create(
            descriptor_id=second, placement=existing.placement, position=800
        )
        assignment.refresh_from_db()
        self.assertEqual(str(assignment.descriptor_id), first)
        self.assertIsNone(assignment.source_descriptor_id)

    def test_stale_and_invalid_reviews_are_atomic(self):
        report = audited()
        original = decision(report, self.pair)
        for override in (
            {"approved": 1},
            {"survivor": str(uuid4())},
            {"subjects": []},
            {"reviewer": ""},
            {"arbitrary": 0},
            {"evidence": None},
            {"outcome": "keep"},
            {"supersedes": [str(uuid4())]},
        ):
            with self.subTest(override=override), self.assertRaises(ValidationError):
                apply_review(batch(report, original | override))
        with self.assertRaises(ValidationError):
            apply_review(batch(report, original, original | {"id": str(uuid4())}))
        link = FamilyMembership.objects.get(descriptor_id=self.pair[1])
        link.labels = {"en": "Later edit"}
        link.save()
        with self.assertRaises(ValidationError):
            apply_review(batch(report, original))
        self.assertFalse(DescriptorDecision.objects.exists())

    def test_last_write_rolls_back(self):
        report = audited()
        manifest = batch(report, decision(report, self.pair))
        with (
            patch.object(
                DescriptorDecision.objects, "bulk_create", side_effect=RuntimeError
            ),
            self.assertRaises(RuntimeError),
        ):
            apply_review(manifest)
        self.assertEqual(audited(), report)

    def test_nominated_duplicates_do_not_collapse_historical_or_hidden_work(self):
        first, second = self.pair
        member = FamilyMembership.objects.get(descriptor_id=second)
        x = SensoryDescriptor.objects.create(en="Other", ua="Інший", cs="Jiný")
        FamilyMembership.objects.create(
            placement=member.placement, descriptor=x, position=800, retired=True
        )
        ids = [str(x.pk), second]
        report = audited(ids)
        with self.assertRaisesMessage(ValidationError, "collection"):
            apply_review(batch(report, decision(report, ids)))
        another = (
            Placement.objects.filter(composition=member.placement.composition)
            .exclude(pk=member.placement_id)
            .first()
        )
        FamilyMembership.objects.filter(descriptor=x).update(placement=another)
        moved = audited(ids)
        with self.assertRaisesMessage(ValidationError, "collection"):
            apply_review(batch(moved, decision(moved, ids)))
        version = old_publication(*self.pair)
        report = audited()
        with self.assertRaisesMessage(ValidationError, "publication"):
            apply_review(batch(report, decision(report, self.pair)))
        self.assertEqual(len(version.root["children"]), 2)

    def test_operator_requires_actor_and_exact_retry(self):
        report = audited()
        request = batch(report, decision(report, self.pair))
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / "manifest.json"
            path.write_text(json.dumps(request))

            def command(mode, *args):
                out = StringIO()
                call_command("review_descriptors", mode, str(path), *args, stdout=out)
                return json.loads(out.getvalue())

            with self.assertRaises(CommandError):
                command("apply")
            preview = command("dry-run")
            self.assertFalse(DescriptorDecision.objects.exists())
            self.assertEqual(preview, command("apply", "--actor", "operator"))
            replay = command("apply", "--actor", "operator")
            self.assertTrue(replay["replayed"])
            self.assertEqual(replay["changes"], preview["changes"])
            request["decisions"][0]["reviewer"] = "Another"
            path.write_text(json.dumps(request))
            with self.assertRaises(CommandError):
                command("apply", "--actor", "operator")
        self.assertEqual(DescriptorDecision.objects.get().evidence["actor"], "operator")

    def test_declining_review_blocks_even_after_a_source_changes(self):
        report = audited()
        keep = decision(report, self.pair, "distinct")
        apply_review(batch(report, keep))
        SensoryDescriptor.objects.filter(pk=self.pair[1]).update(en="Changed")
        fresh = audited()
        merge = decision(fresh, self.pair)
        with self.assertRaisesMessage(ValidationError, "supersede"):
            apply_review(batch(fresh, merge))
        merge["supersedes"] = [keep["id"]]
        apply_review(batch(fresh, merge))
        changed = audited()
        records = {d["id"]: d for d in changed["decisions"]}
        self.assertTrue(records[keep["id"]]["superseded"])
        apply_review(compensate(changed, records[merge["id"]]))
        repaired = audited()
        with self.assertRaisesMessage(ValidationError, "supersede"):
            apply_review(batch(repaired, decision(repaired, self.pair)))

    def test_alias_group_requires_explicit_review_and_flattens(self):
        initial = audited()
        apply_review(batch(initial, decision(initial, self.pair)))
        first, second = self.pair
        survivor = SensoryDescriptor.objects.create(
            en="Nominated", ua="Інша", cs="Jiná", standalone=True
        )
        third = str(survivor.pk)
        fresh = audited((second, third))
        new = decision(fresh, [third, first])
        without_alias = [row for row in new["subjects"] if row["id"] != second]
        for conflict in ({"survivor": second}, {"subjects": without_alias}):
            with self.assertRaises(ValidationError):
                apply_review(batch(fresh, new | conflict))
        apply_review(batch(fresh, new))
        self.assertEqual(resolve_descriptor(identity=first), survivor)
        self.assertEqual(resolve_descriptor(identity=second), survivor)
        self.assertEqual(
            {
                str(link.source_descriptor_id)
                for link in FamilyMembership.objects.filter(descriptor=survivor)
            },
            set(self.pair),
        )

    def test_explicit_correction_restores_exact_prior_links(self):
        report = audited()
        apply_review(batch(report, decision(report, self.pair)))
        changed = audited()
        correction = compensate(changed, changed["decisions"][0])
        apply_review(correction, apply=False)
        apply_review(correction)
        repaired = audited()
        self.assertEqual(report["descriptors"], repaired["descriptors"])
        self.assertEqual(report["publications"], repaired["publications"])
        self.assertEqual(len(repaired["decisions"]), 2)

    def test_correction_refuses_dependent_edit(self):
        report = audited()
        apply_review(batch(report, decision(report, self.pair)))
        FamilyMembership.objects.filter(source_descriptor_id=self.pair[1]).update(
            position=870
        )
        fresh = audited()
        prior = fresh["decisions"][0]
        self.assertTrue(prior["stale"])
        correction = compensate(fresh, prior)
        with self.assertRaises(ValidationError):
            apply_review(correction)
        self.assertEqual(DescriptorDecision.objects.count(), 1)

    def test_correction_refuses_dependent_review(self):
        report = audited()
        apply_review(batch(report, decision(report, self.pair)))
        first, _ = self.pair
        other = SensoryDescriptor.objects.create(en="Other", ua="Інша", cs="Jiná")
        pair = [first, str(other.pk)]
        changed = audited(pair)
        apply_review(batch(changed, decision(changed, pair, "distinct")))
        fresh = audited()
        prior = next(d for d in fresh["decisions"] if d["outcome"] == "merge")
        with self.assertRaisesMessage(ValidationError, "later decision"):
            apply_review(compensate(fresh, prior))

    def test_refuse_different_or_unverified_type(self):
        for changed in (
            {"descriptor_type": "texture"},
            {"descriptor_type": "aroma", "provisional": True},
            {"retired": True, "provisional": False},
        ):
            SensoryDescriptor.objects.filter(pk=self.pair[1]).update(**changed)
            report = audited()
            with self.subTest(changed=changed), self.assertRaises(ValidationError):
                apply_review(batch(report, decision(report, self.pair)))
        self.assertFalse(DescriptorDecision.objects.exists())

    def test_draft_conflicts_and_unplaced_nominations(self):
        first, second = self.pair
        draft = Placement.objects.create(
            family=Family.objects.create(en="Draft", ua="Коло", cs="Nezveřejněné")
        )
        for index, pk in enumerate((first, second)):
            FamilyMembership.objects.create(
                placement=draft, descriptor_id=pk, position=index
            )
        report = audited()
        with self.assertRaisesMessage(ValidationError, "draft"):
            apply_review(batch(report, decision(report, self.pair)))
        other = SensoryDescriptor.objects.create(en="Other", ua="Інший", cs="Jiný")
        nomination = [first, str(other.pk)]
        nominated = audited(nomination)
        self.assertEqual(nominated["source_digest"], audited()["source_digest"])
        item = decision(nominated, nomination, "defer")
        apply_review(batch(nominated, item))
        self.assertTrue(
            any(item["id"] in c["decisions"] for c in audited()["candidates"])
        )

    def test_pin_mismatch_is_rejected(self):
        first, second = self.pair
        version = old_publication(first)
        save_old_picks(version, second)
        with self.assertRaisesMessage(ValidationError, "broken pin"):
            audited()

    def test_private_cross_group_collisions_use_only_counts(self):
        first, second = self.pair
        version = old_publication(first, second)
        record = save_old_picks(version, first, second, second)
        record.deleted_at = now()
        record.save()
        with self.assertNumQueries(2):
            pins, pairs = descriptor_usage()
        self.assertEqual(pairs, {tuple(sorted(self.pair)): 1})
        self.assertEqual(pins, [(version.pk, pk, 1) for pk in sorted(self.pair)])
        report = audited()
        encoded = json.dumps(report)
        for private in (
            str(record.draft_id),
            str(record.share_revision),
            record.notes,
            record.owner.username,
            record.tea.name,
        ):
            self.assertNotIn(private, encoded)
        with self.assertRaisesMessage(ValidationError, "1 saved tasting"):
            apply_review(batch(report, decision(report, self.pair)))
        self.assertEqual(Pick.objects.count(), 3)


class ConcurrentReviewTests(ContentionCase):
    def setUp(self):
        call_command("seed_wheel")
        self.pair = synthetic_pair()

    def submit(self, operation, *args):
        return operation(*args)

    def test_same_batch_waits_then_reuses_record(self):
        report = audited()
        request = batch(report, decision(report, self.pair))
        result, retry = self.compete((apply_review, request), (apply_review, request))
        self.assertFalse(result["replayed"])
        self.assertTrue(retry["replayed"])
        self.assertEqual(result["changes"], retry["changes"])
        self.assertEqual(DescriptorDecision.objects.count(), 1)

    def test_old_draft_persists_its_published_id(self):
        version = old_publication(self.pair[1])
        report = audited()
        request = batch(report, decision(report, self.pair))
        result, tasting = self.compete(
            (apply_review, request), (save_old_picks, version, self.pair[1])
        )
        self.assertFalse(result["replayed"])
        pick = Pick.objects.get(group__tasting=tasting)
        self.assertEqual(str(pick.node_id), self.pair[1])
        self.assertEqual(str(pick.node.canonical_id), self.pair[0])
        self.assertEqual(audited()["descriptors"][self.pair[1]]["uses"], 1)
