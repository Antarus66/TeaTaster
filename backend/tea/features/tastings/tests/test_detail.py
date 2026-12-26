from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import Tasting
from tea.features.wheels.models import CatalogNode
from tea.tests.fixtures import TASTINGS_URL, payload


class CorrectionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.client.force_authenticate(User.objects.create_user("owner"))
        saved = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.path = f"{TASTINGS_URL}{saved['id']}/"
        share = self.path + "share/"
        revision = self.client.get(share).json()["revision"]
        self.grant = self.client.post(share, HTTP_X_SHARE_REVISION=revision).json()
        self.assertIsNotNone(self.grant["path"])
        self.original = self.client.get(self.path).json()

    def correct(self):
        changes = {
            "rating": 5,
            "notes": "corrected",
            "groups": [{"number": 1, "temperature": 97}],
        }
        return self.client.patch(self.path, changes, format="json")

    def test_active_tasting_lock_has_no_related_joins(self):
        with CaptureQueriesContext(connection) as captured:
            response = self.correct()
        self.assertEqual(response.status_code, 200)
        locks = [q["sql"] for q in captured if "FOR UPDATE" in q["sql"]]
        self.assertEqual(len(locks), 1)
        self.assertIn('FROM "tea_tasting"', locks[0])
        self.assertNotIn(" JOIN ", locks[0])
        self.assertEqual(self.client.get(self.path).json(), response.json())

    def assert_rolled_back(self):
        self.assertEqual(self.client.get(self.path).json(), self.original)
        self.assertEqual(self.client.get(self.path + "share/").json(), self.grant)

    def test_failed_write_rolls_back_earlier_measurements(self):
        def fail_write(**kwargs):
            self.assertEqual(Tasting.objects.get().groups.get(key=1).temperature, 97)
            raise RuntimeError("write failed")

        with (
            patch.object(Tasting, "save", side_effect=fail_write),
            self.assertRaisesMessage(RuntimeError, "write failed"),
        ):
            self.correct()
        self.assert_rolled_back()

    def test_failed_response_rolls_back_metadata_and_measurements(self):
        def fail_response(data):
            self.assertEqual(data["groups"][0]["temperature"], 97)
            self.assertEqual(data["rating"], 5)
            self.assertEqual(Tasting.objects.get().notes, "corrected")
            raise RuntimeError("response failed")

        with (
            patch("tea.features.tastings.views.Response", side_effect=fail_response),
            self.assertRaisesMessage(RuntimeError, "response failed"),
        ):
            self.correct()
        self.assert_rolled_back()


class DetailTests(TestCase):
    def test_corrections_reject_rewriting_observations(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("owner"))
        body = payload()
        saved = client.post(TASTINGS_URL, body, format="json").json()
        path = f"{TASTINGS_URL}{saved['id']}/"
        original = client.get(path).json()
        unknown = {"detail": "Unexpected fields"}
        invalid_group = {"groups": {"0": unknown}}
        for change, expected in (
            ({"tracking": False}, unknown),
            ({"wheel": body["wheel"] + 1}, unknown),
            ({"started_at": "2023-01-01T00:00:00Z"}, unknown),
            ({"saved_at": "2023-01-01T00:00:00Z"}, unknown),
            ({"groups": [{"number": 1, "picks": []}]}, invalid_group),
            ({"groups": [{"number": 1, "intensities": {}}]}, invalid_group),
            (
                {"groups": [{"number": 2, "weight": 4}]},
                ["Expected distinct existing groups and measurements"],
            ),
        ):
            with self.subTest(change=change):
                result = client.patch(path, change | {"rating": 3}, format="json")
                self.assertEqual(result.status_code, 400)
                self.assertEqual(result.json(), expected)
                self.assertEqual(client.get(path).json(), original)

    def test_strengths_survive_replay_and_metadata_changes(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        body = payload()
        first, second = body["groups"]
        lemon = first["picks"][0]
        first["picks"].append(str(CatalogNode.objects.get(seed="rose").pk))
        first["intensities"] = {lemon.upper(): 4}
        second["intensities"] = {lemon: 2}
        created = client.post(TASTINGS_URL, body, format="json")
        self.assertEqual(created.status_code, 201)
        path = TASTINGS_URL + str(created.json()["id"]) + "/"
        replay = client.post(TASTINGS_URL, body, format="json")
        self.assertEqual(replay.status_code, 200)
        self.assertEqual(replay.json(), created.json())
        second["intensities"][lemon] = 3
        self.assertEqual(
            client.post(TASTINGS_URL, body, format="json").status_code, 409
        )
        self.assertEqual((Tasting.objects.count(), Tea.objects.count()), (1, 1))
        invalid = {"groups": [{"number": 1, "intensities": {lemon: 3}}]}
        self.assertEqual(client.patch(path, invalid, format="json").status_code, 400)
        result = client.patch(path, {"rating": 5}, format="json").json()
        self.assertEqual(
            [g["intensities"] for g in result["groups"]], [{lemon: 4}, {lemon: 2}]
        )
        self.assertEqual(client.get(path).json(), result)
        choices = client.get(TASTINGS_URL).json()["results"][0]["choices"]
        self.assertEqual(len(choices), 2)
        self.assertTrue(
            all(
                "intensity" not in item and "intensities" not in item
                for item in choices
            )
        )

    def test_untracked_strengths_and_omissions(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        for strength in [1, 5, None]:
            body = payload()
            picks = body["groups"][0]["picks"]
            values = {picks[0]: strength} if strength else {}
            body.update(
                tracking=False, groups=[{"picks": picks, "intensities": values}]
            )
            receipt = client.post(TASTINGS_URL, body, format="json").json()
            (group,) = client.get(f"{TASTINGS_URL}{receipt['id']}/").json()["groups"]
            self.assertNotIn("number", group)
            self.assertEqual(group["picks"], picks)
            if values:
                self.assertEqual(group["intensities"], values)
            else:
                self.assertNotIn("intensities", group)

    def test_patch(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        data = payload()
        path = (
            TASTINGS_URL
            + str(client.post(TASTINGS_URL, data, format="json").json()["id"])
            + "/"
        )
        original = client.get(path).json()
        for change in (
            {"started_at": now().isoformat()},
            {"groups": [{"number": 1, "picks": []}]},
            {"wheel": 2},
            {"groups": [{"number": 1, "weight": 2}, {"number": 2, "weight": 4}]},
        ):
            self.assertEqual(
                client.patch(path, {"rating": 3, **change}, format="json").status_code,
                400,
            )
            self.assertEqual(client.get(path).json(), original)
        Tea.objects.update(producer="Farm")
        updated = client.patch(
            path,
            {"rating": 5, "notes": "New", "groups": [{"number": 5, "weight": 2}]},
            format="json",
        ).json()
        self.assertEqual(updated["tea"]["producer"], "Farm")
        self.assertEqual(updated["groups"][1]["weight"], 2)
        self.assertEqual(updated["started_at"], original["started_at"])
        client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(client.get(path).status_code, 404)
