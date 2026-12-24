import uuid
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import IntegrityError, connections, transaction
from django.test import TestCase, TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from .features.wheels.seeding import print_edition, seed
from .features.wheels.services import publish
from .models import CatalogNode, ObservationGroup, Pick, Tasting, Tea, TeaType
from .tastings import Submission
from .tests.fixtures import TASTINGS_URL, payload


class Constraints(TestCase):
    def test_group_and_pick(self):
        user = User.objects.create_user("test")
        tea = Tea.objects.create(name="Test", owner=user, type=TeaType.objects.first())
        tasting = Tasting.objects.create(
            owner=user,
            tea=tea,
            wheel=seed(),
            draft_id=uuid.uuid4(),
            tracking=True,
            started_at=now(),
        )
        group = ObservationGroup.objects.create(tasting=tasting, key=1)
        for key in (-1, 1, 21):
            with self.assertRaises(IntegrityError), transaction.atomic():
                ObservationGroup.objects.create(tasting=tasting, key=key)
        leaf = CatalogNode.objects.filter(kind="leaf").first()
        pick = Pick.objects.create(group=group, node=leaf)
        self.assertIsNone(pick.intensity)
        for strength in (0, 6):
            with self.assertRaises(IntegrityError), transaction.atomic():
                Pick.objects.filter(pk=pick.pk).update(intensity=strength)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Pick.objects.create(group=group, node=leaf)


class Validation(TestCase):
    def test_bad_strengths_reject_entire_submission(self):
        body = payload()
        body["wheel"] = print_edition().pk
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        first, other = body["groups"]
        lemon = first["picks"][0]
        rose = str(CatalogNode.objects.get(seed="rose").pk)
        other["picks"].append(rose)
        invalid = [
            None,
            [],
            "4",
            2,
            {"bad": 1},
            {rose: 2},
            {str(uuid.uuid4()): 2},
            {lemon: 1, lemon.replace("-", ""): 5},
        ]
        invalid.extend({lemon: n} for n in (0, 6, 2.5, "3", True, False, None))
        for value in invalid:
            with self.subTest(value=value):
                first["intensities"] = value
                self.assertEqual(
                    client.post(TASTINGS_URL, body, format="json").status_code, 400
                )
        for seed_name in ["taste-sweet", "character-fresh", "taste"]:
            node = str(CatalogNode.objects.get(seed=seed_name).pk)
            first.update(picks=[node], intensities={node: 4})
            self.assertEqual(
                client.post(TASTINGS_URL, body, format="json").status_code, 400
            )
        for model in [Tea, Tasting, ObservationGroup, Pick]:
            self.assertFalse(model.objects.exists())

    def test_strength_uses_pinned_version(self):
        body = payload()
        group = body["groups"][0]
        group["intensities"] = {}
        self.assertTrue(Submission(data=body).is_valid())
        lemon = CatalogNode.objects.get(seed="lemon")
        group["intensities"] = {str(lemon.id): 4}
        lemon.retired = True
        publish(lemon, body["wheel"])
        self.assertTrue(Submission(data=body).is_valid())

    def test_strict(self):
        data = payload()
        leaf = CatalogNode.objects.get(seed="lemon")
        leaf.retired = True
        publish(leaf, data["wheel"])
        self.assertTrue(Submission(data=data).is_valid())
        group = data["groups"][0]
        for bad in [
            {"rating": 0},
            {"rating": 6},
            {"rating": 2.5},
            {"tea": 4},
            {"groups": []},
            {"tracking": False},
            {"groups": [group, group]},
            {"groups": [{"picks": group["picks"]}]},
        ] + [
            {"groups": [{**group, **item}]}
            for item in [
                {"number": 21},
                {"number": 0},
                {"picks": []},
                {"weight": -1},
                {"session": 1},
                {"picks": [str(leaf.parent_id)]},
                {"picks": [str(uuid.uuid4())]},
            ]
        ]:
            self.assertFalse(Submission(data={**data, **bad}).is_valid(), bad)


class Save(TransactionTestCase):
    def test_race(self):
        user = User.objects.create_user("test")
        data = payload()

        def send(body):
            try:
                client = APIClient()
                client.force_authenticate(user)
                return client.post(TASTINGS_URL, body, format="json").status_code
            finally:
                connections.close_all()

        with patch.object(Pick.objects, "bulk_create", side_effect=RuntimeError):
            self.assertRaises(RuntimeError, send, data)
        self.assertFalse(Tea.objects.exists())
        with ThreadPoolExecutor(2) as pool:
            self.assertEqual(sorted(pool.map(send, [data, data])), [200, 201])
        self.assertEqual(send({**data, "rating": 4}), 409)
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(Tasting.objects.count(), 1)
        self.assertEqual(Pick.objects.count(), 2)
        del data["inline"]
        data.update(draft_id=str(uuid.uuid4()), tea=Tea.objects.get().pk)
        Tea.objects.update(archived_at=now())
        self.assertEqual(send(data), 400)
        Tea.objects.update(archived_at=None, owner=User.objects.create_user("other"))
        self.assertEqual(send(data), 400)


class DetailTests(TestCase):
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
