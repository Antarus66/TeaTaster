from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from django.contrib.auth.models import User
from django.test import TestCase, override_settings

from tea.tests.fixtures import PROVIDERS, profile

from .registration import complete_pending


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class SocialTests(TestCase):
    @override_settings(LOCAL_GITHUB_CALLBACK=True)
    def test_local_github_redirect(self):
        for host, expected in [
            ("localhost:8080", "http://localhost:3000/api/auth/callback/github"),
            ("testserver", "http://testserver/accounts/github/login/callback/"),
        ]:
            response = self.client.post("/accounts/github/login/", HTTP_HOST=host)
            query = parse_qs(urlparse(response.url).query)
            self.assertEqual(query["redirect_uri"], [expected])
            self.assertTrue(query["state"])

    def test_callbacks(self):
        for provider in PROVIDERS:
            path = f"/accounts/{provider}/login/"

            def callback(path=path, **query):
                response = self.client.post(path, {"next": "/new-degustation"})
                state = parse_qs(urlparse(response.url).query)["state"][0]
                return self.client.get(path + "callback/", {"state": state, **query})

            self.assertRedirects(
                callback(error="access_denied"),
                "/?signin=retry",
                fetch_redirect_response=False,
            )
            self.assertNotIn("_auth_user_id", self.client.session)
            self.assertRedirects(
                self.client.get(
                    path + "callback/", {"state": "invalid", "code": "abc"}
                ),
                "/?signin=retry",
                fetch_redirect_response=False,
            )
            self.assertNotIn("_auth_user_id", self.client.session)
            ids = set()
            identities = set()
            for _ in range(2):
                with patch(
                    "allauth.socialaccount.providers.oauth2.client."
                    "OAuth2Client.get_access_token",
                    return_value={"access_token": "fake"},
                ):
                    from allauth.socialaccount.adapter import get_adapter

                    adapter = (
                        get_adapter()
                        .get_provider(None, provider)
                        .get_oauth2_adapter(None)
                    )
                    with patch.object(type(adapter), "complete_login", profile):
                        response = callback(code="abc")
                self.assertRedirects(
                    response, "/new-degustation", fetch_redirect_response=False
                )
                complete_pending(self, self.client)
                ids.add(self.client.session["_auth_user_id"])
                session_user = self.client.get("/api/v1/session/").json()["user"]
                self.assertEqual(
                    self.client.get("/api/v2/session/").json()["user"],
                    session_user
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
                identities.add(session_user["id"])
                self.client.logout()
            self.assertEqual(len(identities), 1)
            self.assertEqual(len(ids), 1)
        self.assertEqual(User.objects.count(), 3)


class SessionTests(TestCase):
    def test_csrf_logout(self):
        from django.test import Client

        client = Client(enforce_csrf_checks=True)
        client.force_login(User.objects.create_user("test"))
        data = client.get("/api/v1/session/").json()
        self.assertEqual(data["user"]["role"], "member")
        self.assertEqual(client.post("/api/v1/logout/").status_code, 403)
        key = client.session.session_key
        self.assertEqual(
            client.post("/api/v1/logout/", HTTP_X_CSRFTOKEN=data["csrf"]).status_code,
            204,
        )
        client.cookies["sessionid"] = key
        self.assertIsNone(client.get("/api/v1/session/").json()["user"])
        self.assertEqual(client.post("/api/v1/logout/").status_code, 403)


class AccessTests(TestCase):
    def test_roles(self):
        from django.contrib.auth.models import AnonymousUser

        from tea.common.permissions import filter_by_owner
        from tea.features.accounts.models import Identity

        member = User.objects.create_user("member")
        admin = User.objects.create_superuser("admin")
        for user in (member, admin):
            Identity.objects.create(user=user)
        for user in (AnonymousUser(), member, admin):
            self.client.logout()
            if user.is_authenticated:
                self.client.force_login(user)
            self.assertEqual(
                self.client.get("/admin/auth/user/").status_code,
                200 if user == admin else 302,
            )
            rows = filter_by_owner(user, Identity.objects.all(), "user")
            self.assertEqual(
                [r.user for r in rows], [user] if user.is_authenticated else []
            )
