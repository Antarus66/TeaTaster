import uuid
from concurrent.futures import ThreadPoolExecutor

from django.contrib.auth.models import User
from django.db import connections, transaction
from django.test import TestCase, TransactionTestCase
from rest_framework.test import APIClient

from .models import ObservationGroup, Pick, Tasting, Tea, WheelVersion
from .tests.fixtures import TASTINGS_URL, payload


class TimelineTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user("test")
        self.client.force_authenticate(self.user)

    def test_card_choices(self):
        from django.db import connection
        from django.test.utils import CaptureQueriesContext

        from .features.wheels.seeding import print_edition, seed
        from .features.wheels.services import publish
        from .models import CatalogNode

        seed()
        print_edition()
        data = payload()
        nodes = CatalogNode.objects.in_bulk(field_name="id")
        ids = {n.seed: str(n.pk) for n in nodes.values()}
        data["groups"][0]["picks"].extend(
            ids[k] for k in ("lime", "lime-fruit", "taste-sweet")
        )
        pk = self.client.post(TASTINGS_URL, data, format="json").json()["id"]
        with CaptureQueriesContext(connection) as one:
            self.client.get(TASTINGS_URL)
        self.client.post(TASTINGS_URL, payload(), format="json")
        with CaptureQueriesContext(connection) as two:
            self.client.get(TASTINGS_URL)
        self.assertEqual(len(one), len(two))
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en = "New"
        lemon.color = "#010203"
        publish(lemon, data["wheel"])
        self.client.post(TASTINGS_URL, payload(), format="json")
        rows = self.client.get(TASTINGS_URL, {"aroma": ids["lemon"]}).json()["results"]
        self.assertEqual(rows[0]["choices"][0]["en"], "New")
        self.assertEqual(rows[0]["choices"][0]["color"], "#010203")
        self.assertEqual(len(rows[2]["choices"]), 4)
        picks = {c["id"]: c for c in rows[2]["choices"]}
        self.assertEqual(picks[ids["lemon"]]["color"], "#de9982")
        self.assertEqual(picks[ids["taste-sweet"]]["color"], "white")
        self.assertEqual(picks[ids["lemon"]]["en"], "Lemon")
        self.assertNotIn("choices", self.client.get(f"{TASTINGS_URL}{pk}/").json())
        self.client.post(f"{TASTINGS_URL}{pk}/trash/")
        self.assertNotIn(
            "choices", self.client.get("/api/v1/trash/").json()["results"][0]
        )

    def test_pagination(self):
        data = payload()
        for _ in range(21):
            data["draft_id"] = str(uuid.uuid4())
            self.client.post(TASTINGS_URL, data, format="json")
        first = self.client.get(TASTINGS_URL).json()
        self.assertEqual(len(first["results"]), 20)
        self.assertEqual(first["results"][0]["id"], Tasting.objects.last().id)
        self.assertEqual(
            self.client.get(TASTINGS_URL, {"page": 2}).json()["results"][0]["id"],
            Tasting.objects.first().id,
        )
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(TASTINGS_URL).json()["total"], 0)

    def test_retired_and_local_date(self):
        from .features.wheels.services import publish
        from .models import CatalogNode

        data = payload()
        data.update(rating=4, started_at="2026-03-29T21:59:59Z")
        data["inline"]["producer"] = "Farm"
        self.client.post(TASTINGS_URL, data, format="json")
        leaf = CatalogNode.objects.get(seed="lemon")
        leaf.retired = True
        publish(leaf, data["wheel"])
        filters = dict(
            name="TEA",
            producer="fa",
            type=data["inline"]["type"],
            rating=4,
            aroma=str(leaf.pk),
            start="2026-03-29",
            end="2026-03-29",
            zone="Europe/Prague",
        )
        result = self.client.get(TASTINGS_URL, filters).json()
        self.assertEqual(result["total"], 1)
        self.assertEqual(result["results"][0]["choices"][0]["en"], "Lemon")
        self.assertEqual(result["aromas"][0]["en"], "Lemon")
        self.assertEqual(
            self.client.get(TASTINGS_URL, {**filters, "rating": 2}).json()["total"], 0
        )
        Tasting.objects.update(started_at="2026-03-29T22:00:00Z")
        self.assertEqual(self.client.get(TASTINGS_URL, filters).json()["total"], 0)
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(TASTINGS_URL).json()["aromas"], [])


class TrashTests(TransactionTestCase):
    def test_scoped_purge(self):
        client = APIClient()
        owner = User.objects.create_user("test")
        other = User.objects.create_user("other")
        ids = []
        for user in [owner, owner, owner, other]:
            client.force_authenticate(user)
            pk = client.post(TASTINGS_URL, payload(), format="json").json()["id"]
            ids.append(pk)
            self.assertEqual(client.post(f"{TASTINGS_URL}{pk}/trash/").status_code, 204)
        client.force_authenticate(owner)
        self.assertEqual(
            client.post(f"{TASTINGS_URL}{ids[3]}/restore/").status_code, 404
        )

        def empty():
            try:
                worker = APIClient()
                worker.force_authenticate(owner)
                return worker.post(
                    "/api/v1/trash/empty/",
                    {"ids": [ids[0], ids[1], ids[3]]},
                    format="json",
                ).status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic():
                self.assertEqual(
                    client.post(f"{TASTINGS_URL}{ids[0]}/restore/").status_code, 204
                )
                future = pool.submit(empty)
            self.assertEqual(future.result(), 204)
        self.assertEqual(
            set(Tasting.objects.values_list("id", flat=True)), set(ids) - {ids[1]}
        )
        self.assertEqual(
            client.get("/api/v1/trash/").json()["results"][0]["id"], ids[2]
        )
        self.assertEqual(Tea.objects.count(), 4)
        self.assertEqual(WheelVersion.objects.count(), 1)
        self.assertEqual(Pick.objects.count(), 6)
        self.assertEqual(ObservationGroup.objects.count(), 6)
