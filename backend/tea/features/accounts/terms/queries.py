"""Read existing evidence without creating receipts or permissions."""

from ..snapshots import current_terms
from .models import TermsReceipt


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
    return "required" if document.requires_acceptance else "notice"


def needs_acceptance(user):
    return decision(receipts_for(user).first(), current_terms()[0]) == "required"


def terms_state(user):
    documents = current_terms()
    receipt = receipts_for(user).first() if user.is_authenticated else None
    status = (
        decision(receipt, documents[0]) if user.is_authenticated else "registration"
    )
    return {
        "state": status,
        "version": documents[0].version,
        "documents": documents,
        "receipt": receipt,
    }
