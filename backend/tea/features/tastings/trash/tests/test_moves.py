from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing import services as sharing
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class TastingMoveTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        saved = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.row = Tasting.objects.get(pk=saved["id"])
        self.path = f"{TASTINGS_URL}{self.row.pk}/"

    def test_foreign_moves_cannot_change_grants_or_deletion_state(self):
        other = APIClient()
        other.force_authenticate(User.objects.create_user("other"))
        grant = self.client.post(self.path + "share/").json()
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
                    self.client.post(self.path + "share/")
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
                self.assertEqual(self.row.share_revision, revision)
                self.assertFalse(ShareLink.objects.exists())

    def test_rollback_of_a_failed_trash_write_keeps_the_grant(self):
        issued = self.client.post(self.path + "share/").json()

        def fail_write(*args, **kwargs):
            self.assertFalse(ShareLink.objects.exists())
            raise RuntimeError("before save")

        with patch.object(Tasting, "save", side_effect=fail_write):
            with self.assertRaisesMessage(RuntimeError, "before save"):
                self.client.post(self.path + "trash/")
        self.row.refresh_from_db()
        self.assertIsNone(self.row.deleted_at)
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
