from datetime import timedelta

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from tea.features.memberships.models import MembershipGrant, SubscriptionPlan
from tea.features.memberships.queries import get_membership


class MembershipQueryScalingTests(TestCase):
    def test_resolution_and_session_queries_do_not_grow_with_grants_or_plans(self):
        user = User.objects.create_user("membership-scaling")
        self.client.force_login(user)
        identity = user.identity
        now = timezone.now()
        plans = [SubscriptionPlan.objects.get(key="lover")]
        plans.extend(
            SubscriptionPlan.objects.create(
                key=f"scaling-{index}",
                name=f"Plan {index}",
                priority=100 + index,
                benefits=["premium_wheels"],
            )
            for index in range(25)
        )
        expected_counts = None
        previous_count = 0
        for count in (1, 25, 100):
            MembershipGrant.objects.bulk_create(
                [
                    MembershipGrant(
                        identity=identity,
                        plan=plans[index % len(plans)],
                        starts_at=now - timedelta(days=1),
                        ends_at=now + timedelta(days=index + 1),
                    )
                    for index in range(previous_count, count)
                ]
            )
            previous_count = count
            for _ in range(2):
                with CaptureQueriesContext(connection) as policy_queries:
                    membership = get_membership(identity, at=now)
                    self.assertTrue(membership.has_benefit("premium_wheels"))
                    self.assertIsNotNone(membership.ends_at)
                with CaptureQueriesContext(connection) as session_queries:
                    response = self.client.get("/api/v2/session/")
                    self.assertEqual(response.status_code, 200)
                    self.assertTrue(response.json()["user"]["premium_styles"])
                counts = (len(policy_queries), len(session_queries))
                if expected_counts is None:
                    expected_counts = counts
                self.assertLessEqual(counts[0], expected_counts[0])
                self.assertLessEqual(counts[1], expected_counts[1])
        self.assertEqual(expected_counts[0], 3)
