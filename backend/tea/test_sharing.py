from concurrent.futures import ThreadPoolExecutor

from django.contrib.auth.models import User
from django.db import connections
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from .models import ShareLink
from .test_tastings import payload, url


class Sharing(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.id = self.client.post(url, payload(), format="json").json()["id"]
        self.path = f"{url}{self.id}/"

    def test_issue(self):
        path = self.path + "share/"
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.post(path).status_code, 404)
        self.assertFalse(ShareLink.objects.exists())

        def issue(_):
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                return client.post(path).json()["path"]
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            links = list(pool.map(issue, range(2)))
        self.assertEqual(links, [issue(None)] * 2)
        self.assertEqual(ShareLink.objects.count(), 1)

    def test_public_strengths_are_scoped_to_the_saved_group(self):
        body = payload()
        lemon = body["groups"][0]["picks"][0]
        for group, value in zip(body["groups"], (4, 2)):
            group["intensities"] = {lemon: value}
        pk = self.client.post(url, body, format="json").json()["id"]
        private = f"{url}{pk}/"
        token = self.client.post(private + "share/").json()["path"].split("/")[-1]
        path = f"/api/v1/public/tastings/{token}/"
        anon = APIClient()
        public = anon.get(path).json()
        self.assertEqual(public["groups"], self.client.get(private).json()["groups"])
        self.assertEqual([g["intensities"] for g in public["groups"]], [{lemon: 4}, {lemon: 2}])
        self.assertNotIn("draft_id", public)
        self.client.post(private + "trash/")
        self.assertEqual(anon.get(path).status_code, 404)
        self.client.post(private + "restore/")
        self.assertEqual(anon.get(path).json(), public)
        self.client.post(private + "trash/")
        self.client.post("/api/v1/trash/empty/", {"ids": [pk]}, format="json")
        self.assertEqual(anon.get(path).status_code, 404)

    def test_public_lifecycle(self):
        token = self.client.post(self.path + "share/").json()["path"].split("/")[-1]
        path = "/api/v1/public/tastings/" + token + "/"
        anon = APIClient()
        unknown = anon.get("/api/v1/public/tastings/unknown/")
        res = anon.get(path)
        self.assertIn("no-store", res["Cache-Control"])
        data = res.json()
        self.assertEqual(
            set(data),
            {"tea", "started_at", "rating", "notes", "tracking", "groups", "wheel"},
        )
        self.assertEqual(set(data["tea"]), {"name", "type_name", "producer", "year"})
        self.assertEqual(set(data["wheel"]), {"root", "revision"})
        self.assertEqual(
            set(data["groups"][0]),
            {"picks", "temperature", "volume", "weight", "seconds", "number"},
        )
        self.assertEqual(anon.patch(path).status_code, 405)
        self.client.post(self.path + "trash/")
        self.assertEqual(anon.get(path).json(), unknown.json())
        self.assertEqual(self.client.post(self.path + "share/").status_code, 404)
        self.client.post(self.path + "restore/")
        self.assertEqual(anon.get(path).json(), data)
        self.client.post(self.path + "trash/")
        self.client.post("/api/v1/trash/empty/", {"ids": [self.id]}, format="json")
        self.assertEqual(anon.get(path).json(), unknown.json())
        self.assertFalse(ShareLink.objects.exists())
