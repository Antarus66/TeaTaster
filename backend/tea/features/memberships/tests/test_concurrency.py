from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4

from django.contrib.auth.models import User
from django.db import close_old_connections
from django.test import TransactionTestCase
from django.utils import timezone

from tea.features.accounts.models import Identity
from tea.features.memberships.models import MembershipGrant, SubscriptionPlan
from tea.features.memberships.services import OperationConflictError, grant_membership


class ConcurrentGrantTests(TransactionTestCase):
    def test_same_operation_across_owners_has_one_winner(self):
        actor = Identity.objects.create(user=User.objects.create_superuser("admin"))
        owners = [
            Identity.objects.create(user=User.objects.create_user(name))
            for name in ("alice", "bob")
        ]
        plans = [
            SubscriptionPlan.objects.update_or_create(
                key=key,
                defaults={
                    "name": name,
                    "priority": priority,
                    "benefits": ["premium_wheels"],
                    "is_active": True,
                },
            )[0]
            for key, name, priority in (
                ("lover", "Tea Lover", 10),
                ("master", "Tea Master", 20),
            )
        ]
        barrier = Barrier(2)
        operation = uuid4()
        moment = timezone.now()

        def attempt(index):
            close_old_connections()
            try:
                barrier.wait(timeout=10)
                try:
                    grant_membership(
                        identity=owners[index],
                        plan=plans[index],
                        starts_at=moment,
                        ends_at=None,
                        actor=actor,
                        operation_id=operation,
                    )
                    return "created"
                except OperationConflictError:
                    return "conflict"
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(attempt, range(2)))
        self.assertCountEqual(outcomes, ["created", "conflict"])
        self.assertEqual(
            MembershipGrant.objects.filter(operation_id=operation).count(), 1
        )
