from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.features.tastings.services import locked_tastings
from tea.tests.fixtures import TASTINGS_URL, payload

from .. import services


class RevocationTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        client = APIClient()
        client.force_authenticate(self.owner)
        created = client.post(TASTINGS_URL, payload(), format="json").json()
        self.tasting = Tasting.objects.get(pk=created["id"])

    def test_exactly_one_rotation_even_without_a_grant(self):
        ShareLink.objects.create(tasting=self.tasting)
        for has_grant in (True, False):
            with self.subTest(has_grant=has_grant):
                self.assertEqual(ShareLink.objects.exists(), has_grant)
                revision = uuid4()
                with locked_tastings(self.owner) as rows:
                    tasting = rows.get()
                    with patch.object(
                        services, "uuid4", return_value=revision
                    ) as rotate:
                        services.revoke_locked_link(tasting)
                    rotate.assert_called_once_with()
                    tasting.save(update_fields=["share_revision"])
                self.assertFalse(ShareLink.objects.exists())
                self.tasting.refresh_from_db()
                self.assertEqual(self.tasting.share_revision, revision)

    def test_failure_after_revocation_restores_the_original_grant(self):
        link = ShareLink.objects.create(tasting=self.tasting, include_notes=True)
        original = self.tasting.share_revision
        with (
            self.assertRaisesMessage(RuntimeError, "before save"),
            locked_tastings(self.owner) as rows,
        ):
            tasting = rows.get()
            services.revoke_locked_link(tasting)
            self.assertFalse(ShareLink.objects.exists())
            self.assertNotEqual(tasting.share_revision, original)
            raise RuntimeError("before save")
        self.tasting.refresh_from_db()
        self.assertEqual(self.tasting.share_revision, original)
        self.assertTrue(ShareLink.objects.get(pk=link.pk).include_notes)

    def test_revision_and_grant_checks_precede_consent(self):
        def must_not_parse():
            self.fail("Unexpected consent parsing.")

        with locked_tastings(self.owner) as rows:
            tasting = rows.get()
            original = str(tasting.share_revision)
            with self.assertRaises(services.ShareConflictError):
                services.change_note_consent(
                    tasting, original, read_consent=must_not_parse
                )
            link = services.issue_link(tasting, original)
            active = str(tasting.share_revision)
            with self.assertRaises(services.ShareConflictError):
                services.issue_link(tasting, None)
            self.assertEqual(services.issue_link(tasting, active), link)
            with self.assertRaises(services.ShareConflictError):
                services.change_note_consent(
                    tasting, original, read_consent=must_not_parse
                )
            self.assertEqual(str(tasting.share_revision), active)
            self.assertFalse(ShareLink.objects.get().include_notes)
            services.withdraw_link(tasting, active)
            removed = tasting.share_revision
            with self.assertRaises(services.ShareConflictError):
                services.withdraw_link(tasting, active)
            services.withdraw_link(tasting, str(removed))
            self.assertEqual(tasting.share_revision, removed)
