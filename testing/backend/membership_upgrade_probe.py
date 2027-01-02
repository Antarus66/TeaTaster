"""Check synthetic invitation proof across a refused rollback."""

import json
import os
from datetime import timedelta

import django


def main(action, identity, invitation_id=None):
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    django.setup()
    from django.core.serializers.json import DjangoJSONEncoder
    from django.db.migrations.recorder import MigrationRecorder
    from django.utils import timezone

    from tea.features.memberships.models import (
        InvitationProof,
        MembershipInvitation,
        SubscriptionPlan,
    )

    if action == "create":
        now = timezone.now()
        invitation = MembershipInvitation.objects.create(
            email="rollback-fixture@example.invalid",
            plan=SubscriptionPlan.objects.get(key="lover"),
            token_hash="a" * 64,
            expires_at=now + timedelta(days=1),
        )
        InvitationProof.objects.create(
            invitation=invitation,
            identity_id=identity,
            session_hash="b" * 64,
            code_hash="c" * 64,
            expires_at=now + timedelta(minutes=10),
            sent_at=now,
            sent_window=now,
        )
        invitation_id = str(invitation.pk)
    proof = InvitationProof.objects.filter(invitation_id=invitation_id).values().get()
    ledger = list(
        MigrationRecorder.Migration.objects.filter(app="tea")
        .order_by("name")
        .values("name", "applied")
    )
    result = {"invitation": invitation_id, "proof": proof, "ledger": ledger}
    if action == "delete":
        MembershipInvitation.objects.filter(pk=invitation_id).delete()
    print(json.dumps(result, cls=DjangoJSONEncoder))
