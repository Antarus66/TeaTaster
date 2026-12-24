from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, payload

from ..queries import get_shared_tasting
from ..serializers import PublicTastingSerializer


class PublicResponseTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user("test")
        self.client.force_authenticate(self.owner)

    def test_exact_allowlist_with_tracking_and_consent(self):
        for tracked in (True, False):
            with self.subTest(tracked=tracked):
                data = payload()
                data.update(notes="a", tracking=tracked)
                lemon = data["groups"][0]["picks"][0]
                if tracked:
                    data["groups"][0]["intensities"] = {lemon: 5}
                else:
                    data["groups"] = [{"picks": [lemon], "intensities": {lemon: 2}}]
                saved = self.client.post(TASTINGS_URL, data, format="json").json()
                path = f"{TASTINGS_URL}{saved['id']}/"
                private = self.client.get(path).json()
                share = path + "share/"
                issued = self.client.post(share).json()
                token = issued["path"].split("/")[-1]
                public = f"/api/v1/public/tastings/{token}/"
                expected = {
                    "tea": {
                        field: private["tea"][field]
                        for field in ("name", "type_name", "producer", "year")
                    },
                    "started_at": private["started_at"],
                    "tracking": tracked,
                    "rating": private["rating"],
                    "groups": private["groups"],
                    "wheel": {
                        field: private["wheel"][field] for field in ("revision", "root")
                    },
                }
                leaf = CatalogNode.objects.get(pk=lemon)
                leaf.color = "#999999" if tracked else "#111111"
                publish(leaf, data["wheel"])
                with self.assertNumQueries(3):
                    record = get_shared_tasting(token)
                with self.assertNumQueries(0):
                    self.assertEqual(PublicTastingSerializer(record).data, expected)
                guest = APIClient()
                self.assertEqual(guest.get(public).json(), expected)
                self.assertEqual(self.client.get(public).json(), expected)
                for method in ("post", "patch", "delete", "put"):
                    denied = getattr(guest, method)(public)
                    self.assertEqual(denied.status_code, 405)
                    self.assertIn("no-store", denied["Cache-Control"])
                consent = self.client.patch(
                    share,
                    {"include_notes": True},
                    format="json",
                    HTTP_X_SHARE_REVISION=issued["revision"],
                )
                self.assertEqual(consent.status_code, 200)
                self.assertEqual(
                    guest.get(public).json(), expected | {"notes": data["notes"]}
                )
                for group in expected["groups"]:
                    keys = {"temperature", "volume", "weight", "seconds", "picks"}
                    if tracked:
                        keys.add("number")
                    if not tracked or group["number"] == 1:
                        keys.add("intensities")
                    self.assertEqual(set(group), keys)
