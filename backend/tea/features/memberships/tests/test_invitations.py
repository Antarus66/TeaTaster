import uuid
from datetime import UTC, datetime, timedelta
from unittest.mock import patch

from allauth.account.models import EmailAddress
from django.contrib.auth.models import User
from django.test import TransactionTestCase, override_settings
from django.utils import timezone as clock

from tea.features.accounts.models import Identity
from tea.features.memberships.adapters.mail import InvitationMailUnavailableError
from tea.features.memberships.models import (
    InvitationProof,
    MembershipGrant,
    MembershipInvitation,
    SubscriptionPlan,
)
from tea.features.memberships.services import OperationConflictError
from tea.features.memberships.services.invitations import (
    InvalidInvitationError,
    ProofRateLimitError,
    ProofRequiredError,
    accept_invitation,
    inspect_invitation,
    issue_invitation,
    resend_invitation,
    send_proof,
)


@override_settings(PASSWORD_AUTH_MAIL=True)
class InvitationTests(TransactionTestCase):
    def setUp(self):
        patcher = patch(
            "tea.features.memberships.services.invitations.needs_acceptance",
            return_value=False,
        )
        patcher.start()
        self.addCleanup(patcher.stop)
        self.admin = Identity.objects.create(
            user=User.objects.create_superuser("admin")
        )
        self.owner = Identity.objects.create(user=User.objects.create_user("owner"))
        self.other = Identity.objects.create(user=User.objects.create_user("other"))
        self.plan, _ = SubscriptionPlan.objects.get_or_create(
            key="lover",
            defaults={
                "name": "Tea Lover",
                "priority": 10,
                "benefits": ["premium_wheels"],
            },
        )
        self.args = dict(
            actor=self.admin,
            email="friend@example.test",
            plan=self.plan,
            duration_months=6,
            operation_id=uuid.uuid4(),
            origin="https://www.teawheel.com",
            locale="en",
            duration="6 months",
            deadline="14 January 2027",
        )

    def issue(self):
        with patch(
            "tea.features.memberships.services.invitations.send_invitation"
        ) as sent:
            invitation, created = issue_invitation(**self.args)
        self.assertTrue(created)
        token = sent.call_args.args[0].link.split("#")[1]
        return invitation, token

    def test_issue_retry_and_scanner(self):
        invitation, token = self.issue()
        self.assertEqual(inspect_invitation(token).pk, invitation.pk)
        self.assertEqual(inspect_invitation(token).pk, invitation.pk)
        result, created = issue_invitation(**self.args)
        self.assertEqual(result.pk, invitation.pk)
        self.assertFalse(created)
        self.assertEqual(MembershipGrant.objects.filter(identity=self.owner).count(), 0)

    def test_issue_retry_rejects_each_changed_field_and_actor(self):
        self.issue()
        other_admin = Identity.objects.create(
            user=User.objects.create_superuser("another-admin")
        )
        other_plan = SubscriptionPlan.objects.create(
            key="other", name="Other", priority=42, benefits=[]
        )
        changes = {
            "actor": other_admin,
            "email": "another@example.test",
            "plan": other_plan,
            "duration_months": None,
            "locale": "ua",
            "note": "A different message",
        }
        for field, value in changes.items():
            with self.subTest(field=field), self.assertRaises(OperationConflictError):
                issue_invitation(**{**self.args, field: value})

    def test_resend_rotates_token(self):
        invitation, old = self.issue()
        with patch(
            "tea.features.memberships.services.invitations.send_invitation"
        ) as sent:
            resend_invitation(
                actor=self.admin,
                invitation_id=invitation.pk,
                origin=self.args["origin"],
                locale="en",
                duration="6 months",
                deadline="soon",
            )
        new = sent.call_args.args[0].link.split("#")[1]
        with self.assertRaises(InvalidInvitationError):
            inspect_invitation(old)
        self.assertEqual(inspect_invitation(new).pk, invitation.pk)

    def test_failed_delivery_keeps_pending(self):
        with patch(
            "tea.features.memberships.services.invitations.send_invitation",
            side_effect=InvitationMailUnavailableError,
        ):
            with self.assertRaises(InvitationMailUnavailableError):
                issue_invitation(**self.args)
        result, created = issue_invitation(**self.args)
        self.assertFalse(created)
        self.assertIsNone(result.grant_id)

    @override_settings(PASSWORD_AUTH_MAIL=False)
    def test_disabled_delivery_does_not_create_invitation(self):
        with self.assertRaises(InvitationMailUnavailableError):
            issue_invitation(**self.args)
        self.assertFalse(
            MembershipInvitation.objects.filter(
                operation_id=self.args["operation_id"]
            ).exists()
        )

    def test_disabled_resend_preserves_link_and_existing_proof(self):
        invitation, token = self.issue()
        with patch(
            "tea.features.memberships.services.invitations.send_invitation_proof"
        ) as sent:
            send_proof(token=token, identity=self.owner, session_key="session")
        code = sent.call_args.args[1]
        with override_settings(PASSWORD_AUTH_MAIL=False):
            with self.assertRaises(InvitationMailUnavailableError):
                resend_invitation(
                    actor=self.admin,
                    invitation_id=invitation.pk,
                    origin=self.args["origin"],
                    locale="en",
                    duration="6 months",
                    deadline="soon",
                )
            with self.assertRaises(InvitationMailUnavailableError):
                send_proof(token=token, identity=self.owner, session_key="session")
            replay, created = issue_invitation(**self.args)
            self.assertEqual(replay.pk, invitation.pk)
            self.assertFalse(created)
        self.assertEqual(inspect_invitation(token).pk, invitation.pk)
        grant, created = accept_invitation(
            token=token, identity=self.owner, session_key="session", code=code
        )
        self.assertTrue(created)
        self.assertEqual(grant.identity_id, self.owner.pk)

    def test_proof_bound_to_account_and_session_and_retry(self):
        invitation, token = self.issue()
        with patch(
            "tea.features.memberships.services.invitations.send_invitation_proof"
        ) as sent:
            send_proof(token=token, identity=self.owner, session_key="session")
        code = sent.call_args.args[1]
        with self.assertRaises(ProofRateLimitError):
            send_proof(token=token, identity=self.owner, session_key="session")
        with self.assertRaises(ProofRequiredError):
            accept_invitation(
                token=token, identity=self.other, session_key="session", code=code
            )
        with self.assertRaises(ProofRequiredError):
            accept_invitation(
                token=token, identity=self.owner, session_key="other", code=code
            )
        for _ in range(5):
            with self.assertRaises(ProofRequiredError):
                accept_invitation(
                    token=token,
                    identity=self.owner,
                    session_key="session",
                    code="wrong",
                )
        self.assertEqual(InvitationProof.objects.get(invitation=invitation).attempts, 5)
        with self.assertRaises(ProofRequiredError):
            accept_invitation(
                token=token, identity=self.owner, session_key="session", code=code
            )

    def test_verified_inbox_and_acceptance_replay(self):
        invitation, token = self.issue()
        EmailAddress.objects.create(
            user=self.owner.user, email=invitation.email, verified=True
        )
        with patch(
            "tea.features.memberships.services.invitations.timezone.now",
            return_value=datetime(2027, 1, 31, tzinfo=UTC),
        ):
            # Keep the invitation valid at the controlled time.
            invitation.expires_at = datetime(2027, 2, 14, tzinfo=UTC)
            invitation.save(update_fields=["expires_at"])
            grant, created = accept_invitation(
                token=token, identity=self.owner, session_key="session"
            )
        self.assertTrue(created)
        self.assertEqual(grant.ends_at, datetime(2027, 7, 31, tzinfo=UTC))
        again, created = accept_invitation(
            token=token, identity=self.owner, session_key="session"
        )
        self.assertFalse(created)
        self.assertEqual(again.pk, grant.pk)
        with self.assertRaises(InvalidInvitationError):
            accept_invitation(token=token, identity=self.other, session_key="session")

    def test_valid_proof_accepts_once(self):
        _, token = self.issue()
        with patch(
            "tea.features.memberships.services.invitations.send_invitation_proof"
        ) as sent:
            send_proof(token=token, identity=self.owner, session_key="session")
        code = sent.call_args.args[1]
        grant, created = accept_invitation(
            token=token, identity=self.owner, session_key="session", code=code
        )
        self.assertTrue(created)
        self.assertEqual(grant.identity_id, self.owner.pk)
        self.assertFalse(InvitationProof.objects.exists())
        replay, created = accept_invitation(
            token=token, identity=self.owner, session_key="session"
        )
        self.assertFalse(created)
        self.assertEqual(replay.pk, grant.pk)

    def test_expired_proof_and_revoked_invitation_do_not_grant(self):
        invitation, token = self.issue()
        with patch(
            "tea.features.memberships.services.invitations.send_invitation_proof"
        ) as sent:
            send_proof(token=token, identity=self.owner, session_key="session")
        code = sent.call_args.args[1]
        proof = InvitationProof.objects.get(invitation=invitation)
        proof.expires_at = clock.now() - timedelta(seconds=1)
        proof.save(update_fields=["expires_at"])
        with self.assertRaises(ProofRequiredError):
            accept_invitation(
                token=token, identity=self.owner, session_key="session", code=code
            )
        invitation.revoked_at = clock.now()
        invitation.save(update_fields=["revoked_at"])
        with self.assertRaises(InvalidInvitationError):
            accept_invitation(token=token, identity=self.owner, session_key="session")
        self.assertFalse(MembershipGrant.objects.filter(identity=self.owner).exists())
