from allauth.core.exceptions import ImmediateHttpResponse
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.socialaccount.providers.github.views import GitHubOAuth2Adapter
from allauth.utils import get_request_param
from django.conf import settings
from django.shortcuts import redirect

from config.social import SIGN_IN_RETRY

from .services import finish_verification, matches_verification
from .terms.adapters import start_registration

_VERIFICATION_PREFIX = "verify_"


class LocalGitHubAdapter(GitHubOAuth2Adapter):
    """Use the same redirect URI at authorization and token exchange."""

    def get_callback_url(self, request, app):
        if settings.LOCAL_GITHUB_CALLBACK and request.get_host() == "localhost:8080":
            return "http://localhost:3000/api/auth/callback/github"
        return super().get_callback_url(request, app)


def local_github_adapter(provider):
    if provider == "github" and settings.LOCAL_GITHUB_CALLBACK:
        return LocalGitHubAdapter
    return None


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def generate_state_param(self, state):
        # Allauth validates state before populate_user but attaches the
        # state data afterwards. This prefix can only reject an update.
        value = super().generate_state_param(state)
        if "challenge" in (state.get("data") or {}):
            return _VERIFICATION_PREFIX + value
        return value

    def populate_user(self, request, sociallogin, data):
        # Allauth copies extra_data into existing rows during lookup.
        # Filter it here, before lookup runs for either login path.
        account = sociallogin.account
        state = get_request_param(request, "state", "")
        verifying = state.startswith(_VERIFICATION_PREFIX)
        # A guest callback can arrive after another tab signed in.
        # Only a matching verification may continue in a member session.
        if not verifying and request.user.is_authenticated:
            raise ImmediateHttpResponse(redirect(SIGN_IN_RETRY))
        if verifying and not matches_verification(request, account):
            raise ImmediateHttpResponse(redirect(SIGN_IN_RETRY))
        key = {"github": "avatar_url", "google": "picture"}.get(account.provider)
        avatar = account.extra_data.get(key)
        account.extra_data = (
            {key: avatar}
            if key and isinstance(avatar, str) and avatar.startswith("https://")
            else {}
        )
        sociallogin.email_addresses = []
        fields = ("first_name", "last_name", "name", "username")
        return super().populate_user(
            request, sociallogin, {k: data[k] for k in fields if k in data}
        )

    def pre_social_login(self, request, sociallogin):
        data = sociallogin.state.get("data") or {}
        if "challenge" in data:
            verified = finish_verification(
                request, sociallogin.account, data["challenge"]
            )
            raise ImmediateHttpResponse(
                redirect("/account" if verified else SIGN_IN_RETRY)
            )
        if not sociallogin.is_existing:
            if request.user.is_authenticated:
                raise ImmediateHttpResponse(redirect(SIGN_IN_RETRY))
            destination = start_registration(request, sociallogin)
            raise ImmediateHttpResponse(redirect(destination))

    def on_authentication_error(self, request, provider, **kwargs):
        raise ImmediateHttpResponse(redirect(SIGN_IN_RETRY))
