from datetime import timedelta
from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied, ValidationError
from django.test import TestCase
from django.utils import timezone

from tea.features.accounts.models import Identity
from tea.features.memberships.models import MembershipGrant, SubscriptionPlan
from tea.features.memberships.policy import get_membership
from tea.features.memberships.services import (
    OperationConflictError,
    StaleGrantError,
    grant_membership,
    revoke_membership,
)


class MembershipPolicyTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("tea")
        self.identity = Identity.objects.create(user=self.user)
        self.actor = Identity.objects.create(
            user=User.objects.create_superuser("admin")
        )
        self.lover = SubscriptionPlan.objects.get(key="lover")
        self.master = SubscriptionPlan.objects.get(key="master")
        self.now = timezone.now()

    def grant(self, plan, start, end=None):
        return MembershipGrant.objects.create(
            identity=self.identity,
            plan=plan,
            starts_at=start,
            ends_at=end,
        )

    def test_expiry_continuity_and_fallback(self):
        day = timedelta(days=1)
        self.grant(self.lover, self.now - day)
        self.grant(self.master, self.now - day, self.now + day)
        self.grant(self.master, self.now + day, self.now + 2 * day)
        current = get_membership(self.identity, at=self.now)
        self.assertEqual(current.plan, self.master)
        self.assertEqual(current.ends_at, self.now + 2 * day)
        self.assertEqual(current.fallback, self.lover)
        self.assertEqual(
            get_membership(self.identity, at=self.now + 2 * day).plan, self.lover
        )

    def test_mutation_idempotency_and_stale(self):
        operation = uuid4()
        params = dict(
            identity=self.identity,
            plan=self.lover,
            starts_at=self.now,
            ends_at=None,
            actor=self.actor,
            operation_id=operation,
        )
        grant, created = grant_membership(**params)
        self.assertTrue(created)
        self.assertFalse(grant_membership(**params)[1])
        with self.assertRaises(OperationConflictError):
            grant_membership(**(params | {"reason": "different"}))
        with self.assertRaises(StaleGrantError):
            revoke_membership(grant=grant, actor=self.actor, expected_version=2)
        revoked = revoke_membership(grant=grant, actor=self.actor, expected_version=1)
        self.assertIsNotNone(revoked.revoked_at)
        with self.assertRaises(PermissionDenied):
            grant_membership(**(params | {"actor": self.identity}))

    def test_invalid_benefit(self):
        self.lover.benefits = ["unknown"]
        with self.assertRaises(ValidationError):
            self.lover.full_clean()
