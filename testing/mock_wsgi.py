"""Only mounted by the isolated browser suite. Never ship this entry point."""

from unittest.mock import patch
import re
from config.wsgi import application as django_application
from tea.tests.fixtures import PROVIDERS, profile
from allauth.socialaccount.adapter import get_adapter
from django.conf import settings
from django.test import override_settings

settings.SOCIALACCOUNT_PROVIDERS = PROVIDERS


def isolated_profile(adapter, request, app, token, **kwargs):
    """Use a per-case identity only for the disposable OAuth callback."""
    code = request.GET.get("code", "")
    if code == "fixture":
        return profile(adapter, request, app, token, **kwargs)
    match = re.fullmatch(r"fixture-([0-9a-f]{32})", code)
    if not match:
        raise ValueError("Invalid isolated fixture identity")
    namespace = match.group(1)
    provider = adapter.get_provider()
    if provider.id not in PROVIDERS:
        raise ValueError("Invalid isolated fixture provider")
    return provider.sociallogin_from_response(
        request,
        {
            "id": namespace,
            "sub": namespace,
            "login": "pat-" + namespace,
            "name": "Pat Green",
            "first_name": "Pat",
            "last_name": "Green",
            "email": provider.id + "-" + namespace + "@example.invalid",
        },
    )


patch(
    "allauth.socialaccount.providers.oauth2.client.OAuth2Client.get_access_token",
    return_value={"access_token": "fake"},
).start()
for name in PROVIDERS:
    adapter = get_adapter().get_provider(None, name).get_oauth2_adapter(None)
    patch.object(type(adapter), "complete_login", isolated_profile).start()


def application(environ, start_response):
    # These settings are available only in the disposable test image.
    mode = environ.get("HTTP_X_TEA_PASSWORD_FIXTURE")
    if mode == "disabled":
        with override_settings(PASSWORD_AUTH=False, PASSWORD_AUTH_MAIL=False):
            return django_application(environ, start_response)
    if mode in ("enabled", "mail-off"):
        with override_settings(
            PASSWORD_AUTH=True, PASSWORD_AUTH_MAIL=mode == "enabled"
        ):
            return django_application(environ, start_response)
    return django_application(environ, start_response)
