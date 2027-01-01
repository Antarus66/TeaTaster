"""Exercise provider boundaries with only the OAuth exchange mocked."""

import json
from itertools import pairwise
from unittest.mock import patch

from allauth.socialaccount.models import SocialAccount, SocialToken
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.test import Client, TestCase, override_settings

from tea.features.accounts.models import Identity
from tea.features.accounts.services import (
    consume_recent_proof,
    has_recent_proof,
    start_verification,
)
from tea.features.accounts.terms.models import TermsReceipt
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import PROVIDERS, payload

from .registration import MEDIA, SESSION, TERMS, agreement
from .test_terms import begin_callback, finish_callback, verified_callback

ORDER = ("github", "google", "facebook")
PROVIDER_PAIRS = tuple(pairwise((*ORDER, ORDER[0])))
ACCOUNT = "/api/v2/account/"
EXPORT = ACCOUNT + "export/"


def discovery(client):
    return client.get(SESSION, HTTP_ACCEPT=MEDIA).json()


def account(client):
    return client.get(ACCOUNT, HTTP_ACCEPT=MEDIA).json()


def delete(client, offer):
    return client.delete(
        offer["href"],
        {"confirm": True, **offer["values"]},
        content_type=offer["type"],
        HTTP_X_CSRFTOKEN=discovery(client)["data"]["csrf"],
    )


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class ProviderLifecycleTests(TestCase):
    def register(self, provider):
        client = Client(enforce_csrf_checks=True)
        offers = discovery(client)["_actions"]
        self.assertEqual(list(offers), ["sign-in-" + name for name in ORDER])
        response, _ = verified_callback(client, provider, "/new-degustation")
        self.assertEqual(response.url, "/new-degustation")
        pending = discovery(client)
        self.assertIsNone(pending["data"]["user"])
        self.assertNotIn("save-tasting", pending["_actions"])
        self.assertEqual(client.get(TERMS).json()["state"], "registration")
        result = client.post(
            TERMS,
            agreement(),
            content_type="application/json",
            HTTP_X_CSRFTOKEN=pending["data"]["csrf"],
        )
        self.assertEqual(result.status_code, 200)
        self.assertEqual(account(client)["data"]["method"], provider)
        return client

    def setUp(self):
        self.members = {}
        self.records = {}
        for provider in ORDER:
            draft = payload()
            client = self.register(provider)
            self.members[provider] = client
            self.assertFalse(
                Tasting.objects.filter(draft_id=draft["draft_id"]).exists()
            )
            session = discovery(client)
            offer = session["_actions"]["save-tasting"]
            result = client.post(
                offer["href"],
                draft,
                content_type=offer["type"],
                HTTP_X_CSRFTOKEN=session["data"]["csrf"],
            )
            self.assertEqual(result.status_code, 201)
            self.records[provider] = result["Location"]

    def logout(self, client):
        session = discovery(client)
        response = client.delete(
            session["_actions"]["sign-out"]["href"],
            HTTP_X_CSRFTOKEN=session["data"]["csrf"],
        )
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.content, b"")
        self.assertIsNone(discovery(client)["data"]["user"])

    def verify(self, client, provider, purpose):
        offer = account(client)["_actions"]["verify-" + purpose]
        self.assertEqual(offer["href"], f"/accounts/{provider}/login/")
        self.assertEqual(offer["values"], {"next": "/account", "purpose": purpose})
        result, _ = verified_callback(client, provider, "/account", purpose)
        self.assertEqual(result.url, "/account")
        return account(client)

    def test_disabled_provider_cannot_finish_an_outstanding_challenge(self):
        for provider in ORDER:
            client = self.members[provider]
            state = begin_callback(client, provider, "/account", "delete")
            with (
                self.subTest(provider=provider),
                self.settings(PROVIDERS=()),
                patch.object(OAuth2Client, "get_access_token") as exchange,
            ):
                login = f"/accounts/{provider}/login/"
                result = client.get(login + "callback/", {"state": state, "code": "x"})
                self.assertEqual(result.status_code, 404)
                exchange.assert_not_called()
                result = client.post(
                    login,
                    {"next": "/account", "purpose": "delete"},
                    HTTP_X_CSRFTOKEN=discovery(client)["data"]["csrf"],
                )
                self.assertEqual(result.status_code, 404)
                self.assertEqual(account(client)["_actions"], {})

    @override_settings(FACEBOOK_LAUNCHDARKLY=True, FEATURE_FLAG_SDK_KEY="sample")
    @patch("config.feature_flags._worker_client")
    def test_managed_gate_blocks_existing_facebook_verification(self, worker):
        client = self.members["facebook"]
        get_flag = worker.return_value.get_boolean_value
        get_flag.return_value = True
        state = begin_callback(client, "facebook", "/account", "delete")
        get_flag.return_value = False
        with patch.object(OAuth2Client, "get_access_token") as exchange:
            result = client.get(
                "/accounts/facebook/login/callback/", {"state": state, "code": "x"}
            )
        self.assertEqual(result.status_code, 404)
        exchange.assert_not_called()
        self.assertEqual(account(client)["_actions"], {})
        self.assertIsNotNone(discovery(client)["data"]["user"])
        context = get_flag.call_args.args[2]
        self.assertEqual(context.targeting_key, "guest")

    def test_disable_blocks_proof_and_preserves_member_data(self):
        for provider in ORDER:
            client = self.members[provider]
            member = discovery(client)["data"]["user"]["id"]
            active = tuple(name for name in ORDER if name != provider)
            for purpose in ("export", "delete"):
                verified = self.verify(client, provider, purpose)
                with (
                    self.subTest(provider=provider, purpose=purpose),
                    self.settings(
                        PROVIDERS=active,
                        SOCIALACCOUNT_PROVIDERS={k: PROVIDERS[k] for k in active},
                    ),
                ):
                    result = client.get(ACCOUNT, HTTP_ACCEPT=MEDIA)
                    self.assertEqual(result.json()["_actions"], {})
                    self.assertNotIn("export-account", result.json()["_links"])
                    self.assertIsNone(result.json()["data"]["method"])
                    request = result.wsgi_request
                    self.assertFalse(has_recent_proof(request, purpose))
                    self.assertFalse(consume_recent_proof(request, purpose))
                    self.assertIsNone(start_verification(request, provider, purpose))
                    if purpose == "export":
                        self.assertEqual(client.get(EXPORT).status_code, 403)
                    else:
                        offer = verified["_actions"]["delete-account"]
                        self.assertEqual(delete(client, offer).status_code, 403)
                    session = discovery(client)["data"]
                    self.assertEqual(session["user"]["id"], member)
                    self.assertIsNone(session["user"]["image"])
                    self.assertFalse(session["feature_flags"]["auth_" + provider])
                    self.assertEqual(
                        client.get(self.records[provider]).status_code, 200
                    )
                self.assertEqual(account(client)["data"]["method"], provider)

    def test_delayed_guest_return_cannot_switch_the_active_account(self):
        for provider, other in PROVIDER_PAIRS:
            with self.subTest(provider=provider):
                client = self.members[provider]
                member = discovery(client)["data"]["user"]
                self.logout(client)
                pending = begin_callback(client, other, "/new-degustation")
                result, _ = verified_callback(client, provider, "/collection")
                self.assertEqual(result.url, "/collection")
                self.assertEqual(discovery(client)["data"]["user"], member)
                alternate = SocialAccount.objects.get(provider=other)
                previous = alternate.last_login
                late = finish_callback(client, other, pending)
                self.assertTrue(discovery(client)["data"]["user"] == member)
                self.assertEqual(late.url, "/?signin=retry")
                self.assertEqual(client.get(self.records[other]).status_code, 404)
                alternate.refresh_from_db()
                self.assertEqual(alternate.last_login, previous)

    def test_cancelled_and_switched_sessions_cannot_use_an_old_decision(self):
        for provider, other in PROVIDER_PAIRS:
            with self.subTest(provider=provider):
                client = self.members[provider]
                member = discovery(client)["data"]["user"]
                state = begin_callback(client, provider, "/account", "delete")
                cancelled = client.get(
                    f"/accounts/{provider}/login/callback/",
                    {"state": state, "error": "access_denied"},
                )
                self.assertEqual(cancelled.url, "/?signin=retry")
                self.assertEqual(discovery(client)["data"]["user"], member)
                self.assertNotIn("delete-account", account(client)["_actions"])
                self.assertEqual(client.get(EXPORT).status_code, 403)
                deletion = self.verify(client, provider, "delete")
                offer = deletion["_actions"]["delete-account"]
                self.logout(client)
                login, _ = verified_callback(client, other, "/")
                self.assertEqual(login.url, "/")
                self.assertEqual(account(client)["data"]["method"], other)
                self.assertEqual(delete(client, offer).status_code, 403)
                self.assertEqual(client.get(self.records[provider]).status_code, 404)
                self.assertEqual(client.get(self.records[other]).status_code, 200)

    def test_unlinking_the_verified_identity_does_not_authorize_erasure(self):
        for provider, other in PROVIDER_PAIRS:
            with self.subTest(provider=provider):
                client = self.members[provider]
                original = SocialAccount.objects.get(provider=provider, uid="42")
                spare = SocialAccount.objects.create(
                    user=original.user, provider=other, uid="spare"
                )
                deletion = self.verify(client, provider, "delete")
                original.delete()
                offer = deletion["_actions"]["delete-account"]
                self.assertEqual(delete(client, offer).status_code, 403)
                self.assertEqual(account(client)["_actions"], {})
                self.assertTrue(SocialAccount.objects.filter(pk=spare.pk).exists())
                self.assertEqual(client.get(self.records[provider]).status_code, 200)
                self.assertEqual(
                    self.members[other].get(self.records[other]).status_code, 200
                )
        self.assertEqual(User.objects.count(), 3)
        self.assertEqual(TermsReceipt.objects.count(), 3)

    def erase(self, client, provider, device, unrelated):
        export = self.verify(client, provider, "export")
        self.assertIn("export-account", export["_links"])
        self.assertNotIn("delete-account", export["_actions"])
        response = client.get(export["_links"]["export-account"]["href"])
        self.assertEqual(response.status_code, 200)
        snapshot = json.loads(b"".join(response.streaming_content))
        self.assertEqual(snapshot["account"]["id"], export["data"]["id"])
        self.assertEqual(len(snapshot["tastings"]), 1)
        deletion = self.verify(client, provider, "delete")
        self.assertNotIn("export-account", deletion["_links"])
        self.assertEqual(client.get(EXPORT).status_code, 403)
        self.assertEqual(client.get(self.records[provider]).status_code, 200)
        offer = deletion["_actions"]["delete-account"]
        self.assertEqual(delete(device, offer).status_code, 403)
        self.assertEqual(delete(unrelated, offer).status_code, 403)
        response = delete(client, offer)
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.content, b"")
        self.assertEqual(delete(client, offer).status_code, 403)

    def test_full_erasure_ends_device_sessions_and_cannot_recover_records(self):
        for provider, other in PROVIDER_PAIRS:
            with self.subTest(provider=provider):
                client = self.members[provider]
                unrelated = self.members[other]
                before = account(unrelated)["data"]
                original = SocialAccount.objects.get(provider=provider)
                owner = original.user_id
                identity = account(client)["data"]["id"]
                device = Client(enforce_csrf_checks=True)
                result, _ = verified_callback(device, provider, "/collection")
                self.assertEqual(result.url, "/collection")
                self.assertEqual(account(device)["data"]["id"], identity)
                pending = begin_callback(device, provider, "/account", "delete")
                keys = [browser.session.session_key for browser in (client, device)]
                token = SocialToken.objects.create(account=original, token="fixture")
                self.erase(client, provider, device, unrelated)
                self.assertFalse(Session.objects.filter(pk__in=keys).exists())
                self.assertFalse(SocialToken.objects.filter(pk=token.pk).exists())
                self.assertFalse(SocialAccount.objects.filter(user_id=owner).exists())
                self.assertFalse(Identity.objects.filter(user_id=owner).exists())
                self.assertFalse(TermsReceipt.objects.filter(user_id=owner).exists())
                self.assertFalse(Tasting.objects.filter(owner_id=owner).exists())
                self.assertFalse(User.objects.filter(pk=owner).exists())
                late = finish_callback(device, provider, pending)
                self.assertEqual(late.url, "/?signin=retry")
                self.assertEqual(account(unrelated)["data"], before)
                replacement = self.register(provider)
                self.assertNotEqual(account(replacement)["data"]["id"], identity)
                self.assertEqual(
                    replacement.get(self.records[provider]).status_code, 404
                )
                for key in keys:
                    old = Client()
                    old.cookies[settings.SESSION_COOKIE_NAME] = key
                    self.assertIsNone(discovery(old)["data"]["user"])
                    self.assertEqual(old.get(ACCOUNT).status_code, 403)
                self.members[provider] = replacement
