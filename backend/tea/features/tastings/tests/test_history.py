import uuid

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class TimelineTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user("test")
        self.client.force_authenticate(self.user)

    def test_card_choices(self):
        from django.db import connection
        from django.test.utils import CaptureQueriesContext

        from tea.features.wheels.models import CatalogNode
        from tea.features.wheels.seeding import print_edition, seed
        from tea.features.wheels.services import publish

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
        lemon.cs = "Citronová kůra"
        lemon.color = "#010203"
        publish(lemon, data["wheel"])
        self.client.post(TASTINGS_URL, payload(), format="json")
        rows = self.client.get(TASTINGS_URL, {"aroma": ids["lemon"]}).json()["results"]
        self.assertEqual(rows[0]["choices"][0]["en"], "New")
        self.assertEqual(rows[0]["choices"][0]["cs"], "Citronová kůra")
        options = self.client.get(TASTINGS_URL).json()["aromas"]
        self.assertEqual(
            [o["cs"] for o in options if o["id"] == ids["lemon"]], ["Citronová kůra"]
        )
        self.assertEqual(rows[0]["choices"][0]["color"], "#010203")
        self.assertEqual(len(rows[2]["choices"]), 4)
        picks = {c["id"]: c for c in rows[2]["choices"]}
        self.assertEqual(picks[ids["lemon"]]["color"], "#de9982")
        self.assertEqual(picks[ids["taste-sweet"]]["color"], "white")
        self.assertEqual(picks[ids["lemon"]]["en"], "Lemon")
        self.assertEqual(picks[ids["lemon"]]["cs"], "Citron")
        self.assertEqual(picks[ids["lime"]]["cs"], "Vápno")
        self.assertEqual(picks[ids["lime-fruit"]]["cs"], "Limetka")
        self.assertNotIn("choices", self.client.get(f"{TASTINGS_URL}{pk}/").json())
        self.client.post(f"{TASTINGS_URL}{pk}/trash/")
        self.assertNotIn(
            "choices", self.client.get("/api/v1/trash/").json()["results"][0]
        )

    def test_same_czech_name_preserves_ids_and_page_query_count(self):
        from django.db import connection
        from django.test.utils import CaptureQueriesContext

        from tea.features.wheels.models import CatalogNode
        from tea.features.wheels.services import publish

        first = payload()
        self.client.post(TASTINGS_URL, first, format="json")
        with CaptureQueriesContext(connection) as single:
            self.client.get(TASTINGS_URL)

        other = CatalogNode.objects.get(seed="lime-fruit")
        other.cs = "Citron"
        publish(other, first["wheel"])
        data = payload()
        data["groups"][0]["picks"].append(str(other.pk))
        for _ in range(19):
            data["draft_id"] = str(uuid.uuid4())
            self.client.post(TASTINGS_URL, data, format="json")

        with CaptureQueriesContext(connection) as full:
            timeline = self.client.get(TASTINGS_URL).json()
        self.assertEqual(len(single), len(full))
        self.assertEqual(len(timeline["results"]), 20)
        expected = data["groups"][0]["picks"]
        self.assertEqual([x["id"] for x in timeline["results"][0]["choices"]], expected)
        self.assertCountEqual(
            [x["id"] for x in timeline["aromas"] if x["cs"] == "Citron"], expected
        )
        filtered = self.client.get(TASTINGS_URL, {"aroma": str(other.pk)}).json()
        self.assertEqual(filtered["total"], 19)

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
        from tea.features.wheels.models import CatalogNode
        from tea.features.wheels.services import publish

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
