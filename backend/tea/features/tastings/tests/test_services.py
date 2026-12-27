import hashlib
import json
from unittest.mock import Mock, patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils.timezone import now

from tea.features.collection.models import Tea
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.tests.fixtures import payload

from ..exceptions import DraftConflictError, TastingInputError
from ..serializers import parse_draft_id, parse_submission
from ..services import correct_metadata, locked_tastings, save_tasting


class ServiceTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.body = payload()

    def save(self, body, validator=parse_submission):
        return save_tasting(
            self.owner.pk,
            body,
            parse_draft_id=parse_draft_id,
            parse_submission=validator,
        )

    def test_original_fingerprint_and_replay_order(self):
        created = self.save(self.body)
        self.assertTrue(created.created)
        raw = json.dumps(self.body, sort_keys=True, separators=(",", ":")).encode()
        stored = Tasting.objects.get(pk=created.id)
        self.assertEqual(stored.fingerprint, hashlib.sha256(raw).hexdigest())
        unused = Mock(side_effect=AssertionError)
        replay = self.save(self.body, unused)
        self.assertFalse(replay.created)
        self.assertEqual(replay.id, created.id)
        self.assertEqual(replay.draft_id, created.draft_id)
        with self.assertRaises(DraftConflictError):
            self.save(self.body | {"groups": []}, unused)
        unused.assert_not_called()

    def test_inline_and_existing_tea_with_sparse_strengths(self):
        group = self.body["groups"][0]
        group["intensities"] = {group["picks"][0]: 5}
        initial = Tasting.objects.get(pk=self.save(self.body).id)
        self.assertEqual(initial.wheel_id, self.body["wheel"])
        self.assertEqual(list(initial.groups.values_list("key", flat=True)), [1, 5])
        self.assertEqual(
            list(Pick.objects.order_by("pk").values_list("intensity", flat=True)),
            [5, None],
        )
        body = payload()
        del body["inline"]
        body["tea"] = initial.tea_id
        existing = self.save(body)
        self.assertEqual(Tasting.objects.get(pk=existing.id).tea_id, initial.tea_id)
        self.assertEqual(Tea.objects.count(), 1)

    def test_failed_second_group_rolls_back_first_group_and_tea(self):
        original = Pick.objects.bulk_create

        def fail_second(picks):
            if picks[0].group.key == 5:
                raise RuntimeError("pick failure")
            return original(picks)

        with patch.object(
            Pick.objects, "bulk_create", side_effect=fail_second
        ) as write:
            with self.assertRaisesMessage(RuntimeError, "pick failure"):
                self.save(self.body)
        self.assertEqual(write.call_count, 2)
        for model in (Tea, Tasting, ObservationGroup, Pick):
            self.assertFalse(model.objects.exists())

    def test_invalid_corrections_roll_back_earlier_measurements(self):
        record = Tasting.objects.get(pk=self.save(self.body).id)
        initial = list(Pick.objects.values())
        for invalid in (
            {"number": 1, "temperature": 90},
            {"number": 2, "temperature": 90},
            {"number": 5},
        ):
            changes = {
                "groups": [{"number": 1, "temperature": 81}, invalid],
                "rating": 4,
            }
            with (
                self.assertRaises(TastingInputError),
                locked_tastings(self.owner) as rows,
            ):
                correct_metadata(rows.get(pk=record.pk), changes)
            self.assertEqual(record.groups.get(key=1).temperature, 82)
            self.assertIsNone(Tasting.objects.get().rating)
        with locked_tastings(self.owner) as rows:
            correct_metadata(
                rows.get(), {"groups": [{"number": 5, "temperature": None}]}
            )
        self.assertEqual(record.groups.get(key=1).temperature, 82)
        self.assertIsNone(record.groups.get(key=5).temperature)
        self.assertEqual(Tasting.objects.get().started_at, record.started_at)
        self.assertEqual(list(Pick.objects.values()), initial)

    def test_replays_skip_submission_parsing_after_archive_or_trash(self):
        tea = Tea.objects.create(
            name="Tea", owner=self.owner, type_id=self.body.pop("inline")["type"]
        )
        self.body["tea"] = tea.pk
        row = Tasting.objects.get(pk=self.save(self.body).id)
        unused = Mock(side_effect=AssertionError("replay parsed as a new submission"))
        tea.archived_at = now()
        tea.save()
        for trashed in (False, True):
            with self.subTest(trashed=trashed):
                if trashed:
                    row.deleted_at = now()
                    row.entry_version = uuid4()
                    row.save()
                replay = self.save(self.body, unused)
                self.assertFalse(replay.created)
                self.assertEqual(replay.id, row.pk)
                self.assertEqual(replay.draft_id, row.draft_id)
                for change in ({"rating": 4}, {"groups": []}):
                    with self.assertRaises(DraftConflictError):
                        self.save(self.body | change, unused)
                stored = Tasting.objects.get()
                self.assertEqual(stored.deleted_at, row.deleted_at)
                self.assertEqual(stored.fingerprint, row.fingerprint)
                self.assertIsNone(stored.rating)
        unused.assert_not_called()
