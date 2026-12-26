"""Observe mixed-version writes waiting on real PostgreSQL locks."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from time import monotonic, sleep

from django.contrib.auth.models import User
from django.db import connection, connections, transaction
from django.test import TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload

TASTINGS = "/api/v2/tastings/"
ORDERS = ((TASTINGS_URL, TASTINGS), (TASTINGS, TASTINGS_URL))


class MixedVersionTests(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")

    def submit(self, path, body=None, method="post", headers=None):
        client = APIClient()
        client.force_authenticate(self.owner)
        return getattr(client, method)(path, body, format="json", **(headers or {}))

    def compete(self, first, second, *, rollback=False):
        ready = Barrier(2, timeout=10)
        worker = []

        def wait_for_first():
            try:
                with transaction.atomic(), connection.cursor() as cursor:
                    cursor.execute("SET LOCAL statement_timeout = '10s'")
                    cursor.execute("SELECT pg_backend_pid()")
                    worker.append(cursor.fetchone()[0])
                    ready.wait()
                    return self.submit(*second)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic(), connection.cursor() as cursor:
                result = self.submit(*first)
                pending = pool.submit(wait_for_first)
                ready.wait()
                deadline = monotonic() + 5
                while monotonic() < deadline:
                    cursor.execute(
                        "SELECT pg_backend_pid() = ANY(pg_blocking_pids(%s))", worker
                    )
                    if cursor.fetchone()[0]:
                        break
                    if pending.done():
                        pending.result()
                        self.fail("Second writer did not wait for the first")
                    sleep(0.01)
                else:
                    self.fail("Expected contention on the selected row")
                if rollback:
                    transaction.set_rollback(True)
            return result, pending.result(timeout=15)

    def test_exact_and_changed_submissions_share_the_owner_lock(self):
        count = 0
        for first, second in ORDERS:
            for changed in (False, True):
                with self.subTest(first=first, changed=changed):
                    body = payload()
                    retry = body | {"rating": 5} if changed else body
                    created, other = self.compete((first, body), (second, retry))
                    self.assertEqual(created.status_code, 201)
                    self.assertEqual(other.status_code, 409 if changed else 200)
                    if not changed:
                        self.assertEqual(other.json(), created.json())
                        self.assertNotIn("Location", other)
                    elif second == TASTINGS:
                        self.assertEqual(
                            other.json()["type"],
                            "urn:tea-taster:problem:draft-conflict",
                        )
                    count += 1
                    self.assertEqual(Tea.objects.count(), count)
                    self.assertEqual(Tasting.objects.count(), count)
                    self.assertEqual(ObservationGroup.objects.count(), 2 * count)
                    self.assertEqual(Pick.objects.count(), 2 * count)

    def test_waiter_creates_once_after_inline_save_rolls_back(self):
        for count, (first, second) in enumerate(ORDERS, start=1):
            body = payload()
            aborted, created = self.compete(
                (first, body), (second, body), rollback=True
            )
            self.assertEqual((aborted.status_code, created.status_code), (201, 201))
            self.assertNotEqual(aborted.json()["id"], created.json()["id"])
            self.assertEqual(self.submit(first, body).json(), created.json())
            self.assertEqual(Tea.objects.count(), count)
            self.assertEqual(Tasting.objects.count(), count)
            self.assertEqual(ObservationGroup.objects.count(), 2 * count)

    def test_archived_tea_replay_and_overlapping_purge(self):
        for count, (first, second) in enumerate(ORDERS, start=1):
            body = payload()
            tea = Tea.objects.create(
                owner=self.owner, name="Test", type_id=body.pop("inline")["type"]
            )
            body["tea"] = tea.pk
            receipt = self.submit(first, body).json()
            tea.archived_at = now()
            tea.save()
            for replay in self.compete((first, body), (second, body)):
                self.assertEqual(replay.status_code, 200)
                self.assertEqual(replay.json(), receipt)
            pk = receipt["id"]
            self.assertEqual(self.submit(f"{TASTINGS_URL}{pk}/trash/").status_code, 204)
            version = Tasting.objects.get(pk=pk).entry_version
            proof = {"ids": [pk], "entry_versions": {str(pk): str(version)}}
            purge = ("/api/v1/trash/empty/", proof)
            retry = (TASTINGS, body)
            if first == TASTINGS_URL:
                purged, replayed = self.compete(purge, retry)
            else:
                replayed, purged = self.compete(retry, purge)
            self.assertEqual((purged.status_code, replayed.status_code), (204, 200))
            self.assertEqual(replayed.json(), receipt)
            self.assertEqual(PurgedReceipt.objects.get(tasting_id=pk).owner, self.owner)
            self.assertFalse(Tasting.objects.exists())
            self.assertEqual(Tea.objects.count(), count)

    def test_v1_corrections_invalidate_v2_proof_in_commit_order(self):
        for first, second in ORDERS:
            pk = self.submit(first, payload()).json()["id"]
            current = self.submit(f"{TASTINGS}{pk}/", method="get")
            proof = {"HTTP_IF_MATCH": current["ETag"]}

            changes = [
                (
                    f"{route}{pk}/",
                    {"rating": rating},
                    "patch",
                    proof if route == TASTINGS else {},
                )
                for route, rating in ((first, 4), (second, 5))
            ]
            applied, contender = self.compete(*changes)
            self.assertEqual(applied.status_code, 200)
            self.assertEqual(contender.status_code, 412 if second == TASTINGS else 200)
            self.assertEqual(
                Tasting.objects.get(pk=pk).rating, 4 if second == TASTINGS else 5
            )
