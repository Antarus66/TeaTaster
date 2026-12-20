import uuid
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import IntegrityError, connections, transaction
from django.test import TestCase, TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from .catalog import publish, seed
from .models import CatalogNode, ObservationGroup, Pick, Tasting, Tea, TeaType
from .tastings import Submission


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
        Pick.objects.create(group=group, node=leaf)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Pick.objects.create(group=group, node=leaf)


def payload():
    version = seed()
    leaf = CatalogNode.objects.get(seed="lemon")
    return dict(
        draft_id=str(uuid.uuid4()),
        started_at=now().isoformat(),
        wheel=version.pk,
        inline={
            "name": "Tea",
            "type": TeaType.objects.get_or_create(name="Green")[0].pk,
        },
        tracking=True,
        groups=[
            {"number": i, "picks": [str(leaf.id)], "temperature": 82} for i in (1, 5)
        ],
    )


class Validation(TestCase):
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


url = "/api/v1/tastings/"


class Save(TransactionTestCase):
    def test_race(self):
        user = User.objects.create_user("test")
        data = payload()

        def send(body):
            try:
                client = APIClient()
                client.force_authenticate(user)
                return client.post(url, body, format="json").status_code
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
    def test_patch(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        data = payload()
        path = url + str(client.post(url, data, format="json").json()["id"]) + "/"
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
