"""Protect editable sources that disappear from the published tree."""

from copy import deepcopy
from unittest.mock import patch
from uuid import uuid4

from django.apps import apps
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import SimpleTestCase, TestCase

from ..seeding.reconciliation import (
    ARCHIVE,
    archive_minimalist,
    plan_sources,
    stock_payload,
)
from ..snapshots import source_id


def entry(pk, *, standalone=False, parent=None, position=0, retired=False):
    return {
        "id": pk,
        "color": "",
        "ring": "",
        "standalone": standalone,
        "position": position,
        "retired": retired,
        "parent_id": parent,
    }


def link(pk, family, descriptor, position=0):
    return dict(
        id=pk,
        family_id=family,
        aroma_id=descriptor,
        labels={"cs": "Zeleň"},
        position=position,
    )


class SourceTests(SimpleTestCase):
    def test_pruned_work_and_root_members(self):
        plan = plan_sources(
            [entry(1, retired=True), entry(2, parent=1), entry(3, standalone=True)],
            [entry(4, parent=2), entry(5, position=1), entry(6, standalone=True)],
            [],
            [link(10, 3, 6)],
        )
        self.assertTrue(plan.groups[1]["retired"])
        self.assertEqual(plan.parents[2], 1)
        self.assertIsNone(plan.groups[3]["composition_id"])
        self.assertEqual(plan.groups[None]["composition_id"], "TeaRoom")
        self.assertEqual(plan.members[None][0]["descriptor_id"], 5)
        self.assertEqual(plan.members[2][0]["descriptor_id"], 4)
        self.assertEqual(plan.members[3][0]["id"], 10)
        self.assertEqual(plan.members[3][0]["labels"], {"cs": "Zeleň"})

    def test_two_uses_of_a_descriptor(self):
        placement = dict(
            id=90, family_id=2, composition_id="TeaWheel", position=5, parent_id=None
        )
        plan = plan_sources(
            [entry(1), entry(2, standalone=True)],
            [entry(4, parent=1)],
            [placement],
            [link(10, 1, 4), link(11, 2, 4)],
        )
        self.assertEqual(plan.groups[2]["id"], 90)
        self.assertEqual(plan.members[1][0]["id"], 10)
        self.assertEqual(plan.members[2][0]["id"], 11)
        self.assertNotIn(None, plan.groups)

    def test_unresolved_sources_stop(self):
        cases = [
            ([entry(1)], [entry(2)], [], []),
            ([entry(1, parent=2), entry(2, parent=1)], [], [], []),
            ([entry(1, parent=99)], [], [], []),
            ([entry(1)], [entry(2, parent=1)], [], [link(3, 1, 2, 4)]),
            ([entry(1)], [entry(2, standalone=True)], [], [link(3, 1, 2)]),
            ([entry(1, standalone=True)], [], [], [link(1, 1, 8)]),
            ([entry(1)], [entry(2, parent=1)], [], [link(3, 1, 2)] * 2),
            ([entry(1), entry(2, parent=1)], [entry(3, parent=1)], [], []),
        ]
        for case in cases:
            with self.subTest(case=case), self.assertRaises(ValidationError):
                plan_sources(*case)


class ProvenanceTests(TestCase):
    def test_edit_preserves_the_whole_draft(self):
        with patch("tea.features.wheels.seeding.reconciliation.archive_minimalist"):
            call_command("seed_wheel")
        drafts = apps.get_model("tea", "Placement").objects.filter(
            family__seed__startswith="minimal-family-", composition=None
        )
        members = apps.get_model("tea", "FamilyMembership").objects.filter(
            placement__in=drafts
        )
        first = members.order_by("pk").first()
        members.filter(pk=first.pk).update(labels={"ua": "Редакція"})
        self.assertIsNone(archive_minimalist(apps))
        self.assertFalse(apps.get_model("tea", "MembershipArchive").objects.exists())
        self.assertEqual(drafts.count(), 16)
        self.assertEqual(members.count(), 144)
        self.assertEqual(members.get(pk=first.pk).labels, {"ua": "Редакція"})

    def test_archive_has_complete_provenance(self):
        call_command("seed_wheel")
        archive = apps.get_model("tea", "MembershipArchive").objects.get(key=ARCHIVE)
        self.assertEqual(source_id(archive.payload), archive.digest)
        families = archive.payload["families"]
        self.assertEqual(len(families), 16)
        members = [m for f in families for m in f["members"]]
        self.assertEqual(len({m["id"] for m in members}), 144)
        self.assertEqual(len({m["descriptor_id"] for m in members}), 144)
        self.assertTrue(archive.payload["versions"])
        self.assertEqual(archive_minimalist(apps), archive.payload)
        self.assertFalse(
            apps.get_model("tea", "Placement")
            .objects.filter(family__seed__startswith="minimal-family-")
            .exists()
        )
        descriptors = {
            str(row["id"]): row
            for row in apps.get_model("tea", "SensoryDescriptor").objects.values()
        }
        original = stock_payload(apps, families, descriptors)
        self.assertEqual(original, archive.payload)
        for field, value in (
            ("labels", {"cs": "Edited"}),
            ("position", 8),
            ("key", "descriptor:custom"),
        ):
            edited = deepcopy(families)
            edited[0]["members"][0][field] = value
            self.assertIsNone(stock_payload(apps, edited, descriptors))
        # A perfect seed match still needs matching historical UUIDs.
        edited = deepcopy(families)
        edited[0]["id"] = str(uuid4())
        self.assertIsNone(stock_payload(apps, edited, descriptors))

        # Earlier installs supplemented every shared note in Czech.
        shared = [
            m for m in members if not descriptors[m["descriptor_id"]]["standalone"]
        ]
        for member in shared:
            row = descriptors[member["descriptor_id"]]
            member["labels"].setdefault("cs", row["cs"])
        self.assertIsNotNone(stock_payload(apps, families, descriptors))
        equal = [
            item
            for item in shared
            if item["labels"]["cs"] == descriptors[item["descriptor_id"]]["cs"]
        ]
        del equal[0]["labels"]["cs"]
        self.assertIsNone(stock_payload(apps, families, descriptors))
