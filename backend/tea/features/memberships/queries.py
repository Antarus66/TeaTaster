from dataclasses import dataclass
from datetime import datetime

from django.db.models import Q
from django.utils import timezone

from .models import MembershipGrant, SubscriptionPlan


@dataclass(frozen=True)
class Membership:
    plan: SubscriptionPlan
    ends_at: datetime | None
    fallback: SubscriptionPlan | None = None

    def has_benefit(self, benefit):
        return benefit in self.plan.benefits


def _effective(identity, at):
    grants = list(
        MembershipGrant.objects.filter(identity=identity, revoked_at__isnull=True)
        .filter(Q(ends_at__isnull=True) | Q(ends_at__gt=at))
        .select_related("plan")
        .order_by("starts_at", "pk")
    )
    active = [grant for grant in grants if grant.starts_at <= at]
    if not active:
        return Membership(SubscriptionPlan.objects.get(key="free"), None)
    plan = max(active, key=lambda grant: grant.plan.priority).plan
    intervals = [grant for grant in grants if grant.plan_id == plan.pk]
    end = max(
        (grant.ends_at for grant in active if grant.plan_id == plan.pk),
        key=lambda value: (value is None, value),
    )
    if end is not None:
        for grant in intervals:
            if grant.starts_at > end:
                break
            if grant.ends_at is None:
                end = None
                break
            end = max(end, grant.ends_at)
    return Membership(plan, end)


def get_membership(identity, *, at=None):
    moment = at or timezone.now()
    current = _effective(identity, moment)
    if current.ends_at is None:
        return current
    fallback = _effective(identity, current.ends_at).plan
    return Membership(current.plan, current.ends_at, fallback)


def has_benefit(identity, benefit, *, at=None):
    if benefit not in {"premium_wheels"}:
        return False
    return get_membership(identity, at=at).has_benefit(benefit)
