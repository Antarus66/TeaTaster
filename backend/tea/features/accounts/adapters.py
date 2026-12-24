from allauth.core.exceptions import ImmediateHttpResponse
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.socialaccount.providers.github.views import GitHubOAuth2Adapter
from django.conf import settings
from django.shortcuts import redirect


class LocalGitHubAdapter(GitHubOAuth2Adapter):
    """Use the same redirect URI at authorization and token exchange."""

    def get_callback_url(self, request, app):
        if settings.LOCAL_GITHUB_CALLBACK and request.get_host() == "localhost:8080":
            return "http://localhost:3000/api/auth/callback/github"
        return super().get_callback_url(request, app)


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def on_authentication_error(self, request, provider, **kwargs):
        raise ImmediateHttpResponse(redirect("/?signin=retry"))
