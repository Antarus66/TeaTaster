from django.contrib.auth.models import User
from django.db import transaction

from ..snapshots import notice
from .adapters import complete_registration, register
from .models import TermsReceipt
from .queries import decision, receipts_for


class SupersededTermsError(Exception):
    """The submitted document no longer permits this action."""


@transaction.atomic
def accept_terms(request, reviewed):
    continuation = None
    if request.user.is_authenticated:
        user = User.objects.select_for_update().get(pk=request.user.pk)
    else:
        continuation = register(request)
        user = continuation.user
    document = notice("terms", reviewed["locale"])
    if document.version != reviewed["version"] or document.digest != reviewed["digest"]:
        raise SupersededTermsError
    state = decision(receipts_for(user).first(), document)
    if state == "notice":
        raise SupersededTermsError
    if state == "required":
        TermsReceipt.objects.create(
            user=user,
            kind=document.kind,
            version=document.version,
            locale=document.locale,
            digest=document.digest,
        )
    if continuation:
        complete_registration(request, continuation)
    return user
