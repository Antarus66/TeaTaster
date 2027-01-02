import hashlib
import json

from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied, ValidationError
from django.db import IntegrityError, connection, transaction
from django.utils import timezone

from ..models import MembershipGrant, SubscriptionPlan


class OperationConflictError(Exception):
    pass


class StaleGrantError(Exception):
    pass


def lock_plan_catalog():
    """Serialize plan catalog mutations for atomic matrix revisions."""
    with connection.cursor() as cursor:
        cursor.execute("SELECT pg_advisory_xact_lock(%s)", [607235937103418])


def _authorize(actor):
    user = actor.user
    if not (user.is_active and user.is_staff and user.is_superuser):
        raise PermissionDenied


def _digest(identity_id, plan_id, starts_at, ends_at, reason, replaces=None):
    value = [
        str(identity_id),
        plan_id,
        starts_at.isoformat(),
        ends_at.isoformat() if ends_at else None,
        reason,
        str(replaces) if replaces else None,
    ]
    return hashlib.sha256(json.dumps(value, separators=(",", ":")).encode()).hexdigest()


@transaction.atomic
def grant_membership(
    *, identity, plan, starts_at, ends_at, actor, operation_id, reason="", replaces=None
):
    _authorize(actor)
    if ends_at is not None and ends_at <= starts_at:
        raise ValidationError("End must follow start.")
    User.objects.select_for_update().get(pk=identity.user_id)
    type(identity).objects.select_for_update().get(pk=identity.pk)
    plan = SubscriptionPlan.objects.select_for_update().get(pk=plan.pk)
    digest = _digest(identity.pk, plan.pk, starts_at, ends_at, reason, replaces)
    existing = MembershipGrant.objects.filter(operation_id=operation_id).first()
    if existing:
        if existing.request_hash != digest:
            raise OperationConflictError
        return existing, False
    if not plan.is_active:
        raise ValidationError("Plan unavailable.")
    try:
        with transaction.atomic():
            grant = MembershipGrant.objects.create(
                identity=identity,
                plan=plan,
                starts_at=starts_at,
                ends_at=ends_at,
                granted_by=actor,
                operation_id=operation_id,
                request_hash=digest,
                reason=reason,
            )
    except IntegrityError:
        existing = MembershipGrant.objects.filter(operation_id=operation_id).first()
        if existing is None:
            raise
        if existing.request_hash != digest:
            raise OperationConflictError from None
        return existing, False
    return grant, True


@transaction.atomic
def revoke_membership(*, grant, actor, expected_version):
    _authorize(actor)
    User.objects.select_for_update().get(pk=grant.identity.user_id)
    type(grant.identity).objects.select_for_update().get(pk=grant.identity_id)
    grant = MembershipGrant.objects.select_for_update().get(pk=grant.pk)
    if grant.revoked_at:
        return grant
    if grant.version != expected_version:
        raise StaleGrantError
    grant.revoked_at = timezone.now()
    grant.revoked_by = actor
    grant.version += 1
    grant.save(update_fields=["revoked_at", "revoked_by", "version"])
    return grant


@transaction.atomic
def replace_membership(
    *, grant, actor, expected_version, plan, starts_at, ends_at, operation_id, reason=""
):
    _authorize(actor)
    User.objects.select_for_update().get(pk=grant.identity.user_id)
    type(grant.identity).objects.select_for_update().get(pk=grant.identity_id)
    grant = MembershipGrant.objects.select_for_update().get(pk=grant.pk)
    digest = _digest(grant.identity_id, plan.pk, starts_at, ends_at, reason, grant.pk)
    existing = MembershipGrant.objects.filter(operation_id=operation_id).first()
    if existing:
        if existing.request_hash != digest:
            raise OperationConflictError
        return grant, existing
    if grant.revoked_at or grant.version != expected_version:
        raise StaleGrantError
    revoked = revoke_membership(
        grant=grant, actor=actor, expected_version=expected_version
    )
    replacement, _ = grant_membership(
        identity=grant.identity,
        plan=plan,
        starts_at=starts_at,
        ends_at=ends_at,
        actor=actor,
        operation_id=operation_id,
        reason=reason,
        replaces=grant.pk,
    )
    return revoked, replacement


@transaction.atomic
def set_premium_styles(identity_id, *, enabled):
    """Preserve the legacy operator command using membership grants."""
    identity = (
        User.objects.select_related("identity").get(identity__pk=identity_id).identity
    )
    User.objects.select_for_update().get(pk=identity.user_id)
    identity = type(identity).objects.select_for_update().get(pk=identity_id)
    grants = (
        MembershipGrant.objects.select_for_update()
        .filter(
            identity=identity,
            revoked_at__isnull=True,
            plan__benefits__contains=["premium_wheels"],
        )
        .order_by("pk")
    )
    now = timezone.now()
    if enabled:
        if not grants.filter(starts_at__lte=now, ends_at__isnull=True).exists():
            plan = SubscriptionPlan.objects.select_for_update().get(key="lover")
            if not plan.is_active or "premium_wheels" not in plan.benefits:
                raise ValidationError("Lover plan cannot grant premium wheels.")
            MembershipGrant.objects.create(identity=identity, plan=plan, starts_at=now)
    else:
        for grant in grants:
            grant.revoked_at = now
            grant.version += 1
            grant.save(update_fields=["revoked_at", "version"])
