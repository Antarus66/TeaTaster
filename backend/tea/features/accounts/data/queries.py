"""Only explicitly portable fields, with stable references and order."""

from allauth.account.models import EmailAddress
from django.utils.timezone import now

from tea.features.accounts.terms.queries import receipts_for
from tea.features.collection.models import Tea
from tea.features.memberships.models import MembershipGrant
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting


def details(owner, provider):
    email = (
        EmailAddress.objects.filter(user=owner, verified=True)
        .order_by("-primary", "pk")
        .values_list("email", flat=True)
        .first()
    )
    return {
        "id": owner.identity.pk,
        "name": owner.get_full_name()
        or (None if provider == "password" else owner.username or None),
        "email": email,
        "method": provider,
        "receipt": receipts_for(owner).first(),
        "protected": owner.is_staff or owner.is_superuser,
    }


def snapshot(owner, provider):
    return {
        "schema_version": 1,
        "created_at": now(),
        "account": details(owner, provider),
        "terms": receipts_for(owner),
        "teas": Tea.objects.filter(owner=owner).order_by("pk").select_related("type"),
        "tastings": Tasting.objects.filter(owner=owner).order_by("pk"),
        "observations": ObservationGroup.objects.filter(tasting__owner=owner).order_by(
            "tasting_id", "key"
        ),
        "picks": Pick.objects.filter(group__tasting__owner=owner).order_by(
            "group_id", "node_id"
        ),
        "memberships": MembershipGrant.objects.filter(identity=owner.identity)
        .select_related("plan")
        .order_by("created_at", "pk"),
        "grants": ShareLink.objects.filter(tasting__owner=owner).order_by("tasting_id"),
        "purged": PurgedReceipt.objects.filter(owner=owner).order_by("tasting_id"),
    }
