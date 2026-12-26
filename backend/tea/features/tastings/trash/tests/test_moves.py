from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing import services as sharing
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class TastingMoveTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        saved = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.row = Tasting.objects.get(pk=saved["id"])
        self.path = f"{TASTINGS_URL}{self.row.pk}/"

    def issue_link(self):
        share = self.path + "share/"
        revision = self.client.get(share).json()["revision"]
        response = self.client.post(share, HTTP_X_SHARE_REVISION=revision)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def test_version_is_private_to_the_trash_list(self):
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        entry = self.client.get("/api/v1/trash/").json()["results"][0]
        self.assertTrue(entry["entry_version"])
        self.assertEqual(self.client.post(self.path + "restore/").status_code, 204)
        token = self.issue_link()["path"].split("/")[-1]
        public = APIClient().get(f"/api/v1/public/tastings/{token}/")
        self.assertEqual(public.status_code, 200)
        self.assertNotIn("entry_version", public.json())
        self.assertNotIn("entry_version", self.client.get(self.path).json())
        self.assertNotIn(
            "entry_version", self.client.get(TASTINGS_URL).json()["results"][0]
        )

    def test_partial_purge_rolls_back_receipt_and_result(self):
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        self.row.refresh_from_db()
        versions = {str(self.row.pk): str(self.row.entry_version)}
        confirmation = {"ids": [self.row.pk], "entry_versions": versions}

        def fail_delete():
            self.assertEqual(PurgedReceipt.objects.get().tasting_id, self.row.pk)
            raise RuntimeError("deletion failed")

        with (
            patch("django.db.models.query.QuerySet.delete", side_effect=fail_delete),
            self.assertRaisesMessage(RuntimeError, "deletion failed"),
        ):
            self.client.post("/api/v1/trash/empty/", confirmation, format="json")
        self.assertFalse(PurgedReceipt.objects.exists())
        self.assertEqual(Tasting.objects.get().entry_version, self.row.entry_version)
        self.assertEqual(ObservationGroup.objects.count(), 2)
        self.assertEqual(Pick.objects.count(), 2)
        self.assertEqual(self.client.post(self.path + "restore/").status_code, 204)

    def test_purge_rejects_an_earlier_trash_occurrence(self):
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        item = self.client.get("/api/v1/trash/").json()["results"][0]
        version = item["entry_version"]
        self.assertEqual(self.client.post(self.path + "restore/").status_code, 204)
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        confirmation = {
            "ids": [self.row.pk],
            "entry_versions": {str(self.row.pk): version},
        }
        purge = self.client.post("/api/v1/trash/empty/", confirmation, format="json")
        self.assertEqual(purge.status_code, 409)
        self.assertEqual(
            purge.json(), {"detail": "Trash entry changed. Review trash again."}
        )
        self.assertTrue(Tasting.objects.filter(pk=self.row.pk).exists())
        self.row.refresh_from_db()
        self.assertNotEqual(str(self.row.entry_version), version)

    def test_foreign_moves_cannot_change_grants_or_deletion_state(self):
        other = APIClient()
        other.force_authenticate(User.objects.create_user("other"))
        grant = self.issue_link()
        self.assertEqual(other.post(self.path + "trash/").status_code, 404)
        self.assertEqual(self.client.get(self.path + "share/").json(), grant)
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        self.row.refresh_from_db()
        deleted = self.row.deleted_at
        revision = self.row.share_revision
        self.assertEqual(other.post(self.path + "restore/").status_code, 404)
        self.row.refresh_from_db()
        self.assertEqual(self.row.deleted_at, deleted)
        self.assertEqual(self.row.share_revision, revision)
        self.assertFalse(ShareLink.objects.exists())

    def test_source_state_and_single_rotation(self):
        for issue in (False, True):
            with self.subTest(issue=issue):
                if issue:
                    self.issue_link()
                self.row.refresh_from_db()
                original = self.row.share_revision
                self.assertEqual(
                    self.client.post(self.path + "restore/").status_code, 404
                )
                revision = uuid4()
                with patch.object(sharing, "uuid4", return_value=revision) as rotate:
                    self.assertEqual(
                        self.client.post(self.path + "trash/").status_code, 204
                    )
                    rotate.assert_called_once_with()
                self.row.refresh_from_db()
                self.assertEqual(self.row.share_revision, revision)
                self.assertNotEqual(self.row.share_revision, original)
                self.assertFalse(ShareLink.objects.exists())
                self.assertEqual(
                    self.client.post(self.path + "trash/").status_code, 404
                )
                self.assertEqual(
                    self.client.post(self.path + "restore/").status_code, 204
                )
                self.row.refresh_from_db()
                self.assertIsNone(self.row.deleted_at)
                self.assertIsNone(self.row.entry_version)
                self.assertEqual(self.row.share_revision, revision)
                self.assertFalse(ShareLink.objects.exists())

    def test_rollback_of_a_failed_trash_write_keeps_the_grant(self):
        issued = self.issue_link()

        def fail_write(*args, **kwargs):
            self.assertFalse(ShareLink.objects.exists())
            raise RuntimeError("before save")

        with patch.object(Tasting, "save", side_effect=fail_write):
            with self.assertRaisesMessage(RuntimeError, "before save"):
                self.client.post(self.path + "trash/")
        self.row.refresh_from_db()
        self.assertIsNone(self.row.deleted_at)
        self.assertIsNone(self.row.entry_version)
        self.assertEqual(self.client.get(self.path + "share/").json(), issued)

    def test_failed_trash_preserves_consent_and_the_original_public_url(self):
        link = ShareLink.objects.create(tasting=self.row, include_notes=True)
        original = self.row.share_revision

        def fail_save(*args, **kwargs):
            self.assertFalse(ShareLink.objects.exists())
            raise RuntimeError("trash write failed")

        with (
            patch.object(Tasting, "save", side_effect=fail_save),
            self.assertRaisesMessage(RuntimeError, "trash write failed"),
        ):
            self.client.post(self.path + "trash/")
        self.row.refresh_from_db()
        self.assertEqual(self.row.share_revision, original)
        self.assertIsNone(self.row.deleted_at)
        self.assertTrue(ShareLink.objects.get(pk=link.pk).include_notes)
        public = APIClient().get(f"/api/v1/public/tastings/{link.token}/")
        self.assertEqual(public.status_code, 200)
        self.assertIn("notes", public.json())
