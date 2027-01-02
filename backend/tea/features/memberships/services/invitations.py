"""Issue invitations and accept them only with bound inbox proof."""

import calendar
import hashlib
import json
import secrets
from datetime import timedelta
from urllib.parse import quote

from allauth.account.models import EmailAddress
from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac

from tea.features.accounts.terms.queries import needs_acceptance, receipts_for

from ..adapters.mail import (
    InvitationMail,
    require_mail_delivery,
    send_invitation,
    send_invitation_proof,
)
from ..models import (
    InvitationProof,
    MembershipGrant,
    MembershipInvitation,
    SubscriptionPlan,
)
from ..services import OperationConflictError, _authorize


class InvalidInvitationError(Exception):
    pass


class ProofRequiredError(Exception):
    pass


class ProofRateLimitError(Exception):
    pass


def _hash_token(token):
    return hashlib.sha256(token.encode()).hexdigest()


def _hash_session(session_key):
    if not session_key:
        raise PermissionDenied
    return salted_hmac(
        "membership.session", session_key, algorithm="sha256"
    ).hexdigest()


def _hash_code(invitation_id, identity_id, session_hash, code):
    message = f"{invitation_id}:{identity_id}:{session_hash}:{code}"
    return salted_hmac("membership.proof", message, algorithm="sha256").hexdigest()


def _lock_identity(identity):
    User.objects.select_for_update().get(pk=identity.user_id, is_active=True)
    return type(identity).objects.select_for_update().get(pk=identity.pk)


def _valid(invitation, now):
    return (
        invitation.revoked_at is None
        and invitation.expires_at > now
        and invitation.plan.is_active
    )


def _digest(actor_id, email, plan_id, duration_months, locale, note):
    payload = [
        str(actor_id),
        email.strip().lower(),
        plan_id,
        duration_months,
        locale,
        note,
    ]
    return salted_hmac(
        "membership.invitation.request",
        json.dumps(payload, separators=(",", ":")),
        algorithm="sha256",
    ).hexdigest()


def _deliver(invitation, token, *, origin, locale, duration, deadline, note):
    link = origin.rstrip("/") + "/membership/invitation/#" + quote(token, safe="")
    send_invitation(
        InvitationMail(
            recipient=invitation.email,
            plan=invitation.plan.name,
            duration=duration,
            deadline=deadline,
            link=link,
            origin=origin,
            locale=locale,
            note=note,
        )
    )


def issue_invitation(
    *,
    actor,
    email,
    plan,
    duration_months,
    operation_id,
    origin,
    locale,
    duration,
    deadline,
    note="",
):
    _authorize(actor)
    if transaction.get_connection().in_atomic_block:
        raise RuntimeError("Invitation delivery requires an outermost transaction")
    if duration_months is not None and duration_months <= 0:
        raise ValidationError("Duration must be positive.")
    token = secrets.token_urlsafe(32)
    digest = _digest(actor.pk, email, plan.pk, duration_months, locale, note)
    with transaction.atomic():
        plan = SubscriptionPlan.objects.select_for_update().get(pk=plan.pk)
        existing = MembershipInvitation.objects.filter(
            operation_id=operation_id
        ).first()
        if existing:
            if existing.request_hash != digest:
                raise OperationConflictError
            return existing, False
        if not plan.is_active:
            raise ValidationError("Plan unavailable.")
        require_mail_delivery()
        try:
            with transaction.atomic():
                invitation = MembershipInvitation.objects.create(
                    email=email.strip(),
                    plan=plan,
                    duration_months=duration_months,
                    token_hash=_hash_token(token),
                    expires_at=timezone.now() + timedelta(days=14),
                    created_by=actor,
                    operation_id=operation_id,
                    request_hash=digest,
                )
        except IntegrityError:
            existing = MembershipInvitation.objects.filter(
                operation_id=operation_id
            ).first()
            if existing is None:
                raise
            if existing.request_hash != digest:
                raise OperationConflictError from None
            return existing, False
    _deliver(
        invitation,
        token,
        origin=origin,
        locale=locale,
        duration=duration,
        deadline=deadline,
        note=note,
    )
    return invitation, True


def resend_invitation(
    *, actor, invitation_id, origin, locale, duration, deadline, note=""
):
    _authorize(actor)
    if transaction.get_connection().in_atomic_block:
        raise RuntimeError("Invitation delivery requires an outermost transaction")
    require_mail_delivery()
    token = secrets.token_urlsafe(32)
    with transaction.atomic():
        invitation = (
            MembershipInvitation.objects.select_for_update(of=("self",))
            .select_related("plan")
            .get(pk=invitation_id)
        )
        if invitation.grant_id or not _valid(invitation, timezone.now()):
            raise InvalidInvitationError
        invitation.token_hash = _hash_token(token)
        invitation.save(update_fields=["token_hash"])
        InvitationProof.objects.filter(invitation=invitation).delete()
    _deliver(
        invitation,
        token,
        origin=origin,
        locale=locale,
        duration=duration,
        deadline=deadline,
        note=note,
    )
    return invitation


def inspect_invitation(token):
    invitation = (
        MembershipInvitation.objects.select_related("plan")
        .filter(token_hash=_hash_token(token))
        .first()
    )
    if not invitation or invitation.grant_id or not _valid(invitation, timezone.now()):
        raise InvalidInvitationError
    return invitation


def send_proof(*, token=None, token_digest=None, identity, session_key, locale="en"):
    if transaction.get_connection().in_atomic_block:
        raise RuntimeError("Proof delivery requires an outermost transaction")
    require_mail_delivery()
    session_hash = _hash_session(session_key)
    code = f"{secrets.randbelow(1000000):06d}"
    with transaction.atomic():
        _lock_identity(identity)
        if needs_acceptance(receipts_for(identity.user).first()):
            raise PermissionDenied
        invitation = (
            MembershipInvitation.objects.select_for_update(of=("self",))
            .select_related("plan")
            .filter(token_hash=token_digest or _hash_token(token))
            .first()
        )
        now = timezone.now()
        if not invitation or invitation.grant_id or not _valid(invitation, now):
            raise InvalidInvitationError
        proof = (
            InvitationProof.objects.select_for_update()
            .filter(invitation=invitation)
            .first()
        )
        if proof and proof.sent_window > now - timedelta(hours=1):
            if proof.sent_count >= 5 or proof.sent_at > now - timedelta(minutes=1):
                raise ProofRateLimitError
            count, window = proof.sent_count + 1, proof.sent_window
        else:
            count, window = 1, now
        InvitationProof.objects.update_or_create(
            invitation=invitation,
            defaults={
                "identity": identity,
                "session_hash": session_hash,
                "code_hash": _hash_code(invitation.pk, identity.pk, session_hash, code),
                "expires_at": now + timedelta(minutes=10),
                "attempts": 0,
                "sent_at": now,
                "sent_count": count,
                "sent_window": window,
            },
        )
    send_invitation_proof(invitation.email, code, locale=locale)


def _add_months(value, months):
    index = value.year * 12 + value.month - 1 + months
    year, month = divmod(index, 12)
    return value.replace(
        year=year,
        month=month + 1,
        day=min(value.day, calendar.monthrange(year, month + 1)[1]),
    )


def accept_invitation(
    *, token=None, token_digest=None, identity, session_key, code=None
):
    if transaction.get_connection().in_atomic_block:
        raise RuntimeError("Acceptance requires an outermost transaction")
    session_hash = _hash_session(session_key)
    with transaction.atomic():
        _lock_identity(identity)
        if needs_acceptance(receipts_for(identity.user).first()):
            raise PermissionDenied
        # Fetch the grant after the lock. A concurrent acceptance can
        # change it while this transaction waits for the invitation row.
        invitation = (
            MembershipInvitation.objects.select_for_update(of=("self",))
            .select_related("plan")
            .filter(token_hash=token_digest or _hash_token(token))
            .first()
        )
        if not invitation:
            raise InvalidInvitationError
        if invitation.grant_id:
            if invitation.grant.identity_id == identity.pk:
                return invitation.grant, False
            raise InvalidInvitationError
        now = timezone.now()
        if not _valid(invitation, now):
            raise InvalidInvitationError
        matched = EmailAddress.objects.filter(
            user=identity.user, email__iexact=invitation.email, verified=True
        ).exists()
        if matched or _check_proof(invitation, identity, session_hash, code, now):
            result = _accept(invitation, identity, now)
        else:
            # Commit a failed attempt before reporting the error.
            result = None
    if result is None:
        raise ProofRequiredError
    return result, True


def _check_proof(invitation, identity, session_hash, code, now):
    proof = (
        InvitationProof.objects.select_for_update()
        .filter(invitation=invitation)
        .first()
    )
    if (
        not proof
        or proof.identity_id != identity.pk
        or proof.session_hash != session_hash
        or proof.expires_at <= now
        or proof.attempts >= 5
    ):
        raise ProofRequiredError
    expected = _hash_code(invitation.pk, identity.pk, session_hash, code or "")
    if constant_time_compare(proof.code_hash, expected):
        return True
    proof.attempts += 1
    proof.save(update_fields=["attempts"])
    return False


def _accept(invitation, identity, now):
    plan = SubscriptionPlan.objects.select_for_update().get(pk=invitation.plan_id)
    if not plan.is_active:
        raise InvalidInvitationError
    end = (
        _add_months(now, invitation.duration_months)
        if invitation.duration_months
        else None
    )
    grant = MembershipGrant.objects.create(
        identity=identity,
        plan=plan,
        starts_at=now,
        ends_at=end,
        granted_by=invitation.created_by,
    )
    invitation.grant = grant
    invitation.save(update_fields=["grant"])
    InvitationProof.objects.filter(invitation=invitation).delete()
    return grant
