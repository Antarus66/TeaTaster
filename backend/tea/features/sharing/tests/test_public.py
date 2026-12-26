from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, payload

from ..queries import get_shared_tasting
from ..serializers import PublicTastingSerializer
from .fixtures import issue as issue_grant


class PublicResponseTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user("test")
        self.client.force_authenticate(self.owner)

    def test_owner_patch_and_public_keep_pick_insertion_order(self):
        body = payload()
        nodes = CatalogNode.objects.filter(seed__in=("lemon", "rose", "lime"))
        descending = sorted((str(node.pk) for node in nodes), reverse=True)
        self.assertEqual(len(descending), 3)
        expected = [descending, descending[1:] + descending[:1]]
        for group, picks in zip(body["groups"], expected, strict=True):
            group["picks"] = picks
        pk = self.client.post(TASTINGS_URL, body, format="json").json()["id"]
        path = f"{TASTINGS_URL}{pk}/"
        token = issue_grant(self.client, path + "share/").json()["path"].split("/")[-1]
        public = f"/api/v1/public/tastings/{token}/"
        for response in (
            self.client.get(path),
            self.client.patch(path, {"rating": 5}, format="json"),
            APIClient().get(public),
        ):
            self.assertEqual(response.status_code, 200)
            self.assertEqual(
                [group["picks"] for group in response.json()["groups"]], expected
            )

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
                issued = issue_grant(self.client, share).json()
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
                self.assertIn("Citron", str(expected["wheel"]))
                leaf.cs = "Citronová kůra"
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
