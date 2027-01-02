import json
import uuid
from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import Client, TransactionTestCase, override_settings

from tea.features.accounts.models import Identity
from tea.features.memberships.models import (
    MembershipGrant,
    MembershipInvitation,
    SubscriptionPlan,
)


@override_settings(
    ROOT_URLCONF="tea.features.memberships.tests.invitation_urls",
    PASSWORD_AUTH_MAIL=True,
)
class InvitationHttpTests(TransactionTestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("admin")
        self.user = User.objects.create_user("member")
        self.other = User.objects.create_user("other")
        self.identity = Identity.objects.create(user=self.user)
        Identity.objects.create(user=self.admin)
        Identity.objects.create(user=self.other)
        self.plan, _ = SubscriptionPlan.objects.get_or_create(
            key="lover",
            defaults={
                "name": "Tea Lover",
                "priority": 10,
                "benefits": ["premium_wheels"],
            },
        )
        self.client = Client()
        self.patcher = patch("config.views.needs_acceptance", return_value=False)
        self.patcher.start()
        self.addCleanup(self.patcher.stop)
        self.terms_patcher = patch(
            "tea.features.memberships.services.invitations.needs_acceptance",
            return_value=False,
        )
        self.terms_patcher.start()
        self.addCleanup(self.terms_patcher.stop)
        self.origin = patch.dict(
            "os.environ", {"PUBLIC_ORIGIN": "https://www.teawheel.com"}
        )
        self.origin.start()
        self.addCleanup(self.origin.stop)

    def post(self, url, data, **headers):
        return self.client.post(
            url, json.dumps(data), content_type="application/json", **headers
        )

    def issue(self):
        self.client.force_login(self.admin)
        data = {
            "email": "friend@example.test",
            "plan": "lover",
            "duration_months": 6,
            "operation_id": str(uuid.uuid4()),
            "locale": "en",
        }
        with patch(
            "tea.features.memberships.services.invitations.send_invitation"
        ) as sent:
            response = self.post("/api/v2/admin/memberships/invitations/", data)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            response["Location"],
            "/api/v2/admin/memberships/invitations/" + response.json()["id"] + "/",
        )
        token = sent.call_args.args[0].link.split("#")[1]
        return response.json()["id"], token, data

    def prepare(self, token):
        self.client.logout()
        with patch("rest_framework.authentication.SessionAuthentication.enforce_csrf"):
            response = self.post(
                "/api/v2/membership-invitations/inspect/", {"token": token}
            )
        self.assertEqual(response.status_code, 200)
        self.assertNotIn(token, str(dict(self.client.session)))
        self.client.force_login(self.user)
        resumed = self.client.get("/api/v2/membership-invitations/inspect/")
        self.assertEqual(resumed.status_code, 200)
        self.assertEqual(resumed.json()["plan"], "Tea Lover")
        self.assertNotIn(token, resumed.content.decode())

    def test_issue_retry_rejects_changed_delivery_details(self):
        _, _, data = self.issue()
        url = "/api/v2/admin/memberships/invitations/"
        self.assertEqual(self.post(url, data).status_code, 200)
        for field, value in (("locale", "ua"), ("note", "New message")):
            with self.subTest(field=field):
                response = self.post(url, {**data, field: value})
                self.assertEqual(response.status_code, 409)

    def test_guest_inspection_needs_csrf_and_hides_recipient(self):
        _, token, _ = self.issue()
        self.client.logout()
        csrf_client = Client(enforce_csrf_checks=True)
        denied = csrf_client.post(
            "/api/v2/membership-invitations/inspect/",
            json.dumps({"token": token}),
            content_type="application/json",
        )
        self.assertEqual(denied.status_code, 403)
        with patch("rest_framework.authentication.SessionAuthentication.enforce_csrf"):
            result = self.post(
                "/api/v2/membership-invitations/inspect/", {"token": token}
            )
        self.assertEqual(result.status_code, 200)
        self.assertNotIn("friend@example.test", result.content.decode())
        self.assertIn("no-store", result["Cache-Control"])
        self.assertNotIn(token, result.content.decode())
        self.assertEqual(
            MembershipGrant.objects.filter(identity=self.identity).count(), 0
        )

    def test_proof_confirmation_and_replay(self):
        _, token, _ = self.issue()
        self.prepare(token)
        with patch(
            "tea.features.memberships.services.invitations.send_invitation_proof"
        ) as sent:
            response = self.post(
                "/api/v2/membership-invitations/proof/",
                {"locale": "en"},
            )
        self.assertEqual(response.status_code, 200)
        code = sent.call_args.args[1]
        body = {
            "identity": str(self.identity.pk),
            "code": code,
            "confirm": True,
        }
        wrong = self.post(
            "/api/v2/membership-invitations/accept/", {**body, "confirm": False}
        )
        self.assertEqual(wrong.status_code, 400)
        wrong = self.post(
            "/api/v2/membership-invitations/accept/",
            {**body, "identity": str(uuid.uuid4())},
        )
        self.assertEqual(wrong.status_code, 403)
        result = self.post("/api/v2/membership-invitations/accept/", body)
        self.assertEqual(result.status_code, 200)
        self.assertTrue(result.json()["created"])
        replay = self.post("/api/v2/membership-invitations/accept/", body)
        self.assertEqual(replay.status_code, 200)
        self.assertFalse(replay.json()["created"])
        self.assertEqual(
            MembershipGrant.objects.filter(identity=self.identity).count(), 1
        )

    def test_admin_restriction_and_resend(self):
        invite_id, token, data = self.issue()
        self.client.force_login(self.user)
        denied = self.post("/api/v2/admin/memberships/invitations/", data)
        self.assertEqual(denied.status_code, 403)
        self.client.force_login(self.admin)
        with patch(
            "tea.features.memberships.services.invitations.send_invitation"
        ) as sent:
            response = self.post(
                f"/api/v2/admin/memberships/invitations/{invite_id}/resend/",
                {"locale": "en"},
            )
        self.assertEqual(response.status_code, 200)
        self.assertNotEqual(sent.call_args.args[0].link.split("#")[1], token)

    def test_terms_block_acceptance_and_proof(self):
        _, token, _ = self.issue()
        self.client.force_login(self.user)
        with patch("config.views.needs_acceptance", return_value=True):
            response = self.post(
                "/api/v2/membership-invitations/proof/",
                {"locale": "en"},
            )
        self.assertEqual(response.status_code, 403)

    def test_vendor_inspection_and_invalid_query(self):
        _, token, _ = self.issue()
        self.client.logout()
        with patch("rest_framework.authentication.SessionAuthentication.enforce_csrf"):
            result = self.post(
                "/api/v2/membership-invitations/inspect/",
                {"token": token},
                HTTP_ACCEPT="application/vnd.tea-taster+json",
            )
            forbidden = self.post(
                "/api/v2/membership-invitations/inspect/?token=secret", {"token": token}
            )
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["data"]["plan"], "Tea Lover")
        self.assertNotIn(token, result.content.decode())
        self.assertEqual(forbidden.status_code, 403)

    def test_auth_return_is_local_and_fragment_free(self):
        from config.social import safe_return

        self.assertEqual(
            safe_return("/membership/invitation"), "/membership/invitation"
        )
        self.assertEqual(safe_return("//evil.test/"), "/")
        self.assertEqual(safe_return("/membership/invitation#secret"), "/")

    def test_terms_are_checked_again_after_owner_lock(self):
        _, token, _ = self.issue()
        self.prepare(token)
        with patch(
            "tea.features.memberships.services.invitations.needs_acceptance",
            return_value=True,
        ):
            response = self.post(
                "/api/v2/membership-invitations/proof/", {"locale": "en"}
            )
        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            MembershipGrant.objects.filter(identity=self.identity).exists()
        )

    def test_rotated_invitation_invalidates_saved_session(self):
        invite_id, token, _ = self.issue()
        self.prepare(token)
        other_client = Client()
        other_client.force_login(self.admin)
        with patch("tea.features.memberships.services.invitations.send_invitation"):
            response = other_client.post(
                f"/api/v2/admin/memberships/invitations/{invite_id}/resend/",
                json.dumps({"locale": "en"}),
                content_type="application/json",
            )
        self.assertEqual(response.status_code, 200)
        response = self.post("/api/v2/membership-invitations/proof/", {"locale": "en"})
        self.assertEqual(response.status_code, 404)

    def test_admin_lists_and_revokes_with_current_etag(self):
        invite_id, token, _ = self.issue()
        listing = self.client.get(
            "/api/v2/admin/memberships/invitations/",
            HTTP_ACCEPT="application/vnd.tea-taster+json",
        )
        self.assertEqual(listing.status_code, 200)
        body = listing.json()
        self.assertEqual(body["data"]["results"][0]["status"], "pending")
        self.assertEqual(body["data"]["results"][0]["email"], "friend@example.test")
        self.assertNotIn(token, listing.content.decode())
        self.assertIn(invite_id, body["_items"])
        filtered = self.client.get(
            "/api/v2/admin/memberships/invitations/?search=friend&page=1"
        )
        self.assertEqual(filtered.status_code, 200)
        self.assertEqual(len(filtered.json()["results"]), 1)
        path = f"/api/v2/admin/memberships/invitations/{invite_id}/"
        detail = self.client.get(path)
        self.assertEqual(detail.status_code, 200)
        missing = self.client.patch(
            path, json.dumps({"revoke": True}), content_type="application/json"
        )
        self.assertEqual(missing.status_code, 428)
        stale = self.client.patch(
            path,
            json.dumps({"revoke": True}),
            content_type="application/json",
            HTTP_IF_MATCH='"stale"',
        )
        self.assertEqual(stale.status_code, 412)
        result = self.client.patch(
            path,
            json.dumps({"revoke": True}),
            content_type="application/json",
            HTTP_IF_MATCH=detail["ETag"],
        )
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["status"], "revoked")
        self.client.force_login(self.user)
        self.assertEqual(
            self.client.get("/api/v2/admin/memberships/invitations/").status_code, 403
        )

    def test_list_continuation_preserves_filter_in_link_header(self):
        invite_id, _, _ = self.issue()
        original = MembershipInvitation.objects.get(pk=invite_id)
        MembershipInvitation.objects.bulk_create(
            [
                MembershipInvitation(
                    email="friend@example.test",
                    plan=self.plan,
                    duration_months=6,
                    token_hash=f"{index:064x}",
                    expires_at=original.expires_at,
                    created_by=original.created_by,
                )
                for index in range(50)
            ]
        )
        response = self.client.get(
            "/api/v2/admin/memberships/invitations/?search=friend&page=1",
            HTTP_ACCEPT="application/vnd.tea-taster+json",
        )
        self.assertEqual(response.status_code, 200)
        next_link = response.json()["_links"]["next"]["href"]
        self.assertEqual(response["Link"], f'<{next_link}>; rel="next"')
        self.assertIn("search=friend", next_link)
        self.assertEqual(response.json()["data"]["next"], 2)
