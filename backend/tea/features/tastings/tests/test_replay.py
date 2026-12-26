from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.contrib.auth.models import User
from django.db import connections
from django.test import TestCase, TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class ReplayTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def send(self, body):
        return self.client.post(TASTINGS_URL, body, format="json")

    def test_only_a_fresh_save_points_to_the_detail(self):
        body = payload()
        created = self.send(body)
        location = f"{TASTINGS_URL}{created.json()['id']}/"
        self.assertEqual(created.get("Location"), location)
        self.assertEqual(self.client.get(location).status_code, 200)
        self.assertNotIn("Location", self.send(body))

    def purge(self, receipt):
        pk = receipt["id"]
        path = f"{TASTINGS_URL}{pk}/"
        self.assertEqual(self.client.post(path + "trash/").status_code, 204)
        item = self.client.get("/api/v1/trash/").json()["results"][0]
        version = item["entry_version"]
        confirmation = {"ids": [pk], "entry_versions": {str(pk): version}}
        purge = self.client.post("/api/v1/trash/empty/", confirmation, format="json")
        self.assertEqual(purge.status_code, 204)
        self.assertEqual(self.client.get(path).status_code, 404)

    def test_replay_after_purge_returns_the_original_receipt(self):
        body = payload()
        receipt = self.send(body).json()
        fingerprint = Tasting.objects.get().fingerprint
        self.purge(receipt)
        stored = PurgedReceipt.objects.get(owner=self.owner)
        self.assertEqual(stored.fingerprint, fingerprint)
        self.assertEqual(stored.tasting_id, receipt["id"])
        self.assertEqual(str(stored.draft_id), body["draft_id"])
        replay = self.send(body)
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), receipt)
        self.assertNotIn("Location", replay)
        self.assertEqual(self.send(body | {"groups": []}).status_code, 409)
        self.assertEqual(Tea.objects.count(), 1)
        for model in (Tasting, ObservationGroup, Pick):
            self.assertFalse(model.objects.exists())
        self.client.force_authenticate(User.objects.create_user("other"))
        other = self.send(body | {"rating": 4})
        self.assertEqual(other.status_code, 201)
        self.assertNotEqual(other.json()["id"], receipt["id"])

    def test_purged_receipt_skips_validation_of_archived_tea(self):
        body = payload()
        tea = Tea.objects.create(
            name="Tea", owner=self.owner, type_id=body.pop("inline")["type"]
        )
        body["tea"] = tea.pk
        receipt = self.send(body).json()
        self.purge(receipt)
        tea.archived_at = now()
        tea.save()
        replay = self.send(body)
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), receipt)
        self.assertEqual(self.send(body | {"rating": 4}).status_code, 409)
        self.assertFalse(Tasting.objects.exists())
        self.assertEqual(Tea.objects.count(), 1)

    def test_existing_tea_replays_after_archive_and_trash(self):
        body = payload()
        tea = Tea.objects.create(
            name="Tea", owner=self.owner, type=TeaType.objects.first()
        )
        del body["inline"]
        body["tea"] = tea.pk
        created = self.send(body)
        self.assertEqual(created.status_code, 201)
        receipt = {"id": Tasting.objects.get().pk, "draft_id": body["draft_id"]}
        self.assertEqual(created.json(), receipt)
        tea.archived_at = now()
        tea.save()
        replay = self.send(body)
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), receipt)
        path = f"{TASTINGS_URL}{receipt['id']}/trash/"
        self.assertEqual(self.client.post(path).status_code, 204)
        replay = self.send(body)
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), receipt)
        self.assertIsNotNone(Tasting.objects.get().deleted_at)

    def test_retry_after_a_lost_receipt(self):
        body = payload()
        self.send(body)
        replay = self.send(dict(reversed(body.items())))
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(
            replay.json(),
            {"id": Tasting.objects.get().pk, "draft_id": body["draft_id"]},
        )
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(ObservationGroup.objects.count(), 2)
        self.assertEqual(Pick.objects.count(), 2)

    def test_invalid_changes_conflict_before_submission_validation(self):
        body = payload()
        self.assertEqual(self.send(body).status_code, 201)
        for changes in ({"rating": 0}, {"groups": []}, {"extra": True}, {"notes": ""}):
            with self.subTest(changes=changes):
                response = self.send(body | changes)
                self.assertEqual(response.status_code, 409)
                self.assertEqual(
                    response.json(),
                    {"detail": "Draft already saved with different content"},
                )
        self.assertEqual(Tasting.objects.count(), 1)

    def test_two_owners_can_save_the_same_draft(self):
        body = payload()
        original = self.send(body)
        other = User.objects.create_user("other")
        self.client.force_authenticate(other)
        created = self.send(body | {"rating": 3})
        self.assertEqual(created.status_code, 201)
        self.assertNotEqual(created.json()["id"], original.json()["id"])
        self.assertEqual(created.json()["draft_id"], original.json()["draft_id"])
        self.assertEqual(Tasting.objects.filter(owner=other).count(), 1)
        self.assertEqual(Tea.objects.count(), 2)

    def test_uuid_parsing_and_raw_fingerprint_are_distinct(self):
        body = payload() | {"draft_id": True}
        created = self.send(body)
        self.assertEqual(created.status_code, 201)
        self.assertEqual(
            created.json()["draft_id"], "00000000-0000-0000-0000-000000000001"
        )
        self.assertEqual(self.send(body | {"draft_id": 1}).status_code, 409)

    def test_patch_checks_ownership_before_parsing_the_body(self):
        path = f"{TASTINGS_URL}{self.send(payload()).json()['id']}/"
        self.client.force_authenticate(User.objects.create_user("foreign"))
        response = self.client.patch(path, "{", content_type="application/json")
        self.assertEqual(response.status_code, 404)


class ConcurrentReplayTests(TransactionTestCase):
    def test_identical_receipts_from_separate_connections(self):
        owner = User.objects.create_user("test")
        body = payload()
        ready = Barrier(2, timeout=10)

        def submit():
            try:
                client = APIClient()
                client.force_authenticate(owner)
                ready.wait()
                response = client.post(TASTINGS_URL, body, format="json")
                return response.status_code, response.json()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            jobs = [pool.submit(submit) for _ in range(2)]
            first, second = sorted(job.result() for job in jobs)
        self.assertEqual((first[0], second[0]), (200, 201))
        self.assertEqual(first[1], second[1])
        self.assertEqual(
            first[1], {"id": Tasting.objects.get().pk, "draft_id": body["draft_id"]}
        )
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(ObservationGroup.objects.count(), 2)
        self.assertEqual(Pick.objects.count(), 2)
