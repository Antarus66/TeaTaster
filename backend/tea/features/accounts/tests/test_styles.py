from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from threading import Barrier
from uuid import uuid4

from django.contrib import admin
from django.contrib.auth.models import User
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import connection, connections, transaction
from django.test import TestCase, TransactionTestCase
from django.test.utils import CaptureQueriesContext

from tea.features.accounts.models import Identity
from tea.features.memberships.models import SubscriptionPlan
from tea.features.memberships.queries import has_benefit
from tea.features.memberships.services import set_premium_styles

SESSION = "/api/v2/session/"


class StyleTests(TestCase):
    def setUp(self):
        self.member = User.objects.create_user("taster")
        self.client.force_login(self.member)
        self.identity = Identity.objects.get(user=self.member)

    def test_command_and_session(self):
        other = Identity.objects.create(user=User.objects.create_superuser("operator"))
        self.assertFalse(admin.site.is_registered(Identity))
        for action in ("grant", "grant", "revoke", "revoke"):
            enabled = action == "grant"
            result = StringIO()
            call_command("tasting_styles", action, str(self.identity.pk), stdout=result)
            self.assertNotIn(str(self.identity.pk), result.getvalue())
            self.assertNotIn(self.member.username, result.getvalue())
            self.identity.refresh_from_db()
            self.assertIs(has_benefit(self.identity, "premium_wheels"), enabled)
            self.assertEqual(self.identity.user, self.member)
            other.refresh_from_db()
            self.assertFalse(has_benefit(other, "premium_wheels"))
            with CaptureQueriesContext(connection) as queries:
                response = self.client.get(SESSION)
            self.assertEqual(sum("tea_identity" in q["sql"] for q in queries), 1)
            user = response.json()["user"]
            self.assertIs(user["premium_styles"], enabled)
            self.assertEqual(user["role"], "member")
            vendor = self.client.get(
                SESSION, HTTP_ACCEPT="application/vnd.tea-taster+json"
            )
            self.assertEqual(vendor.json()["data"]["user"], user)
            self.assertEqual(self.client.head(SESSION).content, b"")

    def test_invalid_target_and_rollback(self):
        for target in ("wrong", str(uuid4())):
            with self.assertRaises(CommandError):
                call_command("tasting_styles", "grant", target)
        with self.assertRaises(RuntimeError), transaction.atomic():
            set_premium_styles(self.identity.pk, enabled=True)
            raise RuntimeError
        self.assertFalse(has_benefit(Identity.objects.get(), "premium_wheels"))

    def test_erasure(self):
        set_premium_styles(self.identity.pk, enabled=True)
        self.member.delete()
        self.assertFalse(Identity.objects.exists())
        self.client.force_login(User.objects.create_user("taster"))
        self.assertFalse(has_benefit(Identity.objects.get(), "premium_wheels"))


class ConcurrentStylesTests(TransactionTestCase):
    def setUp(self):
        SubscriptionPlan.objects.update_or_create(
            key="lover",
            defaults={
                "name": "Tea Lover",
                "priority": 10,
                "benefits": ["premium_wheels"],
                "is_active": True,
            },
        )
        SubscriptionPlan.objects.update_or_create(
            key="free",
            defaults={"name": "Free", "priority": 0, "benefits": [], "is_active": True},
        )

    def test_serial_grants(self):
        identity = Identity.objects.create(user=User.objects.create_user("taster"))
        start = Barrier(2, timeout=10)
        order = []

        def change(enabled):
            try:
                start.wait()
                with transaction.atomic():
                    set_premium_styles(identity.pk, enabled=enabled)
                    order.append(enabled)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            list(pool.map(change, (True, False)))
        identity.refresh_from_db()
        self.assertIs(has_benefit(identity, "premium_wheels"), order[-1])
