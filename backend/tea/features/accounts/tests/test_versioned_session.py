"""Verify that both session resources use one authenticated identity."""

from django.contrib.auth.models import User
from django.db import connection
from django.test import Client, TestCase, override_settings
from django.test.utils import CaptureQueriesContext
from django.urls import reverse

from tea.features.accounts.models import Identity

SESSION = "/api/v2/session/"


@override_settings(FEATURE_FLAG_SDK_KEY="", FEATURE_FLAGS_FILE="")
class VersionedSessionTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def assert_private(self, response):
        self.assertIn("no-store", response["Cache-Control"])
        self.assertIn("private", response["Cache-Control"])
        self.assertIn("Cookie", response["Vary"])
        self.assertIn("Accept", response["Vary"])

    def assert_problem(self, response, status, code):
        self.assert_private(response)
        self.assertEqual(response.status_code, status)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        problem = response.json()
        self.assertEqual(set(problem), {"status", "type", "title", "detail"})
        self.assertEqual(problem["status"], status)
        self.assertEqual(problem["type"], "urn:tea-taster:problem:" + code)
        return problem

    def read(self):
        with CaptureQueriesContext(connection) as captured:
            response = self.client.get(SESSION)
            head = self.client.head(SESSION)
        for query in captured:
            self.assertNotRegex(query["sql"], r"^(INSERT|UPDATE|DELETE)")
        self.assert_private(response)
        self.assert_private(head)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/json")
        self.assertEqual((head.status_code, head.content), (200, b""))
        self.assertEqual(head["Content-Length"], response["Content-Length"])
        data = response.json()
        self.assertEqual(set(data), {"user", "csrf", "feature_flags"})
        self.assertEqual(
            data["feature_flags"],
            {
                "tea_taster_probe": False,
                "tasting_styles": False,
                "premium_wheels": False,
                "auth_github": True,
                "auth_google": True,
                "auth_facebook": True,
            },
        )
        self.assertTrue(data["csrf"])
        self.assertIn("csrftoken", self.client.cookies)
        return data

    def test_guest_discovery_and_denied_logout(self):
        self.assertEqual(reverse("v2-session"), SESSION)
        guest = self.read()
        self.assertIsNone(guest["user"])
        self.assertFalse(Identity.objects.exists())
        metadata = self.client.options(SESSION)
        self.assertEqual(metadata.status_code, 200)
        self.assertEqual(
            set(metadata["Allow"].split(", ")), {"GET", "HEAD", "DELETE", "OPTIONS"}
        )
        self.assertNotIn("Accept-Patch", metadata)
        self.assert_problem(
            self.client.delete(SESSION, HTTP_X_CSRFTOKEN=guest["csrf"]),
            403,
            "forbidden",
        )
        self.assertFalse(Identity.objects.exists())

    def test_safe_reads_expose_only_the_original_identity_and_role(self):
        for staff, admin in [
            (False, False),
            (True, False),
            (False, True),
            (True, True),
        ]:
            with self.subTest(staff=staff, admin=admin):
                account = User.objects.create_user(
                    f"owner-{staff}-{admin}", is_staff=staff, is_superuser=admin
                )
                self.client.force_login(account)
                identity = Identity.objects.get(user=account)
                user = self.read()["user"]
                self.assertEqual(
                    user,
                    {
                        "id": str(identity.pk),
                        "name": account.username,
                        "image": None,
                        "premium_styles": False,
                        "membership": {
                            "key": "free",
                            "name": "Free",
                            "benefits": [],
                            "ends_at": None,
                            "fallback": None,
                        },
                        "role": "admin" if staff and admin else "member",
                    },
                )
                self.assertEqual(
                    user,
                    self.client.get("/api/v1/session/").json()["user"]
                    | {
                        "premium_styles": False,
                        "membership": {
                            "key": "free",
                            "name": "Free",
                            "benefits": [],
                            "ends_at": None,
                            "fallback": None,
                        },
                    },
                )
                self.client.logout()

    def test_missing_identity_is_a_private_failure_without_repair(self):
        member = User.objects.create_user("private-name")
        self.client.force_login(member)
        Identity.objects.get(user=member).delete()
        problem = self.assert_problem(self.client.get(SESSION), 503, "unavailable")
        self.assertEqual(problem["detail"], "The service is temporarily unavailable.")
        head = self.client.head(SESSION)
        self.assertEqual((head.status_code, head.content), (503, b""))
        self.assert_private(head)
        self.assertFalse(Identity.objects.exists())

    def test_rejected_logout_does_not_change_the_session(self):
        self.client.force_login(User.objects.create_user("member"))
        before = self.read()
        proof = {"HTTP_X_CSRFTOKEN": before["csrf"]}
        for headers in ({}, {"HTTP_X_CSRFTOKEN": "invalid"}):
            self.assert_problem(
                self.client.delete(SESSION, **headers), 403, "forbidden"
            )
        self.assert_problem(
            self.client.delete(SESSION, HTTP_X_SHARE_REVISION="legacy", **proof),
            400,
            "invalid-input",
        )
        self.assert_problem(
            self.client.delete(
                SESSION, data={}, content_type="application/json", **proof
            ),
            400,
            "invalid-input",
        )
        for method in (self.client.get, self.client.delete):
            self.assert_problem(
                method(SESSION, HTTP_ACCEPT="text/html", **proof), 406, "not-acceptable"
            )
        unsupported = self.client.post(
            SESSION, data={}, content_type="application/json", **proof
        )
        self.assert_problem(unsupported, 405, "method-not-allowed")
        self.assertEqual(unsupported["Allow"], self.client.options(SESSION)["Allow"])
        self.assertEqual(self.read()["user"], before["user"])

    def test_delete_ends_only_the_calling_session(self):
        member = User.objects.create_user("returning")
        self.client.force_login(member)
        other = Client()
        other.force_login(member)
        before = self.read()
        previous = self.client.session.session_key
        response = self.client.delete(SESSION, HTTP_X_CSRFTOKEN=before["csrf"])
        self.assertEqual((response.status_code, response.content), (204, b""))
        self.assertNotIn("Content-Type", response)
        self.assert_private(response)
        self.assertIsNone(self.read()["user"])
        self.client.cookies["sessionid"] = previous
        self.assertIsNone(self.read()["user"])
        self.assertEqual(self.client.get("/api/v1/teas/").status_code, 403)
        self.assertEqual(other.get(SESSION).json()["user"], before["user"])
        self.assertEqual(Identity.objects.count(), 1)
