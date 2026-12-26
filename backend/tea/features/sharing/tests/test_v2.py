import logging
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import connections
from django.test import TestCase, TransactionTestCase
from django.urls import reverse
from rest_framework.test import APIClient

from config.redaction import PrivatePaths
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload

from ..models import ShareLink

NOTES = "Private tasting notes"
PRIVATE = {"enabled": False, "include_notes": False, "path": None}


def create_grant_fixture(client):
    body = dict(payload(), notes=NOTES)
    created = client.post(TASTINGS_URL, body, format="json")
    return created.json()["id"]


class SharingResourceTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_login(self.owner)
        self.pk = create_grant_fixture(self.client)
        self.detail = f"{TASTINGS_URL}{self.pk}/"
        self.path = reverse("v2-sharing", args=[self.pk])
        self.legacy = self.detail + "share/"
        self.initial = self.client.get(self.path)

    def change(self, previous, **data):
        return self.client.patch(
            self.path, data, format="json", HTTP_IF_MATCH=previous["ETag"]
        )

    def problem(self, response, status):
        self.assertEqual(response.status_code, status)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertIn("no-store", response["Cache-Control"])
        self.assertNotIn("ETag", response)
        self.assertNotIn("Location", response)
        self.assertEqual(response.json()["status"], status)
        self.assertNotIn(NOTES, str(response.json()))
        self.assertNotIn("/share/", str(response.json()))
        self.assertNotIn("revision", str(response.json()))
        return response.json()

    def check_state(self, response, expected):
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), expected)
        self.assertRegex(response["ETag"], r'^"[^"]+"$')
        self.assertIn("no-store", response["Cache-Control"])
        self.assertIn("no-transform", response["Cache-Control"])
        self.assertEqual(response["Accept-Patch"], "application/json")
        current = self.client.get(self.path)
        self.assertEqual(response.content, current.content)
        self.assertEqual(response["ETag"], current["ETag"])

    def test_issue_consent_disable_and_reissue(self):
        self.assertEqual(self.path, f"/api/v2/tastings/{self.pk}/sharing/")
        self.check_state(self.initial, PRIVATE)
        self.problem(self.change(self.initial, include_notes=True), 409)
        issued = self.change(self.initial, enabled=True)
        path = "/share/" + ShareLink.objects.get().token
        active = {**PRIVATE, "enabled": True, "path": path}
        self.check_state(issued, active)
        self.assertNotEqual(issued["ETag"], self.initial["ETag"])
        self.problem(self.change(self.initial, include_notes=True), 412)
        visible = self.change(issued, include_notes=True)
        self.check_state(visible, {**active, "include_notes": True})
        self.assertNotEqual(visible["ETag"], issued["ETag"])
        repeated = self.change(visible, enabled=True)
        self.check_state(repeated, visible.json())
        self.assertEqual(repeated["ETag"], visible["ETag"])
        self.problem(self.change(issued, enabled=False), 412)
        hidden = self.change(visible, include_notes=False)
        self.check_state(hidden, active)
        self.assertNotEqual(hidden["ETag"], issued["ETag"])
        removed = self.change(hidden, enabled=False)
        self.check_state(removed, PRIVATE)
        self.assertNotEqual(removed["ETag"], self.initial["ETag"])
        repeated = self.change(removed, enabled=False)
        self.assertEqual(repeated["ETag"], removed["ETag"])
        self.problem(self.change(self.initial, enabled=True), 412)
        self.assertFalse(ShareLink.objects.exists())
        replacement = self.change(removed, enabled=True)
        self.assertNotEqual(replacement.json()["path"], path)
        self.assertFalse(replacement.json()["include_notes"])

    def test_access_and_conditions_are_checked_before_input(self):
        initial = self.initial
        csrf = APIClient(enforce_csrf_checks=True)
        self.problem(csrf.get(self.path), 403)
        self.problem(csrf.patch(self.path, HTTP_IF_MATCH="*"), 403)
        csrf.force_login(self.owner)
        self.problem(csrf.patch(self.path, HTTP_IF_MATCH=initial["ETag"]), 403)
        other = APIClient()
        other.force_login(User.objects.create_user("other"))
        self.problem(other.get(self.path), 404)
        self.problem(other.patch(self.path, HTTP_X_SHARE_REVISION="bad"), 404)
        self.problem(self.client.patch(self.path), 428)
        revision = self.client.get(self.legacy).json()["revision"]
        for headers, status in (
            ({"HTTP_X_SHARE_REVISION": revision}, 400),
            (
                {"HTTP_X_SHARE_REVISION": revision, "HTTP_IF_MATCH": initial["ETag"]},
                400,
            ),
            ({"HTTP_IF_MATCH": "*"}, 400),
            ({"HTTP_IF_MATCH": "W/" + initial["ETag"]}, 412),
            ({"HTTP_IF_MATCH": self.client.get(self.legacy)["ETag"]}, 412),
            ({"HTTP_IF_MATCH": '"unrelated"'}, 412),
        ):
            response = self.client.patch(
                self.path, "{", content_type="application/json", **headers
            )
            self.problem(response, status)
        self.problem(
            self.client.patch(
                self.path,
                "{}",
                content_type="text/plain",
                HTTP_IF_MATCH=initial["ETag"],
            ),
            415,
        )
        self.check_state(initial, PRIVATE)
        self.assertFalse(ShareLink.objects.exists())

    def test_strict_exclusive_boolean_input(self):
        for body in (
            [],
            {},
            {"enabled": True, "include_notes": False},
            {"include_notes": "true"},
            {"enabled": 1},
            {"include_notes": None},
            {"enabled": False, "owner": self.owner.pk},
            {"unexpected": True},
        ):
            response = self.client.patch(
                self.path, body, format="json", HTTP_IF_MATCH=self.initial["ETag"]
            )
            self.problem(response, 400)
        self.check_state(self.initial, PRIVATE)
        self.assertFalse(ShareLink.objects.exists())

    def test_method_and_media_discovery(self):
        head = self.client.head(self.path)
        self.assertEqual((head.status_code, head.content), (200, b""))
        self.assertEqual(head["ETag"], self.initial["ETag"])
        options = self.client.options(self.path)
        self.assertEqual(options["Allow"], "GET, PATCH, HEAD, OPTIONS")
        self.assertEqual(options["Accept-Patch"], "application/json")
        self.problem(self.client.delete(self.path), 405)
        self.problem(self.client.get(self.path, HTTP_ACCEPT="text/html"), 406)
        self.problem(self.client.patch(self.path, HTTP_ACCEPT="text/html"), 406)

    def test_public_allowlist_and_identical_unavailable_results(self):
        issued = self.change(self.initial, enabled=True)
        path = issued.json()["path"]
        token = path.removeprefix("/share/")
        public = reverse("v2-public-tasting", args=[token])
        self.assertEqual(public, "/api/v2/public/tastings/" + token + "/")
        legacy = public.replace("/v2/", "/v1/")
        visitor = APIClient()
        other = APIClient()
        other.force_login(User.objects.create_user("other"))
        hidden = visitor.get(public)
        expected = visitor.get(legacy).json()
        self.assertEqual(hidden.json(), expected)
        self.assertEqual(
            set(expected),
            {"tea", "started_at", "rating", "tracking", "groups", "wheel"},
        )
        self.assertEqual(
            set(expected["tea"]), {"name", "type_name", "year", "producer"}
        )
        self.assertEqual(set(expected["wheel"]), {"root", "revision"})
        self.assertNotIn(token, str(expected))
        self.assertNotIn(NOTES, str(expected))
        for client in (self.client, other, visitor):
            response = client.get(public)
            self.assertEqual(response.content, hidden.content)
            self.assertIn("no-store", response["Cache-Control"])
            self.assertNotIn("ETag", response)
            self.assertNotIn("Accept-Patch", response)
            self.assertNotIn("sessionid", response.cookies)
        self.assertEqual(visitor.head(public).content, b"")
        self.problem(visitor.patch(public), 405)
        self.problem(visitor.get(public, HTTP_ACCEPT="text/html"), 406)
        visible = self.change(issued, include_notes=True)
        for client in (visitor, self.client):
            self.assertEqual(client.get(public).json(), {**expected, "notes": NOTES})
        self.change(visible, enabled=False)
        unknown = self.problem(visitor.get(public.replace(token, "missing")), 404)
        self.assertEqual(self.problem(visitor.get(public), 404), unknown)
        self.assertEqual(visitor.get(legacy).status_code, 404)
        legacy_url = self.client.get(self.legacy)
        enabled = self.client.post(self.legacy, HTTP_IF_MATCH=legacy_url["ETag"])
        next_token = enabled.json()["path"].removeprefix("/share/")
        replacement = public.replace(token, next_token)
        self.assertEqual(visitor.get(replacement).json(), expected)
        self.assertEqual(self.client.post(self.detail + "trash/").status_code, 204)
        self.assertEqual(self.problem(visitor.get(replacement), 404), unknown)
        self.problem(self.client.get(self.path), 404)
        self.problem(self.change(issued, enabled=True), 404)
        self.assertEqual(self.client.post(self.detail + "restore/").status_code, 204)
        self.assertEqual(self.problem(visitor.get(replacement), 404), unknown)
        self.problem(self.change(self.initial, enabled=True), 412)
        self.assertFalse(ShareLink.objects.exists())
        for url in (path, public, legacy, self.path):
            record = logging.LogRecord("django.request", 30, "", 1, "%s", (url,), None)
            self.assertFalse(PrivatePaths().filter(record))

    def test_failure_after_grant_change_rolls_back(self):
        with patch.object(Tasting, "save", side_effect=RuntimeError(NOTES)):
            self.problem(self.change(self.initial, enabled=True), 500)
        self.check_state(self.initial, PRIVATE)
        self.assertFalse(ShareLink.objects.exists())
        active = self.change(self.initial, enabled=True)
        with patch.object(Tasting, "save", side_effect=RuntimeError(NOTES)):
            self.problem(self.change(active, include_notes=True), 500)
            self.problem(self.change(active, enabled=False), 500)
        self.check_state(active, active.json())
        self.assertFalse(ShareLink.objects.get().include_notes)


class GrantRaceTests(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.pk = create_grant_fixture(self.client)
        self.detail = f"{TASTINGS_URL}{self.pk}/"
        self.path = reverse("v2-sharing", args=[self.pk])
        self.legacy = self.detail + "share/"
        self.initial = self.client.get(self.path)["ETag"]

    def race(self, first, second):
        ready = Barrier(2, timeout=10)

        def send(write):
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                ready.wait()
                return write(client)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            return list(pool.map(send, (first, second)))

    def enable(self, client):
        return client.patch(
            self.path, {"enabled": True}, format="json", HTTP_IF_MATCH=self.initial
        )

    def assert_one_issue(self, responses):
        self.assertCountEqual([row.status_code for row in responses], [200, 412])
        current = self.client.get(self.path)
        self.assertNotEqual(current["ETag"], self.initial)
        link = ShareLink.objects.get()
        self.assertFalse(link.include_notes)
        self.assertEqual(
            current.json(), {**PRIVATE, "enabled": True, "path": "/share/" + link.token}
        )
        self.assertEqual(
            self.client.get(self.legacy).json()["path"], current.json()["path"]
        )

    def test_two_conditional_writers_cannot_issue_twice(self):
        self.assert_one_issue(self.race(self.enable, self.enable))

    def test_v1_and_v2_issue_share_the_same_generation(self):
        tag = self.client.get(self.legacy)["ETag"]

        def legacy(client):
            return client.post(self.legacy, HTTP_IF_MATCH=tag)

        self.assert_one_issue(self.race(legacy, self.enable))

    def test_v1_consent_and_v2_withdrawal_cannot_both_commit(self):
        issued = self.enable(self.client)
        tag = self.client.get(self.legacy)["ETag"]

        def consent(client):
            return client.patch(
                self.legacy, {"include_notes": True}, format="json", HTTP_IF_MATCH=tag
            )

        def withdraw(client):
            return client.patch(
                self.path,
                {"enabled": False},
                format="json",
                HTTP_IF_MATCH=issued["ETag"],
            )

        visible, revoked = self.race(consent, withdraw)
        self.assertCountEqual([visible.status_code, revoked.status_code], [200, 412])
        current = self.client.get(self.path)
        self.assertNotEqual(current["ETag"], issued["ETag"])
        if visible.status_code == 200:
            self.assertTrue(ShareLink.objects.get().include_notes)
            self.assertEqual(current.json(), {**issued.json(), "include_notes": True})
        else:
            self.assertFalse(ShareLink.objects.exists())
            self.assertEqual(current.json(), PRIVATE)

    def test_v1_trash_always_closes_v2_issue(self):
        def trash(client):
            return client.post(self.detail + "trash/")

        issued, moved = self.race(self.enable, trash)
        self.assertIn(issued.status_code, (200, 404))
        self.assertEqual(moved.status_code, 204)
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(self.client.get(self.path).status_code, 404)
        self.assertEqual(self.client.post(self.detail + "restore/").status_code, 204)
        restored = self.client.get(self.path)
        self.assertEqual(restored.json(), PRIVATE)
        self.assertNotEqual(restored["ETag"], self.initial)
        self.assertEqual(self.enable(self.client).status_code, 412)
        self.assertFalse(ShareLink.objects.exists())
