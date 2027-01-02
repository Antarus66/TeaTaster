from uuid import uuid4

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.memberships.models import MembershipGrant
from tea.tests.fixtures import accepted_member

PLANS = "/api/v2/admin/memberships/plans/"
GRANTS = "/api/v2/admin/memberships/grants/"


class MembershipAdminTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = accepted_member("operator")
        self.admin.is_staff = True
        self.admin.is_superuser = True
        self.admin.save()
        self.admin_identity = Identity.objects.create(user=self.admin)
        self.member = accepted_member("taster")
        self.identity = Identity.objects.create(user=self.member)
        self.client.force_authenticate(self.admin)

    def test_plans_create_update_stale_and_protected_free(self):
        data = {
            "key": "friends",
            "name": "Friends",
            "priority": 30,
            "benefits": ["premium_wheels"],
            "is_active": True,
        }
        response = self.client.post(PLANS, data, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(self.client.post(PLANS, data, format="json").status_code, 409)
        url = PLANS + "friends/"
        tag = self.client.get(url)["ETag"]
        updated = self.client.patch(
            url, {"name": "Tea friends"}, format="json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(updated.status_code, 200, updated.content)
        self.assertEqual(
            self.client.patch(
                url, {"name": "Old"}, format="json", HTTP_IF_MATCH=tag
            ).status_code,
            412,
        )
        free = self.client.get(PLANS + "free/")
        self.assertEqual(
            self.client.delete(PLANS + "free/", HTTP_IF_MATCH=free["ETag"]).status_code,
            400,
        )
        self.client.force_authenticate(self.member)
        self.assertEqual(self.client.get(PLANS).status_code, 403)

    def test_grant_replay_search_and_revoke(self):
        payload = {
            "identity": str(self.identity.pk),
            "plan": "lover",
            "starts_at": timezone.now().isoformat(),
            "ends_at": None,
            "operation_id": str(uuid4()),
        }
        created = self.client.post(GRANTS, payload, format="json")
        self.assertEqual(created.status_code, 201, created.content)
        again = self.client.post(GRANTS, payload, format="json")
        self.assertEqual(again.status_code, 200, again.content)
        self.assertEqual(
            MembershipGrant.objects.filter(identity=self.identity).count(), 1
        )
        listing = self.client.get(GRANTS + "?search=taster")
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(listing.json()["total"], 1)
        url = GRANTS + str(created.json()["id"]) + "/"
        response = self.client.get(url)
        self.assertEqual(
            self.client.delete(url, HTTP_IF_MATCH='"stale"').status_code, 412
        )
        revoked = self.client.delete(url, HTTP_IF_MATCH=response["ETag"])
        self.assertEqual(revoked.status_code, 200, revoked.content)
        self.assertIsNotNone(revoked.json()["revoked_at"])

    def test_replace_replay_and_conflict(self):
        payload = {
            "identity": str(self.identity.pk),
            "plan": "lover",
            "starts_at": timezone.now().isoformat(),
            "ends_at": None,
            "operation_id": str(uuid4()),
        }
        created = self.client.post(GRANTS, payload, format="json")
        url = GRANTS + str(created.json()["id"]) + "/"
        tag = self.client.get(url)["ETag"]
        replacement = dict(payload)
        replacement.pop("identity")
        replacement.update(plan="master", operation_id=str(uuid4()))
        first = self.client.post(
            url + "replacement/", replacement, format="json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(first.status_code, 200, first.content)
        retry = self.client.post(
            url + "replacement/", replacement, format="json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(retry.status_code, 200, retry.content)
        self.assertEqual(first.json()["id"], retry.json()["id"])
        replacement["reason"] = "changed"
        changed = self.client.post(
            url + "replacement/", replacement, format="json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(changed.status_code, 409)

    def test_vendor_media_and_invalid_input(self):
        vendor = "application/vnd.tea-taster+json"
        response = self.client.get(PLANS, HTTP_ACCEPT=vendor)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["data"]), 3)
        self.assertIn("matrix", response.json()["_links"])
        self.assertIn("{key}", response.json()["_links"]["plan"]["href"])
        self.assertEqual(response.json()["_actions"]["create-plan"]["method"], "POST")
        matrix = self.client.get(
            "/api/v2/admin/memberships/matrix/", HTTP_ACCEPT=vendor
        )
        self.assertEqual(matrix.json()["_actions"]["update-matrix"]["method"], "PATCH")
        invalid = {
            "key": "bad",
            "name": "Bad",
            "priority": 31,
            "benefits": ["unknown"],
            "is_active": True,
        }
        self.assertEqual(
            self.client.post(PLANS, invalid, format="json").status_code, 400
        )
        self.assertEqual(self.client.get(GRANTS + "?page=0").status_code, 400)

    def test_grant_page_navigation_preserves_search(self):
        from tea.features.memberships.models import SubscriptionPlan

        plan = SubscriptionPlan.objects.get(key="lover")
        MembershipGrant.objects.bulk_create(
            [
                MembershipGrant(
                    identity=self.identity, plan=plan, starts_at=timezone.now()
                )
                for _ in range(51)
            ]
        )
        vendor = "application/vnd.tea-taster+json"
        first = self.client.get(GRANTS + "?search=taster", HTTP_ACCEPT=vendor)
        self.assertEqual(len(first.json()["data"]["results"]), 50)
        next_url = first.json()["_links"]["next"]["href"]
        self.assertIn("search=taster", next_url)
        second = self.client.get(next_url, HTTP_ACCEPT=vendor)
        self.assertEqual(len(second.json()["data"]["results"]), 1)
        self.assertIn("prev", second.json()["_links"])
        self.assertIn("create-grant", second.json()["_actions"])
        self.assertIn("{id}", second.json()["_links"]["grant"]["href"])
        self.assertIn('rel="prev"', second["Link"])

    def test_staff_search_discovers_first_time_members(self):
        path = "/api/v2/admin/memberships/members/"
        self.assertEqual(self.client.get(path + "?search=t").status_code, 400)
        response = self.client.get(path + "?search=tast")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "results": [{"id": str(self.identity.pk), "name": "taster"}],
                "has_more": False,
            },
        )
        listing = self.client.get(GRANTS, HTTP_ACCEPT="application/vnd.tea-taster+json")
        self.assertIn("{?search}", listing.json()["_links"]["members"]["href"])
        self.client.force_authenticate(self.member)
        self.assertEqual(self.client.get(path + "?search=tast").status_code, 403)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(path + "?search=tast").status_code, 403)
