from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.contrib.auth.models import User
from django.db import connections
from django.test import TestCase, TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class ReplayTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def send(self, body):
        return self.client.post(TASTINGS_URL, body, format="json")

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
