from dataclasses import replace
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import Client, TestCase

from tea.features.accounts.terms.models import TermsNoticeDismissal, TermsReceipt
from tea.features.accounts.terms.snapshots import current_terms, notice

from .registration import MEDIA, SESSION, TERMS

DISMISS = TERMS + "dismissals/"


class DismissalTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.owner = self.member("owner")
        self.version = current_terms()[0].version
        self.client.force_login(self.owner)

    def member(self, name):
        user = User.objects.create_user(name)
        previous = notice("terms", "ua", "1.0.0")
        TermsReceipt.objects.create(
            user=user, version=previous.version, digest=previous.digest, locale="ua"
        )
        return user

    def send(self, **body):
        return self.client.post(
            DISMISS,
            body,
            content_type="application/json",
            HTTP_X_CSRFTOKEN=self.client.get(SESSION).json()["csrf"],
            HTTP_ACCEPT=MEDIA,
        )

    def review(self):
        return self.client.get(TERMS, HTTP_ACCEPT=MEDIA).json()

    def test_own_dismissal_survives_login_without_an_agreement(self):
        review = self.review()
        self.assertEqual(review["data"]["state"], "notice")
        self.assertEqual(list(review["_actions"]), ["dismiss-notice"])
        self.assertEqual(review["_actions"]["dismiss-notice"]["href"], DISMISS)
        self.assertFalse(TermsNoticeDismissal.objects.exists())
        for _ in range(2):
            self.assertEqual(self.send(version=self.version).status_code, 204)
        self.assertEqual(TermsNoticeDismissal.objects.count(), 1)
        self.client.force_login(self.member("other"))
        self.assertEqual(self.review()["data"]["state"], "notice")
        self.client.force_login(self.owner)
        after = self.review()
        self.assertEqual(after["_actions"], {})
        self.assertEqual(after["data"], review["data"] | {"state": "dismissed"})
        self.assertEqual(TermsReceipt.objects.filter(user=self.owner).count(), 1)
        self.owner.delete()
        self.assertFalse(TermsNoticeDismissal.objects.exists())

    def test_a_new_version_or_required_renewal_is_independent(self):
        self.assertEqual(self.send(version=self.version).status_code, 204)
        for required, expected in ((False, "notice"), (True, "required")):
            updated = [
                replace(doc, version="2.0.0", requires_acceptance=required)
                for doc in current_terms()
            ]
            with patch(
                "tea.features.accounts.terms.queries.current_terms",
                return_value=updated,
            ):
                self.assertEqual(self.review()["data"]["state"], expected)
        TermsReceipt.objects.all().delete()
        self.assertEqual(self.review()["data"]["state"], "required")
        self.assertEqual(self.send(version=self.version).status_code, 409)
        self.assertFalse(TermsReceipt.objects.exists())

    def test_stale_malformed_or_unauthorized_requests_cannot_dismiss(self):
        self.assertEqual(self.client.post(DISMISS, {}).status_code, 403)
        self.assertEqual(self.send(version="obsolete").status_code, 409)
        self.assertEqual(
            self.send(version=self.version, accepted=True).status_code, 400
        )
        self.assertEqual(self.send(version=self.version, user="other").status_code, 400)
        self.client.logout()
        self.assertEqual(self.send(version=self.version).status_code, 403)
        self.assertFalse(TermsNoticeDismissal.objects.exists())
