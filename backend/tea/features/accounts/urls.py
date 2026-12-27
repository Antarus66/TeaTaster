from allauth.socialaccount.providers.facebook.views import oauth2_callback as facebook
from allauth.socialaccount.providers.github.views import oauth2_callback as github
from allauth.socialaccount.providers.google.views import oauth2_callback as google
from allauth.socialaccount.providers.oauth2.views import OAuth2CallbackView
from django.conf import settings
from django.urls import path

from . import views
from .adapters import local_github_adapter

CALLBACKS = {"facebook": facebook, "github": github, "google": google}
urlpatterns = [
    path("accounts/<str:provider>/login/", views.login, name="provider-login")
]
for provider in settings.PROVIDERS:
    adapter = local_github_adapter(provider)
    urlpatterns.append(
        path(
            f"accounts/{provider}/login/callback/",
            OAuth2CallbackView.adapter_view(adapter)
            if adapter
            else CALLBACKS[provider],
            name=f"{provider}_callback",
        )
    )
urlpatterns += [
    path("api/v1/session/", views.session),
    path("api/v1/logout/", views.sign_out),
]

versioned = [path("session/", views.SessionView.as_view(), name="v2-session")]
