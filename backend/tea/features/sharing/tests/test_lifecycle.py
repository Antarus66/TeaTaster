from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.contrib.auth.models import User
from django.db import connections
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink
from tea.tests.fixtures import TASTINGS_URL, payload

from .fixtures import issue_grant, purge_entry


class Sharing(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.id = self.client.post(
            TASTINGS_URL, dict(payload(), notes="private note"), format="json"
        ).json()["id"]
        self.path = f"{TASTINGS_URL}{self.id}/"

    def test_issue(self):
        path = self.path + "share/"
        tag = self.client.get(path)["ETag"]
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.post(path).status_code, 404)
        self.assertFalse(ShareLink.objects.exists())

        ready = Barrier(2, timeout=10)

        def issue(_):
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                ready.wait()
                return client.post(path, HTTP_IF_MATCH=tag)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            responses = list(pool.map(issue, range(2)))
        self.assertCountEqual([r.status_code for r in responses], [200, 412])
        issued = next(r for r in responses if r.status_code == 200)
        self.client.force_authenticate(self.owner)
        self.assertEqual(issue_grant(self.client, path).json(), issued.json())
        self.assertEqual(ShareLink.objects.count(), 1)

    def test_public_strengths_are_scoped_to_the_saved_group(self):
        body = payload()
        lemon = body["groups"][0]["picks"][0]
        for group, value in zip(body["groups"], (4, 2), strict=True):
            group["intensities"] = {lemon: value}
        pk = self.client.post(TASTINGS_URL, body, format="json").json()["id"]
        private = f"{TASTINGS_URL}{pk}/"
        token = (
            issue_grant(self.client, private + "share/").json()["path"].split("/")[-1]
        )
        path = f"/api/v1/public/tastings/{token}/"
        anon = APIClient()
        public = anon.get(path).json()
        self.assertEqual(public["groups"], self.client.get(private).json()["groups"])
        self.assertEqual(
            [g["intensities"] for g in public["groups"]], [{lemon: 4}, {lemon: 2}]
        )
        self.assertNotIn("draft_id", public)
        self.client.post(private + "trash/")
        self.assertEqual(anon.get(path).status_code, 404)
        self.client.post(private + "restore/")
        self.assertEqual(anon.get(path).status_code, 404)
        self.client.post(private + "trash/")
        self.assertEqual(purge_entry(self.client, pk).status_code, 204)
        self.assertEqual(anon.get(path).status_code, 404)

    def test_public_lifecycle(self):
        token = (
            issue_grant(self.client, self.path + "share/").json()["path"].split("/")[-1]
        )
        path = "/api/v1/public/tastings/" + token + "/"
        anon = APIClient()
        unknown = anon.get("/api/v1/public/tastings/unknown/")
        res = anon.get(path)
        self.assertIn("no-store", res["Cache-Control"])
        data = res.json()
        self.assertEqual(
            set(data),
            {"tea", "started_at", "rating", "tracking", "groups", "wheel"},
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
        self.assertEqual(anon.get(path).json(), unknown.json())
        self.client.post(self.path + "trash/")
        self.assertEqual(purge_entry(self.client, self.id).status_code, 204)
        self.assertEqual(anon.get(path).json(), unknown.json())
        self.assertFalse(ShareLink.objects.exists())

    def test_management(self):
        path = self.path + "share/"
        initial = self.client.get(path).json()
        self.assertIsNone(initial["path"])
        self.assertFalse(ShareLink.objects.exists())

        def headers(state):
            return {"HTTP_X_SHARE_REVISION": state["revision"]}

        active = self.client.post(path, **headers(initial)).json()
        self.assertEqual(self.client.post(path, **headers(active)).json(), active)
        self.assertEqual(self.client.get(path).json(), active)
        self.assertFalse(active["include_notes"])
        public = "/api/v1/public/tastings/" + active["path"].split("/")[-1] + "/"
        anon = APIClient()
        csrf = APIClient(enforce_csrf_checks=True)
        csrf.force_login(self.owner)
        other = APIClient()
        other.force_authenticate(User.objects.create_user("other"))
        for client, expected in [(other, 404), (anon, 403), (csrf, 403)]:
            for method in ["post", "patch", "delete"] + (
                [] if client == csrf else ["get"]
            ):
                result = getattr(client, method)(path, **headers(active))
                self.assertEqual(result.status_code, expected)
                self.assertIn("no-store", result["Cache-Control"])
                self.assertNotIn("ETag", result)
                self.assertNotIn(active["revision"], str(result.json()))
                self.assertNotIn(active["path"], str(result.json()))
        self.assertNotIn("notes", anon.get(public).json())

        def consent(state, flag):
            return self.client.patch(
                path, {"include_notes": flag}, format="json", **headers(state)
            )

        self.assertEqual(consent(active, "true").status_code, 400)
        visible = consent(active, True).json()
        self.assertEqual(self.client.post(path, **headers(visible)).json(), visible)
        self.assertEqual(anon.get(public).json()["notes"], "private note")
        hidden = consent(visible, False).json()
        self.assertNotIn("notes", anon.get(public).json())
        self.assertEqual(consent(visible, True).status_code, 409)
        self.assertEqual(self.client.delete(path).status_code, 428)
        removed = self.client.delete(path, **headers(hidden)).json()
        self.assertIsNone(removed["path"])
        self.assertEqual(self.client.delete(path, **headers(removed)).json(), removed)
        self.assertEqual(self.client.post(path, **headers(initial)).status_code, 409)
        self.assertEqual(consent(hidden, True).status_code, 409)
        replacement = self.client.post(path, **headers(removed)).json()
        self.assertNotEqual(replacement["path"], active["path"])
        self.assertFalse(replacement["include_notes"])
        self.assertEqual(self.client.delete(path, **headers(hidden)).status_code, 409)
        self.assertEqual(self.client.get(path).json(), replacement)
        self.assertEqual(
            anon.get(public).json(), anon.get("/api/v1/public/tastings/unknown/").json()
        )
        self.assertEqual(self.client.get(self.path).json()["notes"], "private note")

    def test_trash_races_issue(self):
        ready = Barrier(2, timeout=10)

        tag = self.client.get(self.path + "share/")["ETag"]

        def send(action):
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                if action != "restore":
                    ready.wait()
                headers = {"HTTP_IF_MATCH": tag} if action == "share" else {}
                return client.post(self.path + action + "/", **headers).status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            issue, trash = pool.map(send, ("share", "trash"))
        self.assertIn(issue, (200, 404))
        self.assertEqual(trash, 204)
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(send("restore"), 204)
        self.assertIsNone(self.client.get(self.path + "share/").json()["path"])

    def test_grant_migration(self):
        from django.db import connection
        from django.db.migrations.executor import MigrationExecutor
        from django.db.migrations.recorder import MigrationRecorder
        from django.urls import reverse
        from django.utils.timezone import now

        other = self.client.post(TASTINGS_URL, payload(), format="json").json()["id"]
        target = [("tea", "0009_share_privacy")]
        try:
            old = (
                MigrationExecutor(connection)
                .migrate([("tea", "0008_pick_intensity")])
                .apps
            )
            old.get_model("tea", "Tasting").objects.filter(pk=other).update(
                deleted_at=now()
            )
            links = old.get_model("tea", "ShareLink").objects
            token = links.create(tasting_id=self.id).token
            trashed = links.create(tasting_id=other).token
        finally:
            MigrationExecutor(connection).migrate(target)
            latest = MigrationExecutor(connection)
            latest.migrate(latest.loader.graph.leaf_nodes())
        self.assertIn(target[0], MigrationRecorder(connection).applied_migrations())
        link = ShareLink.objects.get()
        self.assertTrue(link.token == token)
        self.assertFalse(link.include_notes)
        self.assertEqual(link.tasting.notes, "private note")
        visitor = APIClient()
        active = reverse("v2-public-tasting", args=[token])
        removed = reverse("v2-public-tasting", args=[trashed])
        unknown = reverse("v2-public-tasting", args=["unknown"])
        for media in ("application/json", "application/vnd.tea-taster+json"):
            result = visitor.get(active, HTTP_ACCEPT=media)
            self.assertEqual(result.status_code, 200)
            body = result.json()
            if media != "application/json":
                self.assertEqual(body["_links"], {})
                self.assertEqual(body["_actions"], {})
                body = body["data"]
            self.assertTrue("notes" not in body and "owner" not in body)
            unavailable = visitor.get(removed, HTTP_ACCEPT=media)
            self.assertEqual(unavailable.status_code, 404)
            expected = visitor.get(unknown, HTTP_ACCEPT=media)
            self.assertTrue(unavailable.content == expected.content)
            for response in (result, unavailable):
                self.assertIn("no-store", response["Cache-Control"])
                self.assertFalse(b"private note" in response.content)

    def test_log_filter_with_share_paths(self):
        import logging

        from config.redaction import PrivatePaths

        for path in ("/share/fixture", "/api/v1/public/tastings/fixture/"):
            record = logging.LogRecord(
                "django.request", 30, "", 1, "Missing: %s", (path,), None
            )
            self.assertFalse(PrivatePaths().filter(record))
