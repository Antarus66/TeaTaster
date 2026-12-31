"""Read existing evidence without creating receipts or permissions."""

from allauth.account.authentication import get_authentication_records

from .models import TermsNoticeDismissal, TermsReceipt
from .snapshots import current_terms, renewal_required


def receipts_for(user):
    return (
        TermsReceipt.objects.filter(user=user)
        .order_by("-accepted_at", "-pk")
        .values("kind", "locale", "version", "digest", "accepted_at")
    )


def decision(receipt, document):
    if not receipt:
        return "required"
    if receipt["version"] == document.version:
        return "current"
    return "required" if renewal_required(receipt["version"], document) else "notice"


def needs_acceptance(receipt):
    return decision(receipt, current_terms()[0]) == "required"


def first_password_review(request):
    if not request.user.is_authenticated:
        return False
    records = get_authentication_records(request, request.user)
    return bool(
        records
        and records[-1]["method"] == "password"
        and not receipts_for(request.user).exists()
    )


def terms_state(user, first_password=False):
    documents = current_terms()
    receipt = receipts_for(user).first() if user.is_authenticated else None
    status = (
        decision(receipt, documents[0])
        if user.is_authenticated and not first_password
        else "registration"
    )
    if (
        status == "notice"
        and TermsNoticeDismissal.objects.filter(
            user=user, version=documents[0].version
        ).exists()
    ):
        status = "dismissed"
    return {
        "state": status,
        "version": documents[0].version,
        "documents": documents,
        "receipt": receipt,
    }
