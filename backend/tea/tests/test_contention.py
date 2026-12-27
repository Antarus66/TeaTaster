"""Exercise PostgreSQL row contention in both transaction orders."""

from concurrent.futures import ThreadPoolExecutor
from queue import Queue
from time import monotonic, sleep

from django.contrib.auth.models import User
from django.db import connection, connections, transaction
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class ContentionTests(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")

    def send(self, path, body=None, headers=None):
        client = APIClient()
        client.force_authenticate(self.owner)
        return client.post(path, body, format="json", **(headers or {}))

    def issue(self, pk):
        path = f"{TASTINGS_URL}{pk}/share/"
        client = APIClient()
        client.force_authenticate(self.owner)
        return path, None, {"HTTP_IF_MATCH": client.get(path)["ETag"]}

    def purge(self, pk):
        version = str(Tasting.objects.get(pk=pk).entry_version)
        return "/api/v1/trash/empty/", {
            "ids": [pk],
            "entry_versions": {str(pk): version},
        }

    def test_retry_and_purge(self):
        for purge_first in (True, False):
            with self.subTest(purge_first=purge_first):
                request = (TASTINGS_URL, payload())
                receipt = self.send(*request).json()
                pk = receipt["id"]
                self.assertEqual(
                    self.send(f"{TASTINGS_URL}{pk}/trash/").status_code, 204
                )
                teas = Tea.objects.count()
                if purge_first:
                    purged, retry = self.contend(self.purge(pk), request)
                else:
                    retry, purged = self.contend(request, self.purge(pk))
                self.assertEqual((retry.status_code, purged.status_code), (200, 204))
                self.assertEqual(retry.json(), receipt)
                self.assertEqual(Tea.objects.count(), teas)
                self.assertFalse(Tasting.objects.exists())

    def contender(self, started, request):
        try:
            with transaction.atomic():
                with connection.cursor() as cursor:
                    cursor.execute("SET LOCAL statement_timeout = '10s'")
                    cursor.execute("SELECT pg_backend_pid()")
                    started.put(cursor.fetchone()[0])
                return self.send(*request)
        finally:
            connections.close_all()

    def confirm_blocked(self, pid, future):
        deadline = monotonic() + 5
        with connection.cursor() as cursor:
            while monotonic() < deadline:
                cursor.execute(
                    "SELECT pg_backend_pid() = ANY(pg_blocking_pids(%s))", [pid]
                )
                if cursor.fetchone()[0]:
                    return
                if future.done():
                    future.result()
                    self.fail("Concurrent write finished without waiting")
                sleep(0.01)
        self.fail("No row contention observed before the deadline")

    def contend(self, first, second):
        started = Queue()
        with ThreadPoolExecutor(max_workers=1) as pool:
            # Retain row locks until the other connection waits.
            with transaction.atomic():
                result = self.send(*first)
                future = pool.submit(self.contender, started, second)
                self.confirm_blocked(started.get(timeout=5), future)
            return result, future.result(timeout=15)

    def test_identical_saves(self):
        request = (TASTINGS_URL, payload())
        created, replay = self.contend(request, request)
        self.assertEqual((created.status_code, replay.status_code), (201, 200))
        self.assertEqual(created.json(), replay.json())
        self.assertEqual(created.json()["id"], Tasting.objects.get().pk)
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(ObservationGroup.objects.count(), 2)
        self.assertEqual(Pick.objects.count(), 2)

    def test_two_issues(self):
        pk = self.send(TASTINGS_URL, payload()).json()["id"]
        request = self.issue(pk)
        issued, again = self.contend(request, request)
        self.assertEqual((issued.status_code, again.status_code), (200, 412))
        self.assertEqual(self.send(*self.issue(pk)).json(), issued.json())
        self.assertEqual(
            issued.json()["path"], "/share/" + ShareLink.objects.get().token
        )

    def test_issue_and_trash(self):
        for issue_first in (True, False):
            with self.subTest(issue_first=issue_first):
                pk = self.send(TASTINGS_URL, payload()).json()["id"]
                base = f"{TASTINGS_URL}{pk}/"
                issue, trash = self.issue(pk), (base + "trash/",)
                if issue_first:
                    issued, trashed = self.contend(issue, trash)
                else:
                    trashed, issued = self.contend(trash, issue)
                self.assertEqual(issued.status_code, 200 if issue_first else 404)
                self.assertEqual(trashed.status_code, 204)
                self.assertIsNotNone(Tasting.objects.get(pk=pk).deleted_at)
                self.assertEqual(self.send(base + "restore/").status_code, 204)
                self.assertFalse(ShareLink.objects.exists())
                if issue_first:
                    token = issued.json()["path"].split("/")[-1]
                    public = APIClient().get(f"/api/v1/public/tastings/{token}/")
                    self.assertEqual(public.status_code, 404)

    def test_restore_and_purge(self):
        for restore_first in (True, False):
            with self.subTest(restore_first=restore_first):
                pk = self.send(TASTINGS_URL, payload()).json()["id"]
                base = f"{TASTINGS_URL}{pk}/"
                self.assertEqual(self.send(base + "trash/").status_code, 204)
                restore = (base + "restore/",)
                purge = self.purge(pk)
                if restore_first:
                    restored, purged = self.contend(restore, purge)
                else:
                    purged, restored = self.contend(purge, restore)
                self.assertEqual(restored.status_code, 204 if restore_first else 404)
                self.assertEqual(purged.status_code, 204)
                self.assertEqual(Tasting.objects.filter(pk=pk).exists(), restore_first)
                self.assertFalse(
                    Tasting.objects.filter(deleted_at__isnull=False).exists()
                )
                expected = 2 if restore_first else 0
                self.assertEqual(
                    ObservationGroup.objects.filter(tasting_id=pk).count(), expected
                )
                self.assertEqual(
                    Pick.objects.filter(group__tasting_id=pk).count(), expected
                )
        self.assertEqual(Tea.objects.count(), 2)
        self.assertEqual(Tasting.objects.count(), 1)
