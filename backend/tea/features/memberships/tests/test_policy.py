from datetime import timedelta
from uuid import uuid4

from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied, ValidationError
from django.test import TestCase
from django.utils import timezone

from tea.features.accounts.models import Identity
from tea.features.memberships.models import MembershipGrant, SubscriptionPlan
from tea.features.memberships.queries import get_membership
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

    def test_plan_write_paths_validate_and_protect_free(self):
        free = SubscriptionPlan.objects.get(key="free")
        with self.assertRaises(ValidationError):
            free.delete()
        with self.assertRaises(ValidationError):
            SubscriptionPlan.objects.filter(pk=free.pk).delete()
        with self.assertRaises(ValidationError):
            SubscriptionPlan.objects.filter(pk=free.pk).update(is_active=False)
        with self.assertRaises(ValidationError):
            SubscriptionPlan.objects.filter(pk=free.pk).update(benefits=["unknown"])
        self.lover.benefits = ["premium_wheels", "premium_wheels"]
        with self.assertRaises(ValidationError):
            self.lover.save()

    def test_replacement_retry_and_rollback(self):
        from tea.features.memberships.services import replace_membership

        grant = self.grant(self.lover, self.now)
        operation = uuid4()
        args = dict(
            grant=grant,
            actor=self.actor,
            expected_version=1,
            plan=self.master,
            starts_at=self.now,
            ends_at=None,
            operation_id=operation,
        )
        first = replace_membership(**args)
        again = replace_membership(**args)
        self.assertEqual(first[1].pk, again[1].pk)
        with self.assertRaises(OperationConflictError):
            replace_membership(**(args | {"reason": "different"}))
        self.assertEqual(
            MembershipGrant.objects.filter(identity=self.identity).count(), 2
        )
        other = self.grant(self.lover, self.now)
        self.master.is_active = False
        self.master.save()
        with self.assertRaises(ValidationError):
            replace_membership(**(args | {"grant": other, "operation_id": uuid4()}))
        other.refresh_from_db()
        self.assertIsNone(other.revoked_at)

    def test_scheduled_gap_revocation_and_lifetime_extension(self):
        day = timedelta(days=1)
        earlier = self.grant(self.master, self.now - 2 * day, self.now)
        later = self.grant(self.master, self.now + day)
        self.assertEqual(get_membership(self.identity, at=self.now).plan.key, "free")
        self.assertEqual(
            get_membership(self.identity, at=self.now + day).plan, self.master
        )
        earlier.revoked_at = self.now - day
        earlier.save(update_fields=["revoked_at"])
        self.assertEqual(
            get_membership(self.identity, at=self.now - day).plan.key, "free"
        )
        later.revoked_at = self.now
        later.save(update_fields=["revoked_at"])
        self.assertEqual(
            get_membership(self.identity, at=self.now + day).plan.key, "free"
        )
        self.grant(self.master, self.now, self.now + day)
        self.grant(self.master, self.now + day)
        self.assertIsNone(get_membership(self.identity, at=self.now).ends_at)

    def test_only_highest_plan_benefits_apply(self):
        self.master.benefits = []
        self.master.save()
        self.grant(self.lover, self.now)
        self.grant(self.master, self.now)
        result = get_membership(self.identity, at=self.now)
        self.assertFalse(result.has_benefit("premium_wheels"))

    def test_legacy_operator_command_grants_and_revokes(self):
        from django.core.management import call_command

        from tea.features.memberships.queries import has_benefit

        call_command("tasting_styles", "grant", str(self.identity.pk), verbosity=0)
        call_command("tasting_styles", "grant", str(self.identity.pk), verbosity=0)
        self.assertTrue(has_benefit(self.identity, "premium_wheels"))
        self.assertEqual(
            MembershipGrant.objects.filter(identity=self.identity).count(), 1
        )
        call_command("tasting_styles", "revoke", str(self.identity.pk), verbosity=0)
        self.assertFalse(has_benefit(self.identity, "premium_wheels"))
