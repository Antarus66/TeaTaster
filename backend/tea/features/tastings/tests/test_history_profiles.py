from uuid import uuid4

from django.test import TestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.wheels.models import CatalogNode
from tea.features.wheels.seeding import print_edition
from tea.features.wheels.services import publish
from tea.tests.fixtures import accepted_member, payload

from ..models import ObservationGroup, Tasting
from ..queries import get_timeline
from ..serializers import TimelineSerializer
from ..snapshots import drawing

URL = "/api/v2/tastings/"
MEDIA = "application/vnd.tea-taster+json"


class HistoryProfileTests(TestCase):
    def setUp(self):
        self.owner = accepted_member("history")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.body = payload()

    def save(self, **changes):
        body = self.body | {"draft_id": str(uuid4())} | changes
        result = self.client.post(URL, body, format="json")
        self.assertEqual(result.status_code, 201)
        self.assertEqual(set(result.json()), {"id", "draft_id"})
        return result.json()["id"]

    def page(self, queries=5, **filters):
        with self.assertNumQueries(queries):
            page = get_timeline(self.owner, {"zone": "UTC"} | filters)
        with self.assertNumQueries(0):
            return TimelineSerializer(page).data

    def test_sparse_profile_preserves_inner_picks_and_unset_strength(self):
        print_edition()
        self.body = payload()
        lemon = self.body["groups"][0]["picks"][0]
        lime, sweet = [
            str(CatalogNode.objects.get(seed=k).id) for k in ("lime", "taste-sweet")
        ]
        groups = [
            {"number": 1, "picks": [lemon, lime, sweet], "intensities": {lemon: 2}},
            {"number": 3, "picks": [lemon], "intensities": {lemon: 5}},
        ]
        pk = self.save(groups=groups, notes="private")
        page = self.page(aroma=lemon)
        card = page["results"][0]
        self.assertEqual(card["profile"]["groups"], groups)
        self.assertEqual([x["id"] for x in card["choices"]], [lemon, lime, sweet])
        self.assertNotIn("notes", card)
        detail = self.client.get(f"{URL}{pk}/").json()
        self.assertNotIn("profile", detail)
        (face,) = page["profile_faces"]
        self.assertEqual(face["publication_id"], detail["wheel"]["id"])
        self.assertEqual(face["edition"], detail["wheel"]["edition"])
        self.assertNotIn("root", face)
        layout = face["drawing"]
        self.assertEqual(len(layout["slots"]), 142)
        self.assertEqual(layout["bands"][0]["start"], 0)
        self.assertTrue(any(b.get("ring") == "taste" for b in layout["bands"]))
        self.assertEqual(layout["slots"][0]["cs"], "Malina")
        self.assertIsNone(drawing({"children": []}))

    def test_page_scope_and_equal_times(self):
        first = self.save()
        self.page()
        node = CatalogNode.objects.get(seed="lemon")
        node.en = "Earlier spring"
        newer = publish(node, self.body["wheel"])
        ids = [self.save(wheel=newer.pk) for _ in range(19)]
        page = self.page()
        self.assertEqual(len(page["profile_faces"]), 2)
        self.assertEqual([row["id"] for row in page["results"]], ids[::-1] + [first])
        self.assertEqual(page["results"][0]["choices"][0]["en"], node.en)
        self.assertEqual(page["results"][-1]["choices"][0]["en"], "Lemon")
        self.save(wheel=newer.pk)
        self.assertEqual(len(self.page()["profile_faces"]), 1)
        self.assertEqual(
            self.page(page=2)["profile_faces"][0]["publication_id"], self.body["wheel"]
        )
        self.assertEqual(self.page(queries=4, page=3)["profile_faces"], [])

    def test_tracking_and_owner_scope(self):
        pick = self.body["groups"][0]["picks"]
        pk = self.save(tracking=False, groups=[{"picks": pick}])
        other = self.save()
        ObservationGroup.objects.create(tasting_id=other, key=2)
        page = self.page()
        self.assertEqual(
            page["results"][0]["profile"]["groups"][1], {"number": 2, "picks": []}
        )
        Tasting.objects.filter(pk=other).update(deleted_at=now(), entry_version=uuid4())
        self.client.force_authenticate(accepted_member("other"))
        self.save()
        self.client.force_authenticate(self.owner)
        plain = self.client.get(URL)
        envelope = self.client.get(URL, HTTP_ACCEPT=MEDIA)
        self.assertIn("no-store", envelope["Cache-Control"])
        self.assertEqual(envelope.json()["data"], plain.json())
        (card,) = plain.json()["results"]
        self.assertEqual(card["id"], pk)
        self.assertEqual(card["profile"]["groups"], [{"picks": pick}])
        self.assertEqual(self.client.get(URL, {"zone": "invalid"}).status_code, 400)
        self.assertEqual(self.client.get(URL, HTTP_ACCEPT="text/html").status_code, 406)
        self.assertEqual(APIClient().get(URL).status_code, 403)
