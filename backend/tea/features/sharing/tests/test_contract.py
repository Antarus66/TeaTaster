from contextlib import contextmanager
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIClient

from tea.features.sharing import services
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class SharingContractTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        created = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.tasting = f"{TASTINGS_URL}{created['id']}/"
        self.path = self.tasting + "share/"

    def test_revision_before_consent_and_no_op_deletion(self):
        original = self.client.get(self.path).json()
        self.assertIsNone(original["path"])
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(self.client.delete(self.path).json(), original)

        def malformed(revision=None):
            headers = {} if revision is None else {"HTTP_X_SHARE_REVISION": revision}
            return self.client.patch(
                self.path, "{", content_type="application/json", **headers
            )

        self.assertEqual(malformed(original["revision"]).status_code, 409)
        active = self.client.post(self.path).json()
        self.assertEqual(self.client.post(self.path).json(), active)
        self.assertNotEqual(active["revision"], original["revision"])
        for revision in (None, original["revision"], ""):
            response = malformed(revision)
            self.assertEqual(response.status_code, 409)
            self.assertEqual(response.json(), {"detail": "Refresh sharing state"})
            self.assertIn("no-store", response["Cache-Control"])
        revision = {"HTTP_X_SHARE_REVISION": active["revision"]}
        self.assertEqual(malformed(active["revision"]).status_code, 400)
        for data in (
            {},
            {"include_notes": 1},
            {"include_notes": "true"},
            {"include_notes": True, "extra": False},
        ):
            self.assertEqual(
                self.client.patch(
                    self.path, data, format="json", **revision
                ).status_code,
                400,
            )
        self.assertEqual(self.client.get(self.path).json(), active)
        same = self.client.patch(
            self.path, {"include_notes": False}, format="json", **revision
        ).json()
        self.assertNotEqual(same["revision"], active["revision"])
        self.assertFalse(same["include_notes"])
        self.assertEqual(self.client.delete(self.path, **revision).status_code, 409)
        removed = self.client.delete(
            self.path, HTTP_X_SHARE_REVISION=same["revision"]
        ).json()
        self.assertIsNone(removed["path"])
        self.assertEqual(self.client.delete(self.path, **revision).json(), removed)
        self.assertEqual(self.client.delete(self.path).json(), removed)

    def test_unavailable_means_the_same_at_each_stage(self):
        guest = APIClient()

        def issue():
            state = self.client.post(self.path).json()
            return f"/api/v1/public/tastings/{state['path'].split('/')[-1]}/", state[
                "revision"
            ]

        def unavailable(path):
            response = guest.get(path)
            self.assertEqual(response.status_code, 404)
            self.assertEqual(response.json(), {"detail": "Unavailable"})
            self.assertIn("no-store", response["Cache-Control"])

        unavailable("/api/v1/public/tastings/unknown/")
        first, revision = issue()
        self.client.delete(self.path, HTTP_X_SHARE_REVISION=revision)
        unavailable(first)
        second, _ = issue()
        unavailable(first)
        self.assertEqual(guest.get(second).status_code, 200)
        self.assertEqual(self.client.post(self.tasting + "trash/").status_code, 204)
        unavailable(second)
        self.assertEqual(self.client.post(self.tasting + "restore/").status_code, 204)
        unavailable(second)
        third, _ = issue()
        self.assertEqual(guest.get(third).status_code, 200)
        unavailable(second)
        self.client.post(self.tasting + "trash/")
        pk = int(self.tasting.rstrip("/").split("/")[-1])
        self.assertEqual(
            self.client.post(
                "/api/v1/trash/empty/", {"ids": [pk]}, format="json"
            ).status_code,
            204,
        )
        for path in (first, second, third):
            unavailable(path)

    @contextmanager
    def revision(self, *, rotate, writes):
        row = Tasting.objects.get()
        expected = uuid4() if rotate else row.share_revision
        with (
            patch.object(services, "uuid4", return_value=expected) as generate,
            CaptureQueriesContext(connection) as captured,
        ):
            yield
        self.assertEqual(generate.call_count, int(rotate))
        updates = [
            query["sql"]
            for query in captured
            if query["sql"].startswith('UPDATE "tea_tasting"')
        ]
        self.assertEqual(len(updates), writes)
        row.refresh_from_db()
        self.assertEqual(row.share_revision, expected)

    def test_revision_generation_and_persistence(self):
        with self.revision(rotate=True, writes=1):
            issued = self.client.post(self.path).json()
        with self.revision(rotate=True, writes=1):
            consent = self.client.patch(
                self.path,
                {"include_notes": True},
                format="json",
                HTTP_X_SHARE_REVISION=issued["revision"],
            ).json()
        self.assertTrue(consent["include_notes"])
        with self.revision(rotate=False, writes=0):
            self.assertEqual(self.client.post(self.path).json(), consent)
        with self.revision(rotate=True, writes=1):
            removed = self.client.delete(
                self.path, HTTP_X_SHARE_REVISION=consent["revision"]
            ).json()
        self.assertIsNone(removed["path"])
        with self.revision(rotate=False, writes=0):
            self.assertEqual(self.client.delete(self.path).json(), removed)
        self.assertEqual(self.client.get(self.path).json(), removed)

    def test_stale_consent_cannot_touch_a_replacement(self):
        old = self.client.post(self.path).json()
        self.client.delete(self.path, HTTP_X_SHARE_REVISION=old["revision"])
        current = self.client.post(self.path).json()
        self.assertNotEqual(current["path"], old["path"])
        for body in ({"include_notes": True}, {"include_notes": 123}):
            with self.revision(rotate=False, writes=0):
                stale = self.client.patch(
                    self.path,
                    body,
                    format="json",
                    HTTP_X_SHARE_REVISION=old["revision"],
                )
            self.assertEqual(stale.status_code, 409)
            self.assertEqual(self.client.get(self.path).json(), current)

    def test_trash_and_restore_write_once_each(self):
        for has_link in (False, True):
            with self.subTest(has_link=has_link):
                if has_link:
                    self.client.post(self.path)
                self.assertEqual(ShareLink.objects.exists(), has_link)
                with self.revision(rotate=True, writes=1):
                    self.assertEqual(
                        self.client.post(self.tasting + "trash/").status_code, 204
                    )
                with self.revision(rotate=False, writes=1):
                    self.assertEqual(
                        self.client.post(self.tasting + "restore/").status_code, 204
                    )
                self.assertFalse(ShareLink.objects.exists())
