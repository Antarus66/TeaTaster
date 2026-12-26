"""Verify overlapping moves and purges on separate connections."""

from itertools import product

from django.contrib.auth.models import User

from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import ObservationGroup, PurgedReceipt, Tasting
from tea.tests.contention import ContentionCase
from tea.tests.fixtures import TASTINGS_URL, payload

V2_TASTINGS = "/api/v2/tastings/"
V2_PURGE = "/api/v2/trash/purges/"
V1_PURGE = "/api/v1/trash/empty/"


def confirmation(row):
    return {"ids": [row.pk], "entry_versions": {str(row.pk): str(row.entry_version)}}


class TrashContentionTests(ContentionCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")

    def state_change(self, row, state):
        path = f"{V2_TASTINGS}{row.pk}/state/"
        tag = self.submit(path, method="get")["ETag"]
        return path, {"state": state}, "patch", {"HTTP_IF_MATCH": tag}

    def test_move_contenders_check_the_committed_state_before_writing(self):
        orders = (("v1", "v2"), ("v2", "v1"), ("v2", "v2"))
        for versions, rollback in product(orders, (False, True)):
            with self.subTest(versions=versions, rollback=rollback):
                pk = self.submit(TASTINGS_URL, payload()).json()["id"]
                row = Tasting.objects.get(pk=pk)
                previous = row.lifecycle_version
                grant = ShareLink.objects.create(tasting=row, include_notes=True)
                moves = {
                    "v1": (f"{TASTINGS_URL}{pk}/trash/",),
                    "v2": self.state_change(row, "trashed"),
                }
                first, second = versions
                applied, waiting = self.compete(
                    moves[first], moves[second], rollback=rollback
                )
                success = {"v1": 204, "v2": 200}
                refused = {"v1": 404, "v2": 412}
                self.assertEqual(applied.status_code, success[first])
                self.assertEqual(
                    waiting.status_code, (success if rollback else refused)[second]
                )
                row.refresh_from_db()
                self.assertNotEqual(row.lifecycle_version, previous)
                self.assertIsNotNone(row.entry_version)
                self.assertFalse(ShareLink.objects.filter(pk=grant.pk).exists())
                current = self.submit(moves["v2"][0], method="get")
                self.assertEqual(current.json(), {"state": "trashed"})
                winner = waiting if rollback else applied
                if winner.status_code == 200:
                    self.assertEqual(current["ETag"], winner["ETag"])

    def test_legacy_issue_cannot_leave_a_trashed_tasting_public(self):
        for issue_first, rollback in product((False, True), repeat=2):
            with self.subTest(issue_first=issue_first, rollback=rollback):
                pk = self.submit(TASTINGS_URL, payload()).json()["id"]
                row = Tasting.objects.get(pk=pk)
                previous = row.lifecycle_version
                move = self.state_change(row, "trashed")
                path = f"{TASTINGS_URL}{pk}/share/"
                tag = self.submit(path, method="get")["ETag"]
                issue = (path, None, "post", {"HTTP_IF_MATCH": tag})
                if issue_first:
                    issued, moved = self.compete(issue, move, rollback=rollback)
                else:
                    moved, issued = self.compete(move, issue, rollback=rollback)
                self.assertEqual(moved.status_code, 200)
                self.assertEqual(
                    issued.status_code, 200 if issue_first or rollback else 404
                )
                public = rollback and not issue_first
                row.refresh_from_db()
                self.assertEqual(row.lifecycle_version == previous, public)
                self.assertEqual(row.entry_version is None, public)
                self.assertEqual(ShareLink.objects.filter(tasting=row).exists(), public)
                if issued.status_code == 200:
                    token = issued.json()["path"].removeprefix("/share/")
                    target = f"/api/v1/public/tastings/{token}/"
                    response = self.submit(target, method="get")
                    self.assertEqual(response.status_code, 200 if public else 404)

    def test_restore_and_purge_respect_the_winning_transaction(self):
        for v2_restore, restore_first, rollback in product((False, True), repeat=3):
            with self.subTest(
                v2_restore=v2_restore, restore_first=restore_first, rollback=rollback
            ):
                body = payload()
                receipt = self.submit(TASTINGS_URL, body).json()
                pk = receipt["id"]
                self.submit(f"{TASTINGS_URL}{pk}/trash/")
                row = Tasting.objects.get(pk=pk)
                previous = row.lifecycle_version
                if v2_restore:
                    restore = self.state_change(row, "active")
                    purge = (V1_PURGE, confirmation(row))
                else:
                    restore = (f"{TASTINGS_URL}{pk}/restore/",)
                    purge = (V2_PURGE, confirmation(row))
                if restore_first:
                    restored, purged = self.compete(restore, purge, rollback=rollback)
                else:
                    purged, restored = self.compete(purge, restore, rollback=rollback)
                self.assertEqual((purged.status_code, purged.content), (204, b""))
                success = 200 if v2_restore else 204
                self.assertEqual(
                    restored.status_code, success if restore_first or rollback else 404
                )
                active = restore_first != rollback
                self.assertEqual(
                    PurgedReceipt.objects.filter(tasting_id=pk).exists(), not active
                )
                self.assertEqual(Tasting.objects.filter(pk=pk).exists(), active)
                groups = ObservationGroup.objects.filter(tasting_id=pk)
                self.assertEqual(groups.count(), 2 if active else 0)
                if active:
                    row.refresh_from_db()
                    self.assertIsNone(row.deleted_at)
                    self.assertIsNone(row.entry_version)
                    self.assertNotEqual(previous, row.lifecycle_version)
                retry = self.submit(V2_TASTINGS, body)
                self.assertEqual((retry.status_code, retry.json()), (200, receipt))
                self.assertNotIn("Location", retry)

    def test_retry_after_a_wait_never_recreates_a_purged_tasting(self):
        for count, (replay_first, rollback) in enumerate(
            product((False, True), repeat=2), start=1
        ):
            body = payload()
            receipt = self.submit(V2_TASTINGS, body).json()
            pk = receipt["id"]
            self.submit(f"{TASTINGS_URL}{pk}/trash/")
            row = Tasting.objects.get(pk=pk)
            replay = (TASTINGS_URL, body)
            purge = (V2_PURGE, confirmation(row))
            if replay_first:
                replayed, purged = self.compete(replay, purge, rollback=rollback)
            else:
                purged, replayed = self.compete(purge, replay, rollback=rollback)
            self.assertEqual((replayed.status_code, purged.status_code), (200, 204))
            self.assertEqual(replayed.json(), receipt)
            self.assertEqual(Tea.objects.count(), count)
            retained = rollback and not replay_first
            self.assertEqual(Tasting.objects.filter(pk=pk).exists(), retained)
            self.assertEqual(
                PurgedReceipt.objects.filter(tasting_id=pk).exists(), not retained
            )
            if retained:
                self.assertEqual(
                    Tasting.objects.get(pk=pk).entry_version, row.entry_version
                )

    def test_two_purges_record_one_receipt(self):
        for left, right in ((V1_PURGE, V2_PURGE), (V2_PURGE, V1_PURGE)):
            body = payload()
            receipt = self.submit(V2_TASTINGS, body).json()
            pk = receipt["id"]
            self.submit(f"{TASTINGS_URL}{pk}/trash/")
            proof = confirmation(Tasting.objects.get(pk=pk))
            for result in self.compete((left, proof), (right, proof)):
                self.assertEqual((result.status_code, result.content), (204, b""))
            self.assertEqual(PurgedReceipt.objects.get(tasting_id=pk).owner, self.owner)
            self.assertFalse(Tasting.objects.filter(pk=pk).exists())
            self.assertEqual(self.submit(TASTINGS_URL, body).json(), receipt)
