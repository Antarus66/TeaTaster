from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import transaction
from django.test import TestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.retention.models import RecoveryPosition, RemovalEvent
from tea.features.retention.services import (
    RecoveryGapError,
    S3Journal,
    deliver_through,
    record_account_erasure,
    record_tasting_removals,
)
from tea.features.retention.services.journal import FileJournal
from tea.features.sharing.models import ShareLink
from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.management.commands.reconcile_removals import recover
from tea.tests.fixtures import accepted_member, payload


class FakeObjects:
    class Exceptions:
        class ClientError(Exception):
            response = {"Error": {"Code": "PreconditionFailed"}}

    exceptions = Exceptions

    def __init__(self):
        self.items = {}

    def put_object(self, **request):
        if request["IfNoneMatch"] != "*":
            raise ValueError
        if request["Key"] in self.items:
            raise self.exceptions.ClientError
        self.items[request["Key"]] = request["Body"]

    def get_object(self, **request):
        return {"Body": BytesIO(self.items[request["Key"]])}


class JournalTests(TestCase):
    def setUp(self):
        self.directory = TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)

    def test_abort_lost_ack_and_conflict(self):
        with transaction.atomic():
            record_account_erasure(uuid4())
            transaction.set_rollback(True)
        self.assertFalse(RemovalEvent.objects.exists())
        position = record_account_erasure(uuid4())
        self.assertEqual(position, 1)
        client = FakeObjects()
        journal = S3Journal(client, "private")
        with transaction.atomic():
            self.assertEqual(deliver_through(journal, position), 1)
            transaction.set_rollback(True)
        self.assertEqual(RecoveryPosition.objects.get().delivered, 0)
        self.assertEqual(deliver_through(journal, position), 1)
        self.assertEqual(len(client.items), 1)
        client.items[next(iter(client.items))] = b"changed"
        with self.assertRaises(RecoveryGapError):
            deliver_through(journal, position)

    def test_unprotected_directory_and_unknown_recovery_are_rejected(self):
        position = record_account_erasure(uuid4())
        mounted = FileJournal(self.root)
        self.root.chmod(0o755)
        with self.assertRaises(RecoveryGapError):
            deliver_through(self.root, position)
        with self.assertRaises(RecoveryGapError):
            deliver_through(mounted, position)
        self.root.chmod(0o700)
        for watermark, isolated in ((None, True), (0, True), (1, False)):
            with self.assertRaises(RecoveryGapError):
                recover(self.root, watermark, isolated=isolated)
        self.assertEqual(RecoveryPosition.objects.get().delivered, 0)
        self.assertEqual(deliver_through(mounted, position), 1)

    def test_older_database_gap_replay_and_second_pass(self):
        identity = Identity.objects.create(user=User.objects.create_user("erased"))
        member = accepted_member("retained")
        client = APIClient()
        client.force_authenticate(member)
        for _ in range(2):
            client.post("/api/v2/tastings/", payload(), format="json")
        removed, shared = Tasting.objects.order_by("pk")
        grant = ShareLink.objects.create(tasting=shared)
        Session.objects.create(session_key="stale", session_data="", expire_date=now())
        snapshot = transaction.savepoint()
        record_account_erasure(identity.pk)
        record_tasting_removals([removed])
        revoke_locked_link(shared)
        deliver_through(self.root, 3)
        transaction.savepoint_rollback(snapshot)
        last = sorted(self.root.iterdir())[-1]
        data = last.read_bytes()
        self.assertNotIn(grant.token.encode(), data)
        self.assertNotIn(member.username.encode(), data)
        last.unlink()
        with self.assertRaises(FileNotFoundError):
            recover(self.root, 3, isolated=True)
        self.assertEqual(Tasting.objects.count(), 2)
        self.assertEqual(User.objects.count(), 2)
        last.write_bytes(data)
        for _ in range(2):
            recover(self.root, 3, isolated=True)
            self.assertFalse(Session.objects.exists())
            self.assertFalse(ShareLink.objects.exists())
            self.assertEqual(User.objects.get(), member)
            self.assertEqual(Tasting.objects.get(), shared)
            self.assertEqual(PurgedReceipt.objects.get().tasting_id, removed.pk)
            self.assertEqual(RecoveryPosition.objects.get().delivered, 3)

    def test_on_commit_delivery_and_lost_callback(self):
        with self.settings(REMOVAL_JOURNAL_FACTORY=lambda: self.root):
            with self.captureOnCommitCallbacks(execute=True):
                record_account_erasure(uuid4())
                self.assertFalse(list(self.root.iterdir()))
            self.assertEqual(RecoveryPosition.objects.get().delivered, 1)
            with self.assertRaises(RecoveryGapError):
                with self.captureOnCommitCallbacks(execute=True):
                    record_account_erasure(uuid4())
                    self.root.chmod(0o755)
            self.root.chmod(0o700)
            self.assertEqual(RecoveryPosition.objects.get().delivered, 1)
            self.assertEqual(deliver_through(self.root, 2), 2)
