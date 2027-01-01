from functools import wraps

from allauth.socialaccount.providers.facebook.views import oauth2_callback as facebook
from allauth.socialaccount.providers.github.views import oauth2_callback as github
from allauth.socialaccount.providers.google.views import oauth2_callback as google
from allauth.socialaccount.providers.oauth2.views import OAuth2CallbackView
from django.conf import settings
from django.http import Http404
from django.urls import include, path

from config.feature_flags import sign_in_enabled

from . import views
from .adapters import local_github_adapter

CALLBACKS = {"facebook": facebook, "github": github, "google": google}


def provider_callback(provider):
    adapter = local_github_adapter(provider)
    callback = (
        OAuth2CallbackView.adapter_view(adapter) if adapter else CALLBACKS[provider]
    )

    @wraps(callback)
    def dispatch(request, *args, **kwargs):
        if not sign_in_enabled(provider):
            raise Http404
        return callback(request, *args, **kwargs)

    return dispatch


urlpatterns = [
    path("accounts/<str:provider>/login/", views.login, name="provider-login")
]
for provider in settings.PROVIDERS:
    urlpatterns.append(
        path(
            f"accounts/{provider}/login/callback/",
            provider_callback(provider),
            name=f"{provider}_callback",
        )
    )

versioned = [
    path("session/", views.SessionView.as_view(), name="v2-session"),
    path("account/auth/", include("tea.features.accounts.password.urls")),
]
