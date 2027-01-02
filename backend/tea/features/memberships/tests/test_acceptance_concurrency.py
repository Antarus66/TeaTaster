import hashlib
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch

from allauth.account.models import EmailAddress
from django.contrib.auth.models import User
from django.db import close_old_connections
from django.test import TransactionTestCase, override_settings
from django.utils import timezone

from tea.features.accounts.models import Identity
from tea.features.memberships.models import (
    MembershipGrant,
    MembershipInvitation,
    SubscriptionPlan,
)
from tea.features.memberships.services import invitations


@override_settings(PASSWORD_AUTH_MAIL=True)
class AcceptanceConcurrencyTests(TransactionTestCase):
    def setUp(self):
        self.owners = [
            Identity.objects.create(user=User.objects.create_user(name))
            for name in ("alice", "bob")
        ]
        plan = SubscriptionPlan.objects.create(key="gift", name="Gift", priority=99)
        self.token = "acceptance-race-token"
        self.invitation = MembershipInvitation.objects.create(
            email="friend@example.test",
            plan=plan,
            token_hash=hashlib.sha256(self.token.encode()).hexdigest(),
            expires_at=timezone.now() + timedelta(days=1),
        )
        EmailAddress.objects.create(
            user=self.owners[0].user, email=self.invitation.email, verified=True
        )
        self.terms = patch.object(invitations, "needs_acceptance", return_value=False)
        self.terms.start()
        self.addCleanup(self.terms.stop)

    def race(self, owners, codes, *, sync_after_owner_lock):
        barrier = Barrier(2, timeout=10)
        original_lock = invitations._lock_identity

        def synchronized_lock(identity):
            if not sync_after_owner_lock:
                barrier.wait()
            result = original_lock(identity)
            if sync_after_owner_lock:
                barrier.wait()
            return result

        def attempt(index):
            close_old_connections()
            try:
                try:
                    grant, created = invitations.accept_invitation(
                        token=self.token,
                        identity=owners[index],
                        session_key="session",
                        code=codes[index],
                    )
                    return grant.pk, created
                except invitations.InvalidInvitationError:
                    return None
            finally:
                close_old_connections()

        with patch.object(invitations, "_lock_identity", side_effect=synchronized_lock):
            with ThreadPoolExecutor(max_workers=2) as pool:
                return list(pool.map(attempt, range(2)))

    def test_same_account_concurrent_acceptance_returns_one_grant(self):
        outcomes = self.race(
            [self.owners[0]] * 2, [None, None], sync_after_owner_lock=False
        )
        self.assertEqual(MembershipGrant.objects.count(), 1)
        self.assertEqual(outcomes[0][0], outcomes[1][0])
        self.assertCountEqual([item[1] for item in outcomes], [True, False])
        grant, created = invitations.accept_invitation(
            token=self.token, identity=self.owners[0], session_key="session"
        )
        self.assertFalse(created)
        self.assertEqual(grant.pk, outcomes[0][0])

    def test_different_accounts_concurrent_acceptance_has_one_winner(self):
        with patch.object(invitations, "send_invitation_proof") as sent:
            invitations.send_proof(
                token=self.token, identity=self.owners[1], session_key="session"
            )
        code = sent.call_args.args[1]
        outcomes = self.race(self.owners, [None, code], sync_after_owner_lock=True)
        self.assertEqual(MembershipGrant.objects.count(), 1)
        self.assertEqual(sum(item is not None for item in outcomes), 1)
        winner = next(index for index, result in enumerate(outcomes) if result)
        loser = 1 - winner
        grant, created = invitations.accept_invitation(
            token=self.token, identity=self.owners[winner], session_key="session"
        )
        self.assertFalse(created)
        self.assertEqual(grant.pk, outcomes[winner][0])
        with self.assertRaises(invitations.InvalidInvitationError):
            invitations.accept_invitation(
                token=self.token, identity=self.owners[loser], session_key="session"
            )
