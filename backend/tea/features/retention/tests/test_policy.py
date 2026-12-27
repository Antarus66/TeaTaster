from datetime import UTC, datetime, timedelta
from unittest.mock import patch

from django.test import SimpleTestCase

from tea.features.retention.services import policy


class PolicyTests(SimpleTestCase):
    def test_exact_elapsed_periods(self):
        day = timedelta(days=1)
        self.assertEqual(policy.TRASH, 30 * day)
        self.assertEqual(policy.COPIES, 30 * day)
        self.assertEqual(policy.LOGS, 30 * day)
        self.assertEqual(policy.SECURITY, 90 * day)

    def test_existing_trash_has_full_grace(self):
        rollout = datetime(2026, 12, 27, 16, tzinfo=UTC)
        deadline = rollout + timedelta(days=30)
        step = timedelta(microseconds=1)
        with patch.object(policy, "activation", return_value=rollout):
            self.assertIsNone(policy.deletion_cutoff(deadline - step))
            self.assertEqual(policy.deletion_cutoff(deadline), rollout)
            self.assertEqual(policy.deletion_cutoff(deadline + step), rollout + step)
