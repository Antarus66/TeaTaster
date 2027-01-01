"""Resume a provider exchange only in the verified guest session."""

from allauth.account.adapter import get_adapter as get_account_adapter
from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.internal.flows.signup import complete_social_signup
from allauth.socialaccount.models import SocialAccount, SocialLogin
from django.contrib.auth import SESSION_KEY
from django.contrib.sessions.models import Session
from django.core.exceptions import PermissionDenied
from django.middleware.csrf import rotate_token
from django.utils.crypto import salted_hmac
from django.utils.timezone import now

from config.feature_flags import sign_in_enabled

_PENDING = "tea_registration"
_SECONDS = 900


def _binding(session):
    return salted_hmac("tea.registration", session.session_key).hexdigest()


def start_registration(request, sociallogin):
    if not sign_in_enabled(sociallogin.account.provider):
        raise PermissionDenied
    session = request.session
    session.cycle_key()
    session.set_expiry(_SECONDS)
    rotate_token(request)
    sociallogin.token = None
    destination = sociallogin.state.get("next", "/")
    sociallogin.state = {"process": "login", "next": destination}
    session[_PENDING] = {
        "binding": _binding(session),
        "issued": now().timestamp(),
        "verified": sociallogin.serialize(),
    }
    return destination


def _available_provider(verified):
    # Check before deserialization tries to resolve a disabled app.
    if not isinstance(verified, dict):
        return False
    provider = verified.get("provider")
    account = verified.get("account")
    return (
        isinstance(provider, dict)
        and isinstance(account, dict)
        and isinstance(key := provider.get("id"), str)
        and key == account.get("provider")
        and sign_in_enabled(key)
    )


def pending_registration(request):
    attempt = request.session.get(_PENDING)
    if attempt is None:
        return False
    if (
        not request.user.is_authenticated
        and request.session.session_key
        and isinstance(attempt, dict)
        and attempt.get("binding") == _binding(request.session)
        and isinstance(attempt.get("issued"), (int, float))
        and 0 <= now().timestamp() - attempt["issued"] < _SECONDS
        and _available_provider(attempt.get("verified"))
    ):
        return True
    request.session.pop(_PENDING)
    request.session.set_expiry(None)
    return False


def _locked_session(request):
    stored = (
        Session.objects.select_for_update()
        .filter(session_key=request.session.session_key)
        .first()
    )
    # Expiry or cancellation can occur while waiting for the lock.
    if not stored or stored.expire_date <= now():
        raise PermissionDenied
    return stored.get_decoded()


def verify_member_session(request, user):
    if _locked_session(request).get(SESSION_KEY) != str(user.pk):
        raise PermissionDenied


def register(request):
    stored = _locked_session(request)
    if not pending_registration(request):
        raise PermissionDenied
    attempt = request.session[_PENDING]
    if stored.get(_PENDING) != attempt:
        raise PermissionDenied
    sociallogin = SocialLogin.deserialize(attempt["verified"])
    account = sociallogin.account
    if SocialAccount.objects.filter(
        provider=account.provider, uid=account.uid
    ).exists():
        raise PermissionDenied
    # A provider's suggested username is not a local identity. Allauth
    # assumes populated usernames have already been checked for clashes.
    user = sociallogin.user
    if user.username:
        user.username = get_account_adapter().generate_unique_username([user.username])
    get_adapter().save_user(request, sociallogin)
    return sociallogin


def complete_registration(request, sociallogin):
    request.session.pop(_PENDING)
    request.session.set_expiry(None)
    complete_social_signup(request, sociallogin)
