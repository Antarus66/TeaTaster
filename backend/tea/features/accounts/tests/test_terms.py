from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.models import SocialAccount
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from django.contrib.auth.models import User
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils.timezone import now

from tea.features.accounts.snapshots import current_terms
from tea.features.accounts.terms.models import TermsReceipt
from tea.features.accounts.terms.queries import receipts_for
from tea.tests.fixtures import PROVIDERS, profile

from .registration import MEDIA, SESSION, TERMS, agreement


def begin_callback(client, provider, target, purpose=None):
    csrf = client.get(SESSION).json()["csrf"]
    path = f"/accounts/{provider}/login/"
    values = {"next": target}
    if purpose:
        values["purpose"] = purpose
    response = client.post(path, values, HTTP_X_CSRFTOKEN=csrf)
    return parse_qs(urlparse(response.url).query)["state"][0]


def finish_callback(client, provider, state):
    path = f"/accounts/{provider}/login/callback/"
    adapter = get_adapter().get_provider(None, provider).get_oauth2_adapter(None)
    with (
        patch.object(type(adapter), "complete_login", profile),
        patch.object(
            OAuth2Client,
            "get_access_token",
            return_value={"access_token": "private-token"},
        ),
    ):
        return client.get(path, {"state": state, "code": "fixture"})


def verified_callback(client, provider, target, purpose=None):
    state = begin_callback(client, provider, target, purpose)
    return finish_callback(client, provider, state), state


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class TermsTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def submit(self, values, media="application/json"):
        csrf = self.client.get(SESSION).json()["csrf"]
        return self.client.post(
            TERMS,
            values,
            content_type="application/json",
            HTTP_X_CSRFTOKEN=csrf,
            HTTP_ACCEPT=media,
        )

    def test_provider_registration_requires_a_fresh_choice(self):
        self.assertEqual(self.client.get(TERMS).status_code, 403)
        self.assertNotIn(
            "terms", self.client.get(SESSION, HTTP_ACCEPT=MEDIA).json()["_links"]
        )
        for provider in PROVIDERS:
            response, state = verified_callback(
                self.client, provider, "/new-degustation"
            )
            self.assertEqual(response.url, "/new-degustation")
            session = self.client.get(SESSION, HTTP_ACCEPT=MEDIA).json()
            self.assertIsNone(session["data"]["user"])
            self.assertEqual(session["_links"]["terms"]["href"], TERMS)
            self.assertNotIn("private-token", str(dict(self.client.session.items())))
            self.assertEqual(set(session["_actions"]), {"sign-out"})
            review = self.client.get(TERMS, HTTP_ACCEPT=MEDIA)
            self.assertEqual(review.json()["data"]["state"], "registration")
            self.assertIn("accept-terms", review.json()["_actions"])
            self.assertIn("no-store", review["Cache-Control"])
            self.assertEqual(self.client.head(TERMS).content, b"")
            again = self.client.get(
                f"/accounts/{provider}/login/callback/",
                {"state": state, "code": "fixture"},
            )
            self.assertEqual(again.url, "/?signin=retry")
            self.assertEqual(
                self.client.post(
                    TERMS, agreement(), content_type="application/json"
                ).status_code,
                403,
            )
            self.assertEqual(self.client.delete(SESSION).status_code, 403)
            self.assertEqual(
                self.client.delete(
                    SESSION, HTTP_X_CSRFTOKEN=session["data"]["csrf"]
                ).status_code,
                204,
            )
            self.assertEqual(self.client.get(TERMS).status_code, 403)
        self.assertFalse(User.objects.exists())
        self.assertFalse(TermsReceipt.objects.exists())

    def test_reject_stale_malformed_or_expired_attempts(self):
        verified_callback(self.client, "github", "/")
        for data in (
            {"accepted": False},
            {"accepted": 1},
            {"kind": "privacy"},
            {"user": 1},
            {"locale": "xx"},
        ):
            self.assertEqual(self.submit(agreement() | data).status_code, 400)
        for data in ({"version": "older"}, {"digest": "0" * 64}):
            self.assertEqual(self.submit(agreement() | data).status_code, 409)
        with patch(
            "tea.features.accounts.terms.adapters.now",
            return_value=now() + timedelta(minutes=16),
        ):
            self.assertEqual(self.submit(agreement()).status_code, 403)
        self.assertFalse(User.objects.exists())
        self.assertFalse(TermsReceipt.objects.exists())

    def test_atomic_signup_and_idempotent_receipt(self):
        verified_callback(self.client, "google", "/collection")
        with patch.object(TermsReceipt, "save", side_effect=RuntimeError):
            self.assertEqual(self.submit(agreement()).status_code, 500)
        self.assertFalse(User.objects.exists())
        self.assertFalse(SocialAccount.objects.exists())
        result = self.submit(agreement("ua"), MEDIA).json()
        self.assertEqual(result["_actions"], {})
        self.assertEqual(result["data"]["state"], "current")
        receipt = result["data"]["receipt"]
        self.assertEqual(receipt["locale"], "ua")
        self.assertTrue(receipt["accepted_at"].endswith("Z"))
        self.assertEqual(self.submit(agreement("cs")).json()["receipt"], receipt)
        self.assertEqual(self.client.get(SESSION).json()["user"]["role"], "member")
        user = User.objects.get()
        self.assertEqual(receipts_for(user).count(), 1)
        record = TermsReceipt.objects.get()
        with self.assertRaises(ValueError):
            record.save()
        user.delete()
        self.assertFalse(TermsReceipt.objects.exists())

    def test_matching_provider_names_never_link_accounts(self):
        for provider in ("facebook", "github"):
            verified_callback(self.client, provider, "/")
            self.assertEqual(self.submit(agreement()).status_code, 200)
            identity = self.client.get(SESSION).json()["user"]["id"]
            self.client.logout()

            verified_callback(self.client, provider, "/")
            self.assertEqual(self.client.get(SESSION).json()["user"]["id"], identity)
            self.assertEqual(self.client.get(TERMS).json()["state"], "current")
            self.client.logout()
        self.assertEqual(User.objects.count(), 2)
        self.assertEqual(SocialAccount.objects.values("user_id").distinct().count(), 2)
        self.assertEqual(TermsReceipt.objects.count(), 2)

    def test_existing_accounts_not_backfilled_or_silently_renewed(self):
        member = User.objects.create_user("existing")
        self.client.force_login(member)
        self.assertEqual(self.client.get(TERMS).json()["state"], "required")
        self.assertFalse(receipts_for(member).exists())
        csrf = self.client.get(SESSION).json()["csrf"]
        self.assertEqual(
            self.client.post(
                "/api/v2/teas/",
                {},
                content_type="application/json",
                HTTP_X_CSRFTOKEN=csrf,
            ).status_code,
            403,
        )
        self.assertEqual(self.submit(agreement()).status_code, 200)
        for mandatory, expected in ((True, "required"), (False, "notice")):
            docs = [
                replace(d, version="2.0.0", requires_acceptance=mandatory)
                for d in current_terms()
            ]
            with patch(
                "tea.features.accounts.terms.queries.current_terms", return_value=docs
            ):
                result = self.client.get(TERMS, HTTP_ACCEPT=MEDIA).json()
                self.assertEqual(result["data"]["state"], expected)
                self.assertEqual(
                    list(result["_actions"]),
                    ["accept-terms" if mandatory else "dismiss-notice"],
                )
        self.assertEqual(receipts_for(member).count(), 1)
        self.client.logout()
        self.client.force_login(User.objects.create_user("different"))
        self.assertIsNone(self.client.get(TERMS).json()["receipt"])


class ConcurrentTermsTests(TransactionTestCase):
    def test_member_submissions_preserve_the_first_receipt(self):
        member = User.objects.create_user("member")
        ready = Barrier(2, timeout=10)

        def submit(locale):
            try:
                client = Client()
                client.force_login(member)
                ready.wait()
                return client.post(
                    TERMS, agreement(locale), content_type="application/json"
                ).json()["receipt"]
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(submit, ("ua", "en")))
        self.assertEqual(results[0], results[1])
        self.assertEqual(TermsReceipt.objects.count(), 1)
