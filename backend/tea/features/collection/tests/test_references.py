from uuid import uuid4

from django.contrib.auth.models import User
from django.test import Client, TestCase

from tea.features.collection.models import Tea
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload

JSON = "application/json"


class CollectionReferenceTests(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_user("member"))
        self.submission = payload()

    def save_tasting(self):
        return self.client.post(TASTINGS_URL, self.submission, content_type=JSON)

    def test_inline_tea_rejects_archive_and_server_fields(self):
        fields = self.submission["inline"]
        for key in ("archive", "owner", "id", "type_name", "archived_at", "extra"):
            with self.subTest(key=key):
                self.submission["inline"] = {**fields, key: False}
                response = self.save_tasting()
                self.assertEqual(response.status_code, 400)
                self.assertEqual(
                    response.json(), {"inline": {"detail": "Unexpected fields"}}
                )
        self.assertFalse(Tea.objects.exists())
        self.assertFalse(Tasting.objects.exists())

    def test_five_tastings_follow_the_same_tea_after_correction_and_archive(self):
        self.submission["inline"]["year"] = 2025
        first = self.save_tasting()
        self.assertEqual(first.status_code, 201)
        tea = Tea.objects.get()
        del self.submission["inline"]
        self.submission["tea"] = tea.pk
        for _ in range(4):
            self.submission["draft_id"] = str(uuid4())
            self.assertEqual(self.save_tasting().status_code, 201)

        detail = f"{TASTINGS_URL}{first.json()['id']}/"
        share = detail + "share/"
        tag = self.client.get(share)["ETag"]
        link = self.client.post(share, HTTP_IF_MATCH=tag).json()["path"]
        public = "/api/v1/public/tastings/" + link.removeprefix("/share/") + "/"
        visitor = Client()
        self.assertEqual(visitor.get(public).json()["tea"]["producer"], "")

        url = f"/api/v1/teas/{tea.pk}/"
        for change in ({"producer": "Farm"}, {"archive": True}):
            update = self.client.patch(url, change, content_type=JSON)
            self.assertEqual(update.status_code, 200)
            results = self.client.get(TASTINGS_URL).json()["results"]
            self.assertEqual(len(results), 5)
            for row in results:
                self.assertEqual(row["tea"], update.json())
            self.assertEqual(self.client.get(detail).json()["tea"], update.json())
            self.assertEqual(
                visitor.get(public).json()["tea"],
                {
                    "name": tea.name,
                    "type_name": tea.type.name,
                    "producer": "Farm",
                    "year": 2025,
                },
            )

        self.submission["draft_id"] = str(uuid4())
        rejected = self.save_tasting()
        self.assertEqual(rejected.status_code, 400)
        self.assertEqual(rejected.json(), ["Tea unavailable. Choose another tea."])
        self.assertEqual(Tasting.objects.filter(tea=tea).count(), 5)
