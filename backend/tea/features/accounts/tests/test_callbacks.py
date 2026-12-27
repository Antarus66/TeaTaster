"""Compare authorization and token exchange without a live provider."""

from contextlib import contextmanager
from importlib.util import find_spec, module_from_spec
from unittest.mock import Mock, patch
from urllib.parse import parse_qs, urlparse

from allauth.socialaccount.adapter import get_adapter
from django.conf import settings
from django.test import Client, TestCase, override_settings
from django.urls import include, path, resolve, reverse
from requests import Session

from tea.features.accounts.terms.urls import versioned as terms
from tea.tests.fixtures import PROVIDERS, profile

from .registration import complete_pending

SUPPORTED = ("github", "google", "facebook")
HOST = "tea.example.org"
LOCAL = "localhost:8080"
INGRESS = "config.ingress.production_ingress"


@contextmanager
def account_routes(local):
    # The flag affects URL construction as well as request dispatch.
    with override_settings(LOCAL_GITHUB_CALLBACK=local):
        spec = find_spec("tea.features.accounts.urls")
        routes = module_from_spec(spec)
        spec.loader.exec_module(routes)
        routes.urlpatterns.append(path("api/v2/", include(routes.versioned + terms)))
        with override_settings(ROOT_URLCONF=routes):
            yield


def authorize(client, provider):
    response = client.post(f"/accounts/{provider}/login/", {"next": "/collection"})
    return parse_qs(urlparse(response.url).query)


class ProviderInventoryTests(TestCase):
    def assert_inventory(self):
        self.assertEqual(settings.PROVIDERS, SUPPORTED)
        self.assertEqual(tuple(settings.SOCIALACCOUNT_PROVIDERS), SUPPORTED)
        prefix = "allauth.socialaccount.providers."
        installed = tuple(
            app.removeprefix(prefix)
            for app in settings.INSTALLED_APPS
            if app.startswith(prefix)
        )
        self.assertEqual(installed, SUPPORTED)
        for provider in SUPPORTED:
            app = settings.SOCIALACCOUNT_PROVIDERS[provider]["APP"]
            self.assertEqual(set(app), {"client_id", "secret"})
            name = provider + "_callback"
            callback = f"/accounts/{provider}/login/callback/"
            self.assertEqual(reverse(name), callback)
            self.assertEqual(resolve(callback).url_name, name)

    def test_supported_inventory(self):
        self.assert_inventory()
        with self.settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS):
            for provider in SUPPORTED:
                self.assertIn("state", authorize(self.client, provider))

    @override_settings(PROVIDERS=("github", "google"))
    def test_missing_provider_is_detected(self):
        with self.assertRaises(AssertionError):
            self.assert_inventory()


@override_settings(
    ALLOWED_HOSTS=["testserver", "localhost", HOST],
    SOCIALACCOUNT_PROVIDERS=PROVIDERS,
    MIDDLEWARE=[INGRESS, *settings.MIDDLEWARE],
    SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"),
)
class CallbackTests(TestCase):
    def complete(self, client, provider, expected):
        adapter = get_adapter().get_provider(None, provider).get_oauth2_adapter(None)
        token = Mock(status_code=200, headers={"content-type": "application/json"})
        token.json.return_value = {"access_token": "fixture"}
        auth = authorize(client, provider)
        self.assertEqual(auth["redirect_uri"], [expected])
        with (
            patch.object(type(adapter), "complete_login", profile),
            patch.object(Session, "request", return_value=token) as exchange,
        ):
            response = client.get(
                reverse(provider + "_callback"),
                {"state": auth["state"][0], "code": "abc"},
            )
        exchange.assert_called_once()
        arguments = exchange.call_args.kwargs
        fields = arguments["data"] or arguments["params"]
        self.assertEqual(fields["redirect_uri"], expected)
        self.assertEqual(fields["code"], "abc")
        self.assertRedirects(response, "/collection", fetch_redirect_response=False)
        self.assertNotIn("X-Tea-Outcome", response)
        complete_pending(self, client)
        identity = client.get("/api/v2/session/").json()["user"]["id"]
        return client.session["_auth_user_id"], identity

    def test_ordinary_and_proxied_hosts(self):
        with account_routes(local=False):
            for provider in SUPPORTED:
                path = f"/accounts/{provider}/login/callback/"
                first = self.complete(Client(), provider, "http://testserver" + path)
                for _ in range(2):
                    client = Client(HTTP_HOST=HOST, HTTP_X_FORWARDED_PROTO="https")
                    again = self.complete(client, provider, "https://" + HOST + path)
                    self.assertEqual(first, again)

    def test_local_exception_is_limited_to_github_and_the_exact_host(self):
        for local in (True, False):
            with account_routes(local):
                for provider in SUPPORTED:
                    for host in (LOCAL, "localhost:8081"):
                        with self.subTest(local=local, provider=provider, host=host):
                            callback = (
                                f"http://{host}/accounts/{provider}/login/callback/"
                            )
                            if local and provider == "github" and host == LOCAL:
                                callback = (
                                    "http://localhost:3000/api/auth/callback/github"
                                )
                            self.complete(Client(HTTP_HOST=host), provider, callback)

    def assert_retry(self, response):
        self.assertRedirects(response, "/?signin=retry", fetch_redirect_response=False)
        self.assertEqual(response["X-Tea-Outcome"], "authentication_failed")
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_bounded_failure_outcomes(self):
        for provider in SUPPORTED:
            login = f"/accounts/{provider}/login/"
            callback = reverse(provider + "_callback")
            missing = {provider: {"APP": {"client_id": "", "secret": ""}}}
            with self.settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS | missing):
                self.assert_retry(self.client.post(login))
            state = authorize(self.client, provider)["state"][0]
            self.assert_retry(
                self.client.get(callback, {"state": state, "error": "access_denied"})
            )
            self.assert_retry(
                self.client.get(callback, {"state": "invalid", "code": "abc"})
            )
        unsupported = self.client.post("/accounts/other/login/")
        self.assertEqual(unsupported.status_code, 404)
        self.assertNotIn("X-Tea-Outcome", unsupported)
        self.assertNotIn("_auth_user_id", self.client.session)
