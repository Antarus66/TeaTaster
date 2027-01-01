from uuid import UUID

from allauth.account.authentication import get_authentication_records
from allauth.socialaccount.models import SocialToken
from django.contrib.auth import SESSION_KEY
from django.contrib.sessions.backends.db import SessionStore
from django.contrib.sessions.models import Session
from django.db import transaction
from django.utils.crypto import salted_hmac
from django.utils.timezone import now

from config.feature_flags import sign_in_enabled
from config.social import PROVIDERS

from .models import Identity

_CHALLENGE = "tea_challenge"
_PROOF = "tea_proof"
_LIFETIME_SECONDS = 300


def provision_identity(*, user, **kwargs):
    """Provision a stable identifier on successful login."""
    Identity.objects.get_or_create(user=user)


@transaction.atomic
def set_premium_styles(identity_id: UUID, *, enabled: bool) -> None:
    identity = Identity.objects.select_for_update().get(pk=identity_id)
    if identity.premium_styles != enabled:
        identity.premium_styles = enabled
        identity.save(update_fields=["premium_styles"])


def obsolete_tokens():
    """Only these integrations have stopped using stored credentials."""
    return SocialToken.objects.filter(account__provider__in=PROVIDERS)


def _principal(request):
    user = request.user
    if not user.is_authenticated or not request.session.session_key:
        return None
    records = get_authentication_records(request, user)
    if not records:
        return None
    record = records[-1]
    if record["method"] == "password" and user.has_usable_password():
        key = {"provider": "password", "uid": str(user.pk)}
    elif (
        record["method"] == "socialaccount" and sign_in_enabled(record["provider"])
    ):
        key = {"provider": record["provider"], "uid": record["uid"]}
        if not user.socialaccount_set.filter(
            **key, user__identity__isnull=False
        ).exists():
            return None
    else:
        return None
    if not Session.objects.filter(
        session_key=request.session.session_key, expire_date__gt=now()
    ).exists():
        return None
    return {
        **key,
        "owner": str(user.pk),
        "session": salted_hmac("tea.proof", request.session.session_key).hexdigest(),
    }


def session_provider(request):
    principal = _principal(request)
    return principal and principal["provider"]


def deletion_confirmation(request):
    """Bind the final prompt to this verified session and purpose."""
    if not has_recent_proof(request, "delete"):
        return None
    return salted_hmac(
        "tea.account.delete", request.session[_PROOF]["marker"], algorithm="sha256"
    ).hexdigest()


def _issue(request, kind, principal, purpose):
    # A separate expiring row makes consumption atomic across workers.
    # Keep personal data and actual session keys out of this row.
    marker = SessionStore()
    marker["kind"] = kind
    marker.set_expiry(_LIFETIME_SECONDS)
    marker.create()
    request.session[kind] = {
        "principal": principal,
        "purpose": purpose,
        "issued": now().timestamp(),
        "marker": marker.session_key,
    }
    return marker.session_key


def _marker(record):
    if not 0 <= now().timestamp() - record["issued"] < _LIFETIME_SECONDS:
        return Session.objects.none()
    return Session.objects.filter(session_key=record["marker"], expire_date__gt=now())


def _discard(request, kind):
    record = request.session.pop(kind, None)
    if record:
        _marker(record).delete()


def expire_owner_sessions(owner):
    """Clear every device and its pending markers during erasure."""
    for session in Session.objects.iterator(chunk_size=100):
        data = session.get_decoded()
        if data.get(SESSION_KEY) == str(owner.pk):
            _remove_verification_markers(data)
            session.delete()


def _remove_verification_markers(session):
    """Remove proof and challenge rows linked to a closing session."""
    for kind in (_CHALLENGE, _PROOF):
        record = session.get(kind)
        if record:
            _marker(record).delete()


def start_verification(request, provider, purpose):
    principal = _principal(request)
    if not principal or principal["provider"] != provider:
        return None
    if purpose not in ("delete", "export"):
        return None
    _discard(request, _CHALLENGE)
    _discard(request, _PROOF)
    return _issue(request, _CHALLENGE, principal, purpose)


def issue_password_proof(request, purpose):
    principal = _principal(request)
    if not principal or principal["provider"] != "password":
        return False
    if purpose not in ("delete", "export"):
        return False
    _discard(request, _CHALLENGE)
    _discard(request, _PROOF)
    _issue(request, _PROOF, principal, purpose)
    return True


def matches_verification(request, account):
    """Reject a mismatched principal before allauth profile updates."""
    record = request.session.get(_CHALLENGE)
    if not record:
        return False
    principal = record["principal"]
    return (
        account.provider == principal["provider"]
        and account.uid == principal["uid"]
        and principal == _principal(request)
    )


def finish_verification(request, account, challenge):
    record = request.session.get(_CHALLENGE)
    if not record or record["marker"] != challenge:
        return False
    matches = matches_verification(request, account)
    request.session.pop(_CHALLENGE)
    if _marker(record).delete()[0] != 1:
        return False
    if not matches or account.user_id != request.user.pk:
        return False
    _issue(request, _PROOF, record["principal"], record["purpose"])
    return True


def _recent_marker(request, purpose):
    proof = request.session.get(_PROOF)
    if not proof or proof["purpose"] != purpose:
        return Session.objects.none()
    if proof["principal"] != _principal(request):
        return Session.objects.none()
    return _marker(proof)


def has_recent_proof(request, purpose):
    """Inform the account page without authorizing an action."""
    return _recent_marker(request, purpose).exists()


def consume_recent_proof(request, purpose):
    """Call in the owner transaction after explicit confirmation."""
    return _recent_marker(request, purpose).delete()[0] == 1
