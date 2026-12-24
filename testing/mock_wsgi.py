"""Only mounted by the isolated browser suite. Never ship this entry point."""

from unittest.mock import patch
from config.wsgi import application
from tea.tests.fixtures import PROVIDERS, profile
from allauth.socialaccount.adapter import get_adapter
from django.conf import settings

settings.SOCIALACCOUNT_PROVIDERS = PROVIDERS
patch(
    "allauth.socialaccount.providers.oauth2.client.OAuth2Client.get_access_token",
    return_value={"access_token": "fake"},
).start()
for name in PROVIDERS:
    adapter = get_adapter().get_provider(None, name).get_oauth2_adapter(None)
    patch.object(type(adapter), "complete_login", profile).start()
