from uuid import UUID

from django.contrib.auth.models import User
from django.db import transaction
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.features.tastings.trash import services
from tea.tests.fixtures import TASTINGS_URL, payload


class LifecycleVersionTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.body = payload()
        self.receipt = self.client.post(TASTINGS_URL, self.body, format="json").json()
        self.row = Tasting.objects.get(pk=self.receipt["id"])
        self.path = f"{TASTINGS_URL}{self.row.pk}/"

    def test_v1_moves_replace_the_lifecycle_generation_on_each_transition(self):
        original = self.row.lifecycle_version
        self.assertIsInstance(original, UUID)
        active = self.client.get(self.path).json()
        self.assertNotIn("lifecycle_version", active)
        self.assertEqual(self.client.post(self.path + "trash/").status_code, 204)
        self.row.refresh_from_db()
        trashed = self.row.lifecycle_version
        self.assertNotEqual(trashed, self.row.entry_version)
        self.assertNotEqual(trashed, self.row.share_revision)
        entry = self.client.get("/api/v1/trash/").json()["results"][0]
        self.assertNotIn("lifecycle_version", entry)
        self.assertEqual(self.client.post(self.path + "restore/").status_code, 204)
        self.row.refresh_from_db()
        self.assertEqual(self.client.get(self.path).json(), active)
        self.assertEqual(len({original, trashed, self.row.lifecycle_version}), 3)

    def test_repeated_target_preserves_versions_and_grants_without_writes(self):
        link = ShareLink.objects.create(tasting=self.row, include_notes=True)
        row = Tasting.objects.select_for_update().get(pk=self.row.pk)
        with self.assertNumQueries(0):
            services.set_tasting_state(row, trashed=False)
        self.assertEqual(ShareLink.objects.get().token, link.token)
        self.assertEqual(row.lifecycle_version, self.row.lifecycle_version)
        services.set_tasting_state(row, trashed=True)
        self.assertFalse(ShareLink.objects.exists())
        first = (row.lifecycle_version, row.entry_version, row.share_revision)
        with self.assertNumQueries(0):
            services.set_tasting_state(row, trashed=True)
        row.refresh_from_db()
        self.assertEqual(
            (row.lifecycle_version, row.entry_version, row.share_revision), first
        )
        services.set_tasting_state(row, trashed=False)
        self.assertIsNone(row.entry_version)
        self.assertNotIn(row.lifecycle_version, (first[0], self.row.lifecycle_version))
        self.assertFalse(ShareLink.objects.exists())

    def test_generation_changes_roll_back_with_revocation(self):
        link = ShareLink.objects.create(tasting=self.row, include_notes=True)
        with (
            self.assertRaisesMessage(RuntimeError, "failed move"),
            transaction.atomic(),
        ):
            row = Tasting.objects.select_for_update().get(pk=self.row.pk)
            services.set_tasting_state(row, trashed=True)
            self.assertNotEqual(row.lifecycle_version, self.row.lifecycle_version)
            raise RuntimeError("failed move")
        stored = Tasting.objects.get(pk=self.row.pk)
        self.assertEqual(stored.lifecycle_version, self.row.lifecycle_version)
        self.assertEqual(stored.share_revision, self.row.share_revision)
        self.assertIsNone(stored.entry_version)
        self.assertIsNone(stored.deleted_at)
        self.assertEqual(ShareLink.objects.get(include_notes=True).token, link.token)

    def test_metadata_replay_and_share_issuance_preserve_lifecycle_generation(self):
        original = self.row.lifecycle_version
        replay = self.client.post(TASTINGS_URL, self.body, format="json")
        self.assertEqual(replay.status_code, 200)
        corrected = self.client.patch(self.path, {"rating": 4}, format="json")
        self.assertEqual(corrected.status_code, 200)
        share = self.path + "share/"
        issued = self.client.post(share, HTTP_IF_MATCH=self.client.get(share)["ETag"])
        self.assertEqual(issued.status_code, 200)
        self.row.refresh_from_db()
        self.assertEqual(self.row.lifecycle_version, original)
