"""Only mounted by the isolated browser suite. Never ship this entry point."""

# ruff: noqa: I001
import os
from unittest.mock import patch

from config.wsgi import application as django_application
from allauth.socialaccount.adapter import get_adapter
from django.conf import settings
from django.test import override_settings
from tea.tests.fixtures import PROVIDERS, profile

# The disposable gateway sends only to its console mail fixture.
os.environ.setdefault("PUBLIC_ORIGIN", "https://www.teawheel.com")
settings.SOCIALACCOUNT_PROVIDERS = PROVIDERS
patch(
    "allauth.socialaccount.providers.oauth2.client.OAuth2Client.get_access_token",
    return_value={"access_token": "fake"},
).start()
for name in PROVIDERS:
    adapter = get_adapter().get_provider(None, name).get_oauth2_adapter(None)
    patch.object(type(adapter), "complete_login", profile).start()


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
