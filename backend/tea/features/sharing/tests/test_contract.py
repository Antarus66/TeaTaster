from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink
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
