from django.contrib.auth.models import User
from django.core.exceptions import PermissionDenied
from django.db import transaction

from .adapters import complete_registration, register, verify_member_session
from .models import TermsNoticeDismissal, TermsReceipt
from .queries import decision, receipts_for
from .snapshots import current_terms, notice


class SupersededTermsError(Exception):
    """The submitted document no longer permits this action."""


def _locked_member(request):
    try:
        user = User.objects.select_for_update().get(pk=request.user.pk, is_active=True)
    except User.DoesNotExist as error:
        raise PermissionDenied from error
    verify_member_session(request, user)
    return user


@transaction.atomic
def dismiss_notice(request, version):
    user = _locked_member(request)
    document = current_terms()[0]
    if (
        version != document.version
        or decision(receipts_for(user).first(), document) != "notice"
    ):
        raise SupersededTermsError
    TermsNoticeDismissal.objects.get_or_create(user=user, version=version)


@transaction.atomic
def accept_terms(request, reviewed):
    document = notice("terms", reviewed["locale"])
    if document.version != reviewed["version"] or document.digest != reviewed["digest"]:
        raise SupersededTermsError
    continuation = None
    if request.user.is_authenticated:
        user = _locked_member(request)
    else:
        continuation = register(request)
        user = continuation.user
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
