from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit
from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, payload

TASTINGS = "/api/v2/tastings/"


class VersionedSubmissionTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.body = payload()

    def send(self, data, path=TASTINGS):
        return self.client.post(path, data, format="json")

    def test_receipt_replay_across_versions_after_purge_and_account_change(self):
        created = self.send(self.body)
        self.assertEqual(created.status_code, 201)
        receipt = created.json()
        pk = receipt["id"]
        self.assertEqual(
            receipt, {"id": Tasting.objects.get().pk, "draft_id": self.body["draft_id"]}
        )
        self.assertEqual(created["Location"], f"{TASTINGS}{pk}/")
        self.assertEqual(self.client.get(created["Location"]).status_code, 200)
        self.assertEqual(self.send(self.body, TASTINGS_URL).status_code, 200)
        self.assertEqual(
            self.client.post(f"{TASTINGS_URL}{pk}/trash/").status_code, 204
        )
        version = self.client.get("/api/v1/trash/").json()["results"][0][
            "entry_version"
        ]
        proof = {"ids": [pk], "entry_versions": {str(pk): version}}
        self.assertEqual(self.send(proof, "/api/v1/trash/empty/").status_code, 204)
        for path in (TASTINGS_URL, TASTINGS):
            replay = self.send(self.body, path)
            self.assertEqual(replay.status_code, 200)
            self.assertEqual(replay.json(), receipt)
            self.assertNotIn("Location", replay)
        conflict = self.send(self.body | {"groups": []})
        self.assertEqual(conflict.status_code, 409)
        self.assertEqual(conflict["Content-Type"], "application/problem+json")
        self.assertEqual(
            conflict.json()["type"], "urn:tea-taster:problem:draft-conflict"
        )
        self.assertEqual(Tea.objects.count(), 1)
        self.assertFalse(Tasting.objects.exists())
        self.client.force_authenticate(User.objects.create_user("other"))
        other = self.send(self.body | {"rating": 5})
        self.assertEqual(other.status_code, 201)
        self.assertNotEqual(other.json()["id"], pk)

    def test_archived_tea_replays_but_cannot_be_chosen_for_a_new_save(self):
        initial = self.send(self.body)
        self.assertEqual(initial.status_code, 201)
        pk = Tea.objects.get().pk
        data = payload()
        del data["inline"]
        data["tea"] = pk
        saved = self.send(data, TASTINGS_URL)
        self.assertEqual(saved.status_code, 201)
        archived = self.client.patch(
            f"/api/v1/teas/{pk}/", {"archive": True}, format="json"
        )
        self.assertEqual(archived.status_code, 200)
        replay = self.send(data)
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), saved.json())
        unavailable = self.send(data | {"draft_id": str(uuid4())})
        self.assertEqual(unavailable.status_code, 400)
        self.assertEqual(
            unavailable.json()["type"], "urn:tea-taster:problem:invalid-input"
        )
        self.assertEqual(Tasting.objects.count(), 2)

    def test_invalid_media_fields_and_unauthorized_requests_do_not_write(self):
        for response, code in (
            (APIClient().post(TASTINGS, self.body, format="json"), 403),
            (self.client.post(TASTINGS, "{}", content_type="text/plain"), 415),
            (
                self.client.post(
                    TASTINGS, self.body, format="json", HTTP_ACCEPT="text/html"
                ),
                406,
            ),
            (self.send(self.body | {"tracking": "yes"}), 400),
        ):
            self.assertEqual(response.status_code, code)
            self.assertEqual(response["Content-Type"], "application/problem+json")
            self.assertEqual(response.json()["status"], code)
        self.assertFalse(Tasting.objects.exists())
        self.assertFalse(Tea.objects.exists())

    def test_failed_inline_save_rolls_back_before_a_v1_retry(self):
        with patch.object(
            Pick.objects, "bulk_create", side_effect=RuntimeError("test")
        ):
            response = self.send(self.body)
        self.assertEqual(response.status_code, 500)
        for model in (Tea, Tasting, ObservationGroup, Pick):
            self.assertFalse(model.objects.exists())
        saved = self.send(self.body, TASTINGS_URL)
        self.assertEqual(saved.status_code, 201)
        self.assertEqual(self.send(self.body).json(), saved.json())
        self.assertEqual(Tea.objects.count(), 1)

    def test_timeline_preserves_filters_pinned_choices_order_and_query_budget(self):
        self.body.update(rating=4, started_at="2026-03-29T21:59:59Z")
        self.body["inline"].update(name="Tea & Lime", producer="Farm")
        rose = CatalogNode.objects.get(seed="rose")
        self.body["groups"][0]["picks"].append(str(rose.pk))
        ids = []
        for _ in range(21):
            receipt = self.send(self.body | {"draft_id": str(uuid4())})
            self.assertEqual(receipt.status_code, 201)
            ids.append(receipt.json()["id"])
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en = "Latest"
        publish(lemon, self.body["wheel"])
        params = dict(
            name="TEA &",
            producer="fa",
            type=self.body["inline"]["type"],
            rating=4,
            aroma=str(rose.pk),
            start="2026-03-29",
            end="2026-03-29",
            zone="Europe/Prague",
        )
        with self.assertNumQueries(5):
            first = self.client.get(TASTINGS, params)
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.json(), self.client.get(TASTINGS_URL, params).json())
        self.assertEqual(first.json()["total"], 21)
        page = first.json()["results"]
        self.assertEqual([r["id"] for r in page], ids[:0:-1])
        self.assertEqual(
            [c["id"] for c in page[0]["choices"]], [str(lemon.pk), str(rose.pk)]
        )
        self.assertEqual(page[0]["choices"][0]["en"], "Lemon")
        self.assertIn("cs", page[0]["choices"][0])
        self.assertTrue(first["Link"].endswith('>; rel="next"'))
        link = first["Link"].split(">")[0][1:]
        self.assertEqual(urlsplit(link).path, TASTINGS)
        self.assertEqual(
            parse_qs(urlsplit(link).query),
            {name: [str(value)] for name, value in (params | {"page": 2}).items()},
        )
        with self.assertNumQueries(5):
            last = self.client.get(link)
        self.assertTrue(last["Link"].endswith('>; rel="prev"'))
        self.assertEqual([r["id"] for r in last.json()["results"]], ids[:1])
        self.assertEqual(
            self.client.get(TASTINGS, params | {"rating": 3}).json()["total"], 0
        )
        self.assertEqual(
            self.client.get(TASTINGS, {"zone": "invalid"}).status_code, 400
        )
        self.client.force_authenticate(User.objects.create_user("other"))
        foreign = self.client.get(link).json()
        self.assertEqual(foreign, {"results": [], "total": 0, "aromas": []})
