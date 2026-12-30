from io import StringIO
from pathlib import Path
from threading import Event
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import SimpleTestCase, override_settings
from ld_openfeature import Config, LaunchDarklyProvider
from ldclient.integrations.test_data import TestData
from openfeature import api
from openfeature.event import ProviderEvent

from config import feature_flags
from config.flag_keys import AUTH_FACEBOOK, AUTH_GITHUB, AUTH_GOOGLE
from config.flag_keys import TEA_TASTER_PROBE as FLAG

DATAFILE = Path(__file__).with_name("flags.json")
SUBJECT = "opaque-test-id"


@override_settings(FEATURE_FLAG_SDK_KEY="", FEATURE_FLAGS_FILE="")
class FeatureFlagTests(SimpleTestCase):
    def setUp(self):
        self.addCleanup(api.shutdown)
        self.addCleanup(feature_flags._worker_client.cache_clear)

    def probe(self, key, **options):
        return call_command("check_feature_flag", key, stdout=StringIO(), **options)

    @override_settings(PROVIDERS=("github", "facebook"))
    @patch("config.feature_flags.create_provider")
    def test_release_decisions_are_independent_of_the_sdk(self, factory):
        for key in (AUTH_GITHUB, AUTH_GOOGLE, AUTH_FACEBOOK):
            with self.subTest(key=key):
                enabled = key != AUTH_GOOGLE
                self.assertEqual(self.probe(key), "enabled" if enabled else "disabled")
                with self.settings(FEATURE_FLAG_SDK_KEY="sample-environment"):
                    self.assertIs(
                        feature_flags.is_enabled(key, subject_id=SUBJECT), enabled
                    )
                    self.assertIs(feature_flags.is_enabled(key, subject_id=""), False)
        factory.assert_not_called()

    @patch("config.feature_flags.create_provider")
    def test_unconfigured_never_polls(self, factory):
        self.assertFalse(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
        with self.assertRaisesRegex(CommandError, "Configure"):
            self.probe(FLAG)
        factory.assert_not_called()

    @override_settings(
        FEATURE_FLAG_SDK_KEY="sample-environment", FEATURE_FLAGS_FILE=str(DATAFILE)
    )
    @patch(
        "socket.socket.connect", side_effect=AssertionError("Unexpected network access")
    )
    def test_real_offline_decisions_without_events(self, connect):
        self.assertTrue(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
        self.assertEqual(self.probe(FLAG), "enabled")
        self.assertEqual(self.probe("disabled_probe", datafile=DATAFILE), "disabled")
        for key in ["missing", "invalid_probe"]:
            self.assertFalse(feature_flags.is_enabled(key, subject_id=SUBJECT))
            with self.assertRaises(CommandError):
                self.probe(key)
        with self.assertRaises(CommandError):
            self.probe(FLAG, datafile=DATAFILE.with_name("absent.json"))
        connect.assert_not_called()

    @override_settings(FEATURE_FLAG_SDK_KEY="sample-environment")
    @patch("config.flag_provider.LaunchDarklyProvider")
    def test_probe_uses_environment_key_without_events(self, factory):
        provider = factory.return_value
        result = provider.resolve_boolean_details.return_value
        result.error_code = None
        result.value = True
        self.assertEqual(self.probe(FLAG, subject_id=SUBJECT), "enabled")
        config = factory.call_args.args[0]
        self.assertEqual(config.sdk_key, "sample-environment")
        self.assertFalse(config.send_events)
        self.assertTrue(config.diagnostic_opt_out)
        self.assertTrue(config.all_attributes_private)
        self.assertEqual(factory.call_args.kwargs["start_wait"], 5)
        provider.shutdown.assert_called_once()
        provider.initialize.side_effect = RuntimeError(SUBJECT)
        with self.assertRaises(CommandError):
            self.probe(FLAG)
        self.assertEqual(provider.shutdown.call_count, 2)

    @override_settings(FEATURE_FLAG_SDK_KEY="sample-environment")
    @patch("config.flag_provider.LaunchDarklyProvider")
    def test_worker_starts_off_reuses_client_and_refreshes_rules(self, factory):
        data = TestData.data_source()
        data.update(
            data.flag(FLAG).variation_for_all(False).variation_for_user(SUBJECT, True)
        )
        config = Config("local", update_processor_class=data, send_events=False)
        provider = LaunchDarklyProvider(config, start_wait=None)
        factory.return_value = provider
        ready = Event()
        resume = Event()
        initialize = provider.initialize

        def delayed(context):
            resume.wait(3)
            initialize(context)

        with patch.object(provider, "initialize", delayed):
            self.assertFalse(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
            client = feature_flags._worker_client("sample-environment", "")
            client.add_handler(ProviderEvent.PROVIDER_READY, lambda _: ready.set())
            resume.set()
            self.assertTrue(ready.wait(3))
        self.assertTrue(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
        self.assertFalse(feature_flags.is_enabled(FLAG, subject_id="guest"))
        data.update(data.flag(FLAG).variation_for_all(False))
        self.assertFalse(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
        factory.assert_called_once()
        self.assertIsNone(factory.call_args.kwargs["start_wait"])
        with patch.object(provider, "shutdown", wraps=provider.shutdown) as shutdown:
            api.shutdown()
            shutdown.assert_called_once()

    @override_settings(FEATURE_FLAG_SDK_KEY="sample-environment")
    @patch("config.feature_flags.create_provider", side_effect=RuntimeError(SUBJECT))
    def test_sdk_errors_stay_off_and_private(self, _factory):
        with self.assertLogs("config.feature_flags", "WARNING") as logs:
            self.assertFalse(feature_flags.is_enabled(FLAG, subject_id=SUBJECT))
        self.assertNotIn(SUBJECT, str(logs.output))
        self.assertNotIn("sample-environment", str(logs.output))
