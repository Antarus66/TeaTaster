from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone

from tea.features.memberships.models import MembershipGrant, SubscriptionPlan


class MembershipSessionTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("membership-user")
        self.client.force_login(self.user)
        self.identity = self.user.identity

    def test_session_and_private_membership_reflect_plan(self):
        lover = SubscriptionPlan.objects.get(key="lover")
        grant = MembershipGrant.objects.create(
            identity=self.identity, plan=lover, starts_at=timezone.now()
        )
        for accept in ("application/json", "application/vnd.tea-taster+json"):
            session = self.client.get("/api/v2/session/", HTTP_ACCEPT=accept)
            self.assertEqual(session.status_code, 200)
            data = session.json().get("data", session.json())
            self.assertTrue(data["user"]["premium_styles"])
            self.assertEqual(data["user"]["membership"]["key"], "lover")
            self.assertIsNone(data["user"]["membership"]["ends_at"])
            response = self.client.get("/api/v2/membership/", HTTP_ACCEPT=accept)
            self.assertEqual(response.status_code, 200)
            membership = response.json().get("data", response.json())
            self.assertEqual(membership["key"], "lover")
        grant.revoked_at = timezone.now()
        grant.save(update_fields=["revoked_at"])
        data = self.client.get("/api/v2/session/").json()
        self.assertEqual(data["user"]["membership"]["key"], "free")
        self.assertFalse(data["user"]["premium_styles"])

    def test_missing_identity_returns_private_unavailable(self):
        identity_id = str(self.identity.pk)
        self.identity.delete()
        for accept in ("application/json", "application/vnd.tea-taster+json"):
            response = self.client.get("/api/v2/membership/", HTTP_ACCEPT=accept)
            self.assertEqual(response.status_code, 503)
            self.assertEqual(response["Content-Type"], "application/problem+json")
            self.assertIn("no-store", response["Cache-Control"])
            self.assertNotIn(identity_id, response.content.decode())

    def test_database_failure_returns_private_unavailable(self):
        from unittest.mock import patch

        from django.db import DatabaseError

        with patch(
            "tea.features.memberships.views.membership_data", side_effect=DatabaseError
        ):
            response = self.client.get("/api/v2/membership/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertIn("no-store", response["Cache-Control"])

    def test_guest_cannot_read_membership(self):
        self.client.logout()
        self.assertEqual(self.client.get("/api/v2/membership/").status_code, 403)


class MembershipMatrixTests(TestCase):
    url = "/api/v2/admin/memberships/matrix/"

    def setUp(self):
        from tea.features.accounts.terms.models import TermsReceipt
        from tea.features.accounts.terms.snapshots import current_terms

        self.admin = User.objects.create_superuser("membership-admin")
        terms = current_terms()[0]
        TermsReceipt.objects.create(
            user=self.admin, version=terms.version, digest=terms.digest, locale="en"
        )
        self.client.force_login(self.admin)

    def test_matrix_save_and_stale_write(self):
        import json

        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        plans = response.json()["plans"]
        payload = {
            "plans": [
                {"key": plan["key"], "benefits": ["premium_wheels"]} for plan in plans
            ]
        }
        old = response["ETag"]
        response = self.client.patch(
            self.url,
            data=json.dumps(payload),
            content_type="application/json",
            HTTP_IF_MATCH=old,
        )
        self.assertEqual(response.status_code, 200, response.content)
        self.assertIn(
            "premium_wheels", SubscriptionPlan.objects.get(key="free").benefits
        )
        stale = self.client.patch(
            self.url,
            data=json.dumps(payload),
            content_type="application/json",
            HTTP_IF_MATCH=old,
        )
        self.assertEqual(stale.status_code, 412)

    def test_non_admin_cannot_read_or_edit_matrix(self):
        self.client.force_login(User.objects.create_user("ordinary-member"))
        self.assertEqual(self.client.get(self.url).status_code, 403)

    def test_matrix_rejects_unknown_feature_without_partial_write(self):
        import json

        response = self.client.get(self.url)
        plans = response.json()["plans"]
        before = list(
            SubscriptionPlan.objects.order_by("pk").values_list("benefits", flat=True)
        )
        payload = {
            "plans": [
                {"key": plan["key"], "benefits": ["not_supported"]} for plan in plans
            ]
        }
        result = self.client.patch(
            self.url,
            data=json.dumps(payload),
            content_type="application/json",
            HTTP_IF_MATCH=response["ETag"],
        )
        self.assertEqual(result.status_code, 400)
        after = list(
            SubscriptionPlan.objects.order_by("pk").values_list("benefits", flat=True)
        )
        self.assertEqual(before, after)
