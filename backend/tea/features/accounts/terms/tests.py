"""Use real sessions and provider routes with a simulated exchange."""

from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from dataclasses import replace
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from allauth.socialaccount.models import SocialAccount
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils.timezone import now

from tea.features.accounts.tests.registration import MEDIA, SESSION, TERMS, agreement
from tea.features.accounts.tests.test_terms import verified_callback
from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.tests.fixtures import PROVIDERS, accepted_member, payload

from . import adapters, snapshots, views
from .models import TermsReceipt
from .services import accept_terms


def submit(client, csrf, **changes):
    return client.post(
        TERMS,
        agreement() | changes,
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf,
        HTTP_ACCEPT=MEDIA,
    )


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class PendingTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def test_guest_destinations_and_cancellation(self):
        for provider in PROVIDERS:
            for path in ("/", "/collection", "/new-degustation"):
                with self.subTest(provider=provider, path=path):
                    response, _ = verified_callback(self.client, provider, path)
                    self.assertEqual(response.url, path)
                    key = self.client.session.session_key
                    csrf = self.client.get(SESSION).json()["csrf"]
                    denied = self.client.post(
                        "/api/v2/tastings/",
                        payload(),
                        content_type="application/json",
                        HTTP_X_CSRFTOKEN=csrf,
                    )
                    self.assertEqual(denied.status_code, 403)
                    result = self.client.delete(SESSION, HTTP_X_CSRFTOKEN=csrf)
                    self.assertEqual(result.status_code, 204)
                    self.assertFalse(Session.objects.filter(pk=key).exists())
                    self.assertEqual(submit(self.client, csrf).status_code, 403)
        self.assertFalse(User.objects.exists())
        self.assertFalse(Tasting.objects.exists())
        self.assertFalse(TermsReceipt.objects.exists())

    def test_disabled_provider_discards_pending_registration_before_lookup(self):
        for provider in PROVIDERS:
            verified_callback(self.client, provider, "/")
            csrf = self.client.get(SESSION).json()["csrf"]
            active = tuple(name for name in PROVIDERS if name != provider)
            with (
                self.subTest(provider=provider),
                self.settings(
                    PROVIDERS=active,
                    SOCIALACCOUNT_PROVIDERS={name: PROVIDERS[name] for name in active},
                ),
                patch.object(adapters.SocialLogin, "deserialize") as deserialize,
            ):
                self.assertEqual(submit(self.client, csrf).status_code, 403)
                deserialize.assert_not_called()
                self.assertNotIn("tea_registration", self.client.session)
                session = self.client.get(SESSION, HTTP_ACCEPT=MEDIA).json()
                self.assertNotIn("terms", session["_links"])
                self.assertNotIn("sign-in-" + provider, session["_actions"])
                self.assertEqual(self.client.get(TERMS).status_code, 403)
        self.assertFalse(User.objects.exists())
        self.assertFalse(TermsReceipt.objects.exists())
        self.assertFalse(SocialAccount.objects.exists())

    def test_fixed_timeout_and_rebound_session_discard_pending_data(self):
        instant = now()
        with patch.object(adapters, "now", return_value=instant):
            verified_callback(self.client, "github", "/")
        csrf = self.client.get(SESSION).json()["csrf"]
        end = instant + timedelta(minutes=15)
        with patch.object(adapters, "now", return_value=end - timedelta(seconds=1)):
            self.assertEqual(self.client.get(TERMS).status_code, 200)
        with patch.object(adapters, "now", return_value=end):
            self.assertEqual(submit(self.client, csrf).status_code, 403)
            self.assertNotIn("tea_registration", self.client.session)
        verified_callback(self.client, "facebook", "/")
        other = Client(enforce_csrf_checks=True)
        session = other.session
        session["tea_registration"] = self.client.session["tea_registration"]
        session.save()
        self.assertEqual(other.get(TERMS).status_code, 403)
        self.assertNotIn("tea_registration", other.session)
        self.assertEqual(self.client.get(TERMS).status_code, 200)
        self.assertFalse(User.objects.exists())

    def test_replaced_callback_and_old_csrf_cannot_enroll_another_provider(self):
        verified_callback(self.client, "google", "/")
        previous = self.client.session.session_key
        old_csrf = self.client.get(SESSION).json()["csrf"]
        verified_callback(self.client, "github", "/new-degustation")
        self.assertFalse(Session.objects.filter(pk=previous).exists())
        self.assertEqual(submit(self.client, old_csrf).status_code, 403)
        csrf = self.client.get(SESSION).json()["csrf"]
        for changes in ({"version": 1}, {"digest": int("1" * 64)}):
            self.assertEqual(submit(self.client, csrf, **changes).status_code, 400)
        with patch.object(adapters, "get_adapter") as account:
            self.assertEqual(submit(self.client, csrf, version="old").status_code, 409)
            account.assert_not_called()
        self.assertFalse(User.objects.exists())
        self.assertEqual(submit(self.client, csrf).status_code, 200)
        self.assertEqual(SocialAccount.objects.get().provider, "github")


@override_settings(SOCIALACCOUNT_PROVIDERS=PROVIDERS)
class ConcurrentRegistrationTests(TransactionTestCase):
    def test_same_pending_cookie_can_be_consumed_once(self):
        client = Client(enforce_csrf_checks=True)
        verified_callback(client, "google", "/collection")
        key = client.session.session_key
        csrf = client.get(SESSION).json()["csrf"]
        barrier = Barrier(2, timeout=10)

        def finish(locale):
            try:
                concurrent = Client(enforce_csrf_checks=True)
                concurrent.cookies = deepcopy(client.cookies)
                barrier.wait()
                response = submit(concurrent, csrf, **agreement(locale))
                return response.status_code, concurrent
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = sorted(pool.map(finish, ("ua", "cs")), key=lambda pair: pair[0])
        self.assertEqual([status for status, _ in results], [200, 403])
        self.assertFalse(Session.objects.filter(pk=key).exists())
        winner = results[0][1]
        retry = submit(winner, winner.get(SESSION).json()["csrf"])
        self.assertEqual(retry.status_code, 200)
        self.assertEqual(
            retry.json()["data"]["receipt"]["locale"], TermsReceipt.objects.get().locale
        )
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(SocialAccount.objects.count(), 1)
        self.assertIsNone(results[1][1].get(SESSION).json()["user"])


class WriteGuardTests(TestCase):
    def test_exit_read_and_writes_while_a_decision_is_missing(self):
        owner = accepted_member("existing")
        self.client = Client(enforce_csrf_checks=True)
        self.client.force_login(owner)
        csrf = self.client.get(SESSION).json()["csrf"]
        headers = {"HTTP_X_CSRFTOKEN": csrf, "content_type": "application/json"}
        tastings = "/api/v2/tastings/"
        for _ in range(2):
            self.assertEqual(
                self.client.post(tastings, payload(), **headers).status_code, 201
            )
        active, deleted = Tasting.objects.order_by("pk")
        deleted.deleted_at, deleted.entry_version = now(), uuid4()
        deleted.save()
        base = f"{tastings}{active.pk}/"
        tea = f"/api/v2/teas/{active.tea_id}/"
        TermsReceipt.objects.filter(user=owner).delete()
        for path, body in (
            (tea, {"name": "Changed"}),
            (base, {"rating": 5}),
            (base + "state/", {"state": "trashed"}),
            (base + "sharing/", {"enabled": True}),
            (f"{tastings}{deleted.pk}/state/", {"state": "active"}),
        ):
            tag = self.client.get(path)["ETag"]
            result = self.client.patch(path, body, HTTP_IF_MATCH=tag, **headers)
            self.assertEqual(result.status_code, 403, path)
            self.assertIn("no-store", result["Cache-Control"])
        purge = {
            "ids": [deleted.pk],
            "entry_versions": {str(deleted.pk): str(deleted.entry_version)},
        }
        for path, body in (
            ("/api/v2/teas/", {"name": "New", "type": active.tea.type_id}),
            (tastings, payload()),
            ("/api/v2/trash/purges/", purge),
        ):
            self.assertEqual(self.client.post(path, body, **headers).status_code, 403)
        self.assertEqual(Tasting.objects.count(), 2)
        self.assertEqual(Tea.objects.count(), 2)
        self.assertFalse(ShareLink.objects.exists())
        self.assertFalse(PurgedReceipt.objects.exists())
        review = self.client.get(TERMS, HTTP_ACCEPT=MEDIA).json()
        self.assertEqual(review["data"]["state"], "required")
        self.assertEqual(len(review["data"]["documents"]), 3)
        self.assertEqual(
            self.client.delete(SESSION, HTTP_X_CSRFTOKEN=csrf).status_code, 204
        )
        self.assertIsNone(self.client.get(SESSION).json()["user"])
        self.assertFalse(TermsReceipt.objects.exists())

    def test_notification_cannot_waive_missed_mandatory_renewal(self):
        member = accepted_member("member")
        self.client.force_login(member)
        documents = {}
        for doc in snapshots.current_terms():
            for days, version, required in ((1, "2", True), (2, "3", False)):
                documents["terms", doc.locale, version] = replace(
                    doc,
                    version=version,
                    requires_acceptance=required,
                    effective_at=doc.effective_at + timedelta(days=days),
                )
        with (
            patch.dict(snapshots._DOCUMENTS, documents),
            patch.object(snapshots, "_CURRENT", "3"),
        ):
            self.assertEqual(self.client.get(TERMS).json()["state"], "required")
            result = self.client.post(
                "/api/v2/tastings/", payload(), content_type="application/json"
            )
            self.assertEqual(result.status_code, 403)
            self.assertEqual(submit(self.client, "").status_code, 200)
            self.assertEqual(TermsReceipt.objects.filter(user=member).count(), 2)

    def test_revoked_session_during_submission_cannot_write(self):
        self.client.force_login(User.objects.create_user("member"))

        def revoke(request, reviewed):
            Session.objects.filter(pk=request.session.session_key).delete()
            return accept_terms(request, reviewed)

        with patch.object(views, "accept_terms", revoke):
            self.assertEqual(submit(self.client, "").status_code, 403)
        self.assertFalse(TermsReceipt.objects.exists())
