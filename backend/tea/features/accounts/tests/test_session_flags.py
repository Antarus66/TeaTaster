from pathlib import Path
from unittest.mock import call, patch

from django.conf import settings
from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from openfeature import api

from config import feature_flags
from config.flag_keys import (
    AUTH_FACEBOOK,
    AUTH_GITHUB,
    AUTH_GOOGLE,
    PREMIUM_WHEELS,
    TASTING_STYLES,
    TEA_TASTER_PROBE,
)
from tea.features.accounts.models import Identity

SESSION = "/api/v2/session/"
VENDOR = "application/vnd.tea-taster+json"


@override_settings(FEATURE_FLAG_SDK_KEY="", FEATURE_FLAGS_FILE="")
class SessionFlagTests(TestCase):
    def setUp(self):
        self.addCleanup(api.shutdown)
        self.addCleanup(feature_flags._worker_client.cache_clear)

    def check_decisions(self, enabled):
        for media in ("application/json", VENDOR):
            response = self.client.get(SESSION, HTTP_ACCEPT=media)
            self.assertEqual(response.status_code, 200)
            self.assertIn("no-store", response["Cache-Control"])
            self.assertIn("private", response["Cache-Control"])
            body = response.json()
            data = body["data"] if media == VENDOR else body
            self.assertEqual(set(data), {"user", "csrf", "feature_flags"})
            self.assertEqual(
                data["feature_flags"],
                {
                    TEA_TASTER_PROBE: enabled,
                    TASTING_STYLES: enabled,
                    PREMIUM_WHEELS: enabled,
                    AUTH_GITHUB: True,
                    AUTH_GOOGLE: True,
                    AUTH_FACEBOOK: True,
                },
            )
            for decision in data["feature_flags"].values():
                self.assertIs(type(decision), bool)

    @override_settings(
        FEATURE_FLAGS_FILE=Path(settings.BASE_DIR, "tea/tests/flags.json")
    )
    @patch("urllib3.connectionpool.HTTPConnectionPool.urlopen")
    def test_local_sdk_only_returns_published_decisions(self, send):
        self.check_decisions(True)
        self.assertFalse(Identity.objects.exists())
        self.assertEqual(set(self.client.cookies), {"csrftoken"})
        self.client.force_login(User.objects.create_user("member"))
        self.check_decisions(True)
        send.assert_not_called()

    @patch("tea.features.accounts.views.is_enabled", return_value=False)
    def test_subject_and_flag_keys_come_from_the_server(self, evaluate):
        self.client.get(SESSION, {"subject_id": "other", "flag": "private"})
        self.assertEqual(
            evaluate.call_args_list,
            [
                call(TEA_TASTER_PROBE, subject_id="guest"),
                call(TASTING_STYLES, subject_id="guest"),
                call(PREMIUM_WHEELS, subject_id="guest"),
                call(AUTH_GITHUB, subject_id="guest"),
                call(AUTH_GOOGLE, subject_id="guest"),
                call(AUTH_FACEBOOK, subject_id="guest"),
            ],
        )
        evaluate.reset_mock()
        user = User.objects.create_user("taster")
        self.client.force_login(user)
        identity = Identity.objects.get(user=user)
        self.client.get(SESSION, {"subject_id": "guest"})
        self.assertEqual(
            evaluate.call_args_list,
            [
                call(TEA_TASTER_PROBE, subject_id=str(identity.pk)),
                call(TASTING_STYLES, subject_id=str(identity.pk)),
                call(PREMIUM_WHEELS, subject_id=str(identity.pk)),
                call(AUTH_GITHUB, subject_id=str(identity.pk)),
                call(AUTH_GOOGLE, subject_id=str(identity.pk)),
                call(AUTH_FACEBOOK, subject_id=str(identity.pk)),
            ],
        )

    def test_unavailable_configuration_keeps_session_usable(self):
        self.check_decisions(False)
        with self.settings(FEATURE_FLAGS_FILE="missing-file.json"):
            with self.assertLogs("config.feature_flags", "WARNING"):
                self.check_decisions(False)
