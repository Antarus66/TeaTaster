from unittest.mock import patch

from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIClient

from config.conditions import conditional_response
from tea.features.collection.models import Tea, TeaType
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, accepted_member, payload

from .. import views


class VersionedDetailTests(TestCase):
    def setUp(self):
        self.owner = accepted_member("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.body = payload()
        self.picks = self.body["groups"][0]["picks"]
        self.picks.append(str(CatalogNode.objects.get(seed="rose").pk))
        self.body["groups"][0]["intensities"] = {self.picks[1]: 3}
        receipt = self.client.post(TASTINGS_URL, self.body, format="json").json()
        self.path = f"/api/v2/tastings/{receipt['id']}/"
        self.original = f"{TASTINGS_URL}{receipt['id']}/"
        self.initial = self.client.get(self.path)
        self.tag = self.initial["ETag"]

    def correct(self, data, tag):
        return self.client.patch(self.path, data, format="json", HTTP_IF_MATCH=tag)

    def test_patch_preserves_pinned_wheel_picks_and_unedited_groups(self):
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en = "Latest"
        publish(lemon, self.body["wheel"])
        with self.assertNumQueries(3):
            current = self.client.get(self.path)
        self.assertEqual(current.json(), self.client.get(self.original).json())
        self.assertEqual(current["ETag"], self.tag)
        self.assertNotIn("lifecycle_version", current.json())
        changes = {
            "rating": 5,
            "notes": "corrected",
            "groups": [{"number": 1, "temperature": 97}],
        }
        with CaptureQueriesContext(connection) as captured:
            response = self.correct(changes, self.tag)
        locks = [q["sql"] for q in captured if " FOR " in q["sql"]]
        self.assertEqual(len(locks), 2)
        self.assertIn('FROM "tea_tasting"', locks[0])
        self.assertIn("FOR UPDATE", locks[0])
        self.assertIn('JOIN "tea_tea"', locks[1])
        self.assertIn('JOIN "tea_teatype"', locks[1])
        self.assertIn("FOR NO KEY UPDATE", locks[1])
        self.assertEqual(response.status_code, 200)
        self.assertNotEqual(response["ETag"], self.tag)
        self.assertEqual(response["ETag"], self.client.get(self.path)["ETag"])
        expected = current.json() | {"rating": 5, "notes": "corrected"}
        expected["groups"][0]["temperature"] = 97
        self.assertEqual(response.json(), expected)
        self.assertEqual(response.json()["groups"][0]["picks"], self.picks)
        self.assertEqual(
            response.json()["groups"][0]["intensities"], {self.picks[1]: 3}
        )
        self.assertEqual(self.correct(changes, self.tag).status_code, 412)
        replay = self.client.post("/api/v2/tastings/", self.body, format="json")
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(self.client.get(self.original).json(), expected)

    def test_rating_only_reuses_locked_detail_within_four_selects(self):
        with CaptureQueriesContext(connection) as captured:
            response = self.correct({"rating": 4}, self.tag)
        reads = [q for q in captured if q["sql"].startswith("SELECT ")]
        self.assertEqual(len(reads), 4)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), self.initial.json() | {"rating": 4})
        self.assertEqual(response["ETag"], self.client.get(self.path)["ETag"])

    def test_locked_correction_requires_a_current_receipt(self):
        self.owner.termsreceipt_set.all().delete()
        response = self.correct({"rating": 4}, self.tag)
        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.client.get(self.path).json(), self.initial.json())

    def test_ownership_precedes_proof_and_proof_precedes_input_validation(self):
        def malformed(**headers):
            return self.client.patch(
                self.path, "{", content_type="application/json", **headers
            )

        self.assertEqual(malformed().status_code, 428)
        self.assertEqual(malformed(HTTP_IF_MATCH='"other"').status_code, 412)
        self.assertEqual(malformed(HTTP_IF_MATCH=self.tag).status_code, 400)
        self.assertEqual(self.correct({"rating": 3}, "W/" + self.tag).status_code, 412)
        media = self.client.patch(
            self.path, "{}", content_type="text/plain", HTTP_IF_MATCH=self.tag
        )
        self.assertEqual(media.status_code, 415)
        self.client.force_authenticate(accepted_member("other"))
        for result in (malformed(), self.client.get(self.path)):
            self.assertEqual(result.status_code, 404)
            self.assertNotIn("ETag", result)
            self.assertEqual(result["Content-Type"], "application/problem+json")
        self.client.force_authenticate(None)
        self.assertEqual(malformed().status_code, 403)

    def test_tea_type_edits_and_restore_invalidate_the_original_proof(self):
        tea = Tea.objects.get()
        self.client.patch(f"/api/v1/teas/{tea.pk}/", {"name": "New"}, format="json")
        self.assertEqual(self.correct({"rating": 4}, self.tag).status_code, 412)
        live = self.client.get(self.path)
        self.assertEqual(live.json()["tea"]["name"], "New")
        TeaType.objects.filter(pk=tea.type_id).update(name="Renamed")
        self.assertEqual(self.correct({"rating": 4}, live["ETag"]).status_code, 412)
        before = self.client.get(self.path)
        self.assertEqual(before.json()["tea"]["type_name"], "Renamed")
        self.assertEqual(self.client.post(self.original + "trash/").status_code, 204)
        self.assertEqual(self.correct({}, before["ETag"]).status_code, 404)
        self.assertEqual(self.client.post(self.original + "restore/").status_code, 204)
        restored = self.client.get(self.path)
        self.assertEqual(restored.json(), before.json())
        self.assertNotEqual(restored["ETag"], before["ETag"])
        self.assertEqual(
            self.correct({"notes": "old"}, before["ETag"]).status_code, 412
        )
        self.assertEqual(self.client.get(self.path).json(), before.json())

    def test_corrections_never_rewrite_observations_and_fail_atomically(self):
        for changes in (
            {"wheel": 1},
            {"tracking": False},
            {"groups": [{"number": 1, "picks": []}]},
            {"groups": [{"number": 1, "intensities": {}}]},
            {"groups": [{"number": 1, "weight": 4}, {"number": 2, "weight": 5}]},
        ):
            with self.subTest(changes=changes):
                result = self.correct(changes | {"rating": 5}, self.tag)
                self.assertEqual(result.status_code, 400)
                self.assertEqual(self.client.get(self.path).json(), self.initial.json())

        def fail_updated_output(request, data, **kwargs):
            if data["rating"] == 4:
                raise RuntimeError("serialization failed")
            return conditional_response(request, data, **kwargs)

        with patch.object(
            views, "conditional_response", side_effect=fail_updated_output
        ):
            result = self.correct({"rating": 4}, self.tag)
        self.assertEqual(result.status_code, 500)
        self.assertEqual(self.client.get(self.path).json(), self.initial.json())
