"""Verify the current public projection without legacy routes."""

import secrets
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink, share_token
from tea.tests.fixtures import payload

NOTES = "fixture-hidden-note"
VENDOR = "application/vnd.tea-taster+json"


class SharedPrivacyTests(TestCase):
    def setUp(self):
        self.member = APIClient()
        self.member.force_authenticate(User.objects.create_user("private-owner"))
        self.visitor = APIClient()
        self.detail = self.submit()
        self.path = self.detail + "sharing/"

    def submit(self):
        response = self.member.post(
            "/api/v2/tastings/", dict(payload(), notes=NOTES), format="json"
        )
        self.assertEqual(response.status_code, 201)
        return response["Location"]

    def update(self, path, **body):
        tag = self.member.get(path)["ETag"]
        response = self.member.patch(path, body, format="json", HTTP_IF_MATCH=tag)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def issue(self):
        grant = self.update(self.path, enabled=True)
        self.assertFalse(grant["include_notes"])
        return grant["path"].replace("/share/", "/api/v2/public/tastings/") + "/"

    def test_unguessable_unique_grant(self):
        with patch(
            "tea.features.sharing.models.secrets.token_urlsafe",
            wraps=secrets.token_urlsafe,
        ) as random_value:
            self.assertRegex(share_token(), r"^[A-Za-z0-9_-]{43}$")
            random_value.assert_called_once_with(32)
        self.issue()
        link = ShareLink.objects.get()
        with self.assertRaises(IntegrityError), transaction.atomic():
            ShareLink.objects.create(tasting=link.tasting)
        other_id = self.submit().rstrip("/").split("/")[-1]
        with self.assertRaises(IntegrityError), transaction.atomic():
            ShareLink.objects.create(tasting_id=other_id, token=link.token)
        self.assertEqual(ShareLink.objects.count(), 1)

    def test_consent_revocation_and_restore(self):
        other = APIClient()
        other.force_authenticate(User.objects.create_user("other"))
        self.assertFalse(self.member.get(self.path).json()["enabled"])
        for client, denied in ((other, 404), (self.visitor, 403)):
            self.assertEqual(client.get(self.path).status_code, denied)
            response = client.patch(self.path, {"enabled": True}, format="json")
            self.assertEqual(response.status_code, denied)
        self.assertFalse(ShareLink.objects.exists())
        first = self.issue()
        hidden = self.visitor.get(first).json()
        self.assertEqual(
            set(hidden), {"tea", "wheel", "groups", "started_at", "tracking", "rating"}
        )
        self.assertNotIn("private-owner", str(hidden))
        self.assertNotIn(NOTES, str(hidden))
        for consent in (True, False):
            self.update(self.path, include_notes=consent)
            expected = {**hidden, "notes": NOTES} if consent else hidden
            for client in (self.visitor, other, self.member):
                result = client.get(first, HTTP_ACCEPT=VENDOR)
                self.assertEqual(
                    result.json(), {"data": expected, "_actions": {}, "_links": {}}
                )
        self.update(self.path, enabled=False)
        second = self.issue()
        self.assertNotEqual(first, second)
        self.assertEqual(self.visitor.get(second).json(), hidden)
        for state in ("trashed", "active"):
            self.update(self.detail + "state/", state=state)
            missing = self.visitor.get("/api/v2/public/tastings/unknown/")
            for path in (first, second):
                result = self.visitor.get(path)
                self.assertEqual(result.status_code, 404)
                self.assertEqual(result.json(), missing.json())
                self.assertNotIn("private-owner", str(result.json()))
                self.assertNotIn(NOTES, str(result.json()))
        self.assertFalse(self.member.get(self.path).json()["enabled"])
        self.assertEqual(self.member.get(self.detail).json()["notes"], NOTES)
