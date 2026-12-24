from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from django.test import TestCase, override_settings
from django.urls import resolve, reverse

from tea.tests.fixtures import PROVIDERS, profile


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class ProviderTests(TestCase):
    def test_login_methods_and_callback_routes(self):
        self.assertEqual(self.client.post("/accounts/other/login/").status_code, 404)
        for provider in PROVIDERS:
            with self.subTest(provider=provider):
                login = f"/accounts/{provider}/login/"
                self.assertEqual(self.client.get(login).status_code, 405)
                name = f"{provider}_callback"
                callback = login + "callback/"
                self.assertEqual(reverse(name), callback)
                self.assertEqual(resolve(callback).url_name, name)
                response = self.client.post(login)
                query = parse_qs(urlparse(response.url).query)
                self.assertEqual(
                    query["redirect_uri"], ["http://testserver" + callback]
                )

    def test_missing_credentials(self):
        for provider in PROVIDERS:
            for field in ("client_id", "secret"):
                with self.subTest(provider=provider, field=field):
                    app = PROVIDERS[provider]["APP"] | {field: ""}
                    providers = PROVIDERS | {provider: {"APP": app}}
                    with self.settings(SOCIALACCOUNT_PROVIDERS=providers):
                        response = self.client.post(f"/accounts/{provider}/login/")
                    self.assertRedirects(
                        response, "/?signin=retry", fetch_redirect_response=False
                    )
                    self.assertNotIn("_auth_user_id", self.client.session)

    def test_return_paths(self):
        provider = get_adapter().get_provider(None, "google")
        adapter = provider.get_oauth2_adapter(None)
        with (
            patch.object(type(adapter), "complete_login", profile),
            patch.object(
                OAuth2Client, "get_access_token", return_value={"access_token": "fake"}
            ),
        ):
            for destination, expected in (
                ("/", "/"),
                ("/collection", "/collection"),
                ("/new-degustation", "/new-degustation"),
                ("/admin/", "/"),
                ("//example.org", "/"),
                ("https://example.org", "/"),
            ):
                with self.subTest(destination=destination):
                    response = self.client.post(
                        "/accounts/google/login/", {"next": destination}
                    )
                    query = parse_qs(urlparse(response.url).query)
                    response = self.client.get(
                        reverse("google_callback"),
                        {"state": query["state"][0], "code": "abc"},
                    )
                    self.assertRedirects(
                        response, expected, fetch_redirect_response=False
                    )
                    self.client.logout()
