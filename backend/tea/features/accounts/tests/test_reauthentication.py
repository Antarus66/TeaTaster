"""Exercise OAuth routes with only the provider exchange mocked."""

from datetime import timedelta
from io import StringIO
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from allauth.account.models import EmailAddress
from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.models import SocialAccount, SocialToken
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from django.contrib.auth.models import User
from django.contrib.sessions.backends.db import SessionStore
from django.core.management import call_command
from django.db import transaction
from django.test import Client, TestCase, override_settings
from django.utils.timezone import now

from config.social import check_providers, provider_options
from tea.features.accounts.services import consume_recent_proof, has_recent_proof
from tea.tests.fixtures import PROVIDERS

from .registration import complete_pending

OPTIONS = {
    name: config | PROVIDERS[name] for name, config in provider_options().items()
}


@override_settings(SOCIALACCOUNT_PROVIDERS=OPTIONS)
class VerificationTests(TestCase):
    def authorize(self, provider, **fields):
        response = self.client.post(f"/accounts/{provider}/login/?scope=repo", fields)
        return parse_qs(urlparse(response.url).query)

    def callback(self, provider, query, uid="42", **extra):
        service = get_adapter().get_provider(None, provider)
        adapter = service.get_oauth2_adapter(None)

        def profile(adapter, request, *args, **kwargs):
            return service.sociallogin_from_response(
                request,
                {"id": uid, "sub": uid, "name": "Pat Green", "login": "pat", **extra},
            )

        with (
            patch.object(type(adapter), "complete_login", profile),
            patch.object(
                OAuth2Client, "get_access_token", return_value={"access_token": "fake"}
            ),
        ):
            return self.client.get(
                f"/accounts/{provider}/login/callback/",
                {"state": query["state"][0], "code": "fixture"},
            )

    def login(self, provider="google", **extra):
        query = self.authorize(provider, next="/account")
        self.assertEqual(
            query.get("scope", []), ["profile"] if provider == "google" else []
        )
        response = self.callback(provider, query, **extra)
        self.assertEqual(response.url, "/")
        self.assertFalse(has_recent_proof(response.wsgi_request, "delete"))
        complete_pending(self, self.client)
        return self.client.session["_auth_user_id"]

    def begin(self, provider="google", purpose="delete"):
        return self.authorize(provider, next="/account", purpose=purpose)

    def test_minimal_permissions_and_fields(self):
        check_providers(OPTIONS)
        for field in ({"SCOPE": ["repo"]}, {"APP": {}}, {"GITHUB_URL": "private"}):
            config = OPTIONS | {"github": OPTIONS["github"] | field}
            with self.assertRaisesRegex(ValueError, "^github$"):
                check_providers(config)
        ids = set()
        for provider in PROVIDERS:
            avatar = "https://example.org/photo"
            owner = self.login(
                provider,
                email="same@example.org",
                avatar_url=avatar,
                picture=avatar,
                location="private",
            )
            ids.add(owner)
            self.client.logout()
            account = SocialAccount.objects.get(user_id=owner)
            key = {"github": "avatar_url", "google": "picture"}.get(provider)
            self.assertEqual(account.extra_data, {key: avatar} if key else {})
            self.assertEqual(account.user.email, "")
            self.assertEqual(self.login(provider), owner)
            self.client.logout()
        self.assertEqual(len(ids), 3)
        self.assertFalse(EmailAddress.objects.exists())
        self.assertFalse(SocialToken.objects.exists())

    def test_token_removal_is_scoped_and_repeatable(self):
        self.login()
        account = SocialAccount.objects.get()
        other = SocialAccount.objects.create(
            user=account.user, provider="other", uid="1"
        )
        for record in (account, other):
            SocialToken.objects.create(account=record, token="fixture")
        output = StringIO()
        call_command("remove_provider_tokens", stdout=output)
        self.assertEqual(SocialToken.objects.count(), 2)
        for _ in range(2):
            call_command("remove_provider_tokens", "--apply", stdout=output)
        self.assertNotIn("fixture", output.getvalue())
        self.assertEqual(SocialToken.objects.get().account, other)
        self.assertTrue(SocialAccount.objects.filter(pk=account.pk).exists())

    def test_verified_return_and_replay(self):
        for provider in PROVIDERS:
            owner = self.login(provider)
            query = self.begin(provider)
            self.assertIn("auth_type" if provider == "facebook" else "prompt", query)
            response = self.callback(provider, query)
            self.assertEqual(response.url, "/account")
            self.assertEqual(self.client.session["_auth_user_id"], owner)
            request = response.wsgi_request
            self.assertTrue(has_recent_proof(request, "delete"))
            self.assertFalse(consume_recent_proof(request, "export"))
            with transaction.atomic():
                self.assertTrue(consume_recent_proof(request, "delete"))
                transaction.set_rollback(True)
            self.assertTrue(consume_recent_proof(request, "delete"))
            self.assertFalse(consume_recent_proof(request, "delete"))
            repeated = self.callback(provider, query)
            self.assertEqual(repeated.url, "/?signin=retry")
            self.assertFalse(has_recent_proof(repeated.wsgi_request, "delete"))
            self.client.logout()

    def test_wrong_principal_cannot_update_another_profile(self):
        for provider in PROVIDERS:
            with self.subTest(provider=provider):
                avatar = "https://example.org/original"
                other = self.login(
                    provider, uid="other", picture=avatar, avatar_url=avatar
                )
                account = SocialAccount.objects.get(user_id=other)
                original = (account.extra_data, account.last_login)
                self.client.logout()
                owner = self.login(provider)
                query = self.begin(provider)
                result = self.callback(provider, query, uid="other")
                self.assertEqual(result.url, "/?signin=retry")
                self.assertFalse(has_recent_proof(result.wsgi_request, "delete"))
                self.assertEqual(self.client.session["_auth_user_id"], owner)
                account.refresh_from_db()
                self.assertEqual((account.extra_data, account.last_login), original)
                self.client.logout()

    def test_no_account_switch_on_mismatch_or_cancel(self):
        self.login(uid="other")
        self.client.logout()
        owner = self.login()
        for uid in ("other", "unknown"):
            result = self.callback("google", self.begin(), uid=uid)
            self.assertEqual(result.url, "/?signin=retry")
            self.assertFalse(has_recent_proof(result.wsgi_request, "delete"))
            self.assertEqual(self.client.session["_auth_user_id"], owner)
            self.assertEqual(User.objects.count(), 2)
        query = self.begin()
        result = self.client.get(
            "/accounts/google/login/callback/",
            {"state": query["state"][0], "error": "access_denied"},
        )
        self.assertEqual(result.url, "/?signin=retry")
        self.assertEqual(self.client.session["_auth_user_id"], owner)
        self.assertFalse(has_recent_proof(result.wsgi_request, "delete"))
        self.assertEqual(self.callback("google", query).url, "/?signin=retry")

    def test_expiry_and_session_binding(self):
        self.login()
        query = self.begin()
        with patch(
            "tea.features.accounts.services.now",
            return_value=now() + timedelta(seconds=301),
        ):
            self.assertEqual(self.callback("google", query).url, "/?signin=retry")
        superseded = self.begin()
        latest = self.begin(purpose="export")
        self.assertEqual(self.callback("google", superseded).url, "/?signin=retry")
        request = self.callback("google", latest).wsgi_request
        self.assertTrue(has_recent_proof(request, "export"))
        with patch(
            "tea.features.accounts.services.now",
            return_value=now() + timedelta(seconds=301),
        ):
            self.assertFalse(consume_recent_proof(request, "export"))
        session = SessionStore()
        session.update(dict(request.session.items()))
        session.create()
        request.session = session
        self.assertFalse(consume_recent_proof(request, "export"))

    def test_reject_unsafe_forms(self):
        path = "/accounts/google/login/"
        form = {"next": "/account", "purpose": "delete"}
        self.assertEqual(self.client.post(path, form).url, "/?signin=retry")
        self.login()
        for target in (
            "//account",
            "%2Faccount",
            "/",
            "https://example.org",
            "/account/",
        ):
            response = self.client.post(path, form | {"next": target})
            self.assertEqual(response.url, "/?signin=retry")
        self.assertEqual(
            self.client.post(path, form | {"purpose": "x"}).url, "/?signin=retry"
        )
        self.assertEqual(
            self.client.post("/accounts/github/login/", form).url, "/?signin=retry"
        )
        client = Client(enforce_csrf_checks=True)
        client.cookies = self.client.cookies
        self.assertEqual(client.post(path, form).status_code, 403)
