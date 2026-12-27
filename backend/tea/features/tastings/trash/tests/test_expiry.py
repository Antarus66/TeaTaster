from concurrent.futures import ThreadPoolExecutor
from copy import copy
from datetime import timedelta
from io import StringIO
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connections, transaction
from django.test import TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.retention.models import RemovalEvent
from tea.features.tastings.models import ObservationGroup, PurgedReceipt, Tasting
from tea.features.tastings.trash import services
from tea.tests.fixtures import payload

URL = "/api/v2/tastings/"


class ExpiryTests(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.body = payload()
        self.saved = self.client.post(URL, self.body, format="json").json()
        self.row = Tasting.objects.get()
        self.state = f"{URL}{self.row.pk}/state/"
        self.instant = now()
        self.cutoff = self.instant - timedelta(days=30)
        for timer in (
            patch.object(services, "now", return_value=self.instant),
            patch(
                "tea.features.retention.services.policy.activation",
                return_value=self.cutoff,
            ),
        ):
            timer.start()
            self.addCleanup(timer.stop)

    def trash(self):
        self.row.deleted_at = self.cutoff
        self.row.entry_version = uuid4()
        self.row.save()

    def run_job(self, mode, count):
        output = StringIO()
        call_command("expire_trash", mode, stdout=output)
        self.assertEqual(output.getvalue(), f"{count}\n")

    def test_deadline_and_receipts(self):
        self.run_job("--apply", 0)
        self.trash()
        after = self.cutoff + timedelta(microseconds=1)
        Tasting.objects.update(deleted_at=after)
        self.run_job("--apply", 0)
        self.trash()
        self.run_job("--dry-run", 1)
        self.assertFalse(PurgedReceipt.objects.exists())
        self.run_job("--apply", 1)
        self.run_job("--apply", 0)
        replay = self.client.post(URL, self.body, format="json")
        self.assertEqual(replay.status_code, 200)
        self.assertNotIn("Location", replay)
        self.assertEqual(replay.json(), self.saved)
        changed = self.client.post(URL, self.body | {"notes": "new"}, format="json")
        self.assertEqual(changed.status_code, 409)
        self.assertFalse(Tasting.objects.exists())
        self.assertFalse(ObservationGroup.objects.exists())
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(PurgedReceipt.objects.count(), 1)
        Tea.objects.all().delete()
        self.owner.delete()
        self.assertFalse(PurgedReceipt.objects.exists())

    def test_rollback_of_second_batch_and_resume(self):
        self.trash()
        rows = []
        for _ in range(100):
            row = copy(self.row)
            row.pk = None
            row.draft_id = uuid4()
            row.entry_version = uuid4()
            rows.append(row)
        Tasting.objects.bulk_create(rows)
        self.run_job("--dry-run", 101)
        record = services.record_tasting_removals

        def fail_second(locked):
            if len(locked) == 1:
                raise RuntimeError
            self.assertEqual(len(locked), 100)
            return record(locked)

        with patch.object(services, "record_tasting_removals", fail_second):
            with self.assertRaisesMessage(CommandError, "Trash cleanup failed"):
                self.run_job("--apply", 101)
        self.assertEqual(PurgedReceipt.objects.count(), 100)
        self.assertEqual(RemovalEvent.objects.count(), 100)
        self.assertEqual(Tasting.objects.count(), 1)
        self.run_job("--apply", 1)
        self.assertEqual(RemovalEvent.objects.count(), 101)

    def test_restore_and_replacement_escape_old_batch(self):
        self.trash()
        old = {self.row.pk: (self.cutoff, self.row.entry_version)}
        with transaction.atomic():
            services.set_tasting_state(self.row, trashed=False)
        self.assertEqual(services._expire_owner(self.owner.pk, old, self.cutoff), 0)
        with transaction.atomic():
            services.set_tasting_state(self.row, trashed=True)
        self.run_job("--apply", 0)
        Tasting.objects.update(deleted_at=self.cutoff)
        self.assertEqual(services._expire_owner(self.owner.pk, old, self.cutoff), 0)
        self.assertEqual(Tasting.objects.count(), 1)

    def test_overlapping_workers_and_late_restore(self):
        self.trash()
        tag = self.client.get(self.state)["ETag"]
        old = {self.row.pk: (self.cutoff, self.row.entry_version)}
        barrier = Barrier(2, timeout=10)

        def worker():
            try:
                barrier.wait()
                return services._expire_owner(self.owner.pk, old, self.cutoff)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            jobs = [pool.submit(worker) for _ in range(2)]
            self.assertEqual(sorted(job.result() for job in jobs), [0, 1])
        restore = self.client.patch(
            self.state, {"state": "active"}, format="json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(restore.status_code, 404)
        self.assertEqual(PurgedReceipt.objects.count(), 1)
        self.assertEqual(RemovalEvent.objects.count(), 1)

    def test_expired_session_cleanup_is_independent_and_repeatable(self):
        for label, days in (("stale", -1), ("live", 1)):
            Session.objects.create(
                session_key=label,
                session_data="",
                expire_date=now() + timedelta(days=days),
            )
        for _ in range(2):
            call_command("clearsessions")
            self.assertEqual(Session.objects.get().session_key, "live")
