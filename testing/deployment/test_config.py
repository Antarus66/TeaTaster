import json
import runpy
import secrets
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from fixtures import ROOT, inputs
sys.path.insert(0, str(ROOT / "deployment"))
from launch import Deployment, load, validate_services
from config.deployment import (
    API_KEYS, BUDGETS, MOUNTS, SDK_KEY_FILE, InvalidSetting, credentials, production_host,
)
from config.managed import managed_mail_environment, serving_inputs
from config.probe import ready
from config.social import PRODUCTION_PROVIDERS, PROVIDERS


class Configuration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        cls.folder = Path(temp.name).resolve()
        cls.config = inputs(cls.folder)

    def test_preflight(self):
        def run(action):
            return subprocess.run([
                sys.executable, "-B", "deployment/launch.py", str(self.folder),
                "tea-release-preflight", action,
            ], capture_output=True, text=True, cwd=ROOT)

        self.assertEqual(run("check").returncode, 0)
        key = self.folder / "RUNTIME_PASSWORD"
        original = key.read_text()
        try:
            key.write_text("invalid-fixture-not-a-secret")
            result = run("up")
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stderr.strip(), "Invalid deployment setting: RUNTIME_PASSWORD")
            with patch("launch.subprocess.run") as runner:
                with self.assertRaisesRegex(ValueError, "RUNTIME_PASSWORD"):
                    Deployment(self.folder, "tea-release-preflight")
                runner.assert_not_called()
        finally:
            key.write_text(original)

    @patch.dict("os.environ", {"PUBLIC_ORIGIN": "https://tea.example.test"}, clear=True)
    @patch("config.probe.http.client.HTTPConnection")
    def test_domain_probe(self, connection):
        response = connection.return_value.getresponse.return_value
        for status, body, expected in [(200, b'{"ready":true}', True),
                                       (302, b'{"ready":true}', False),
                                       (503, b'{"ready":false}', False),
                                       (200, b'{"ready":false}', False),
                                       (200, b'{"ready":1}', False),
                                       (200, b'not-json', False)]:
            response.status = status
            response.read.return_value = body
            self.assertIs(ready(), expected)
            connection.assert_called_with("127.0.0.1", 8000, timeout=3)
            connection.return_value.request.assert_called_with(
                "GET", "/api/v1/ready/", headers={"Host": "tea.example.test"})

    def test_secret_files(self):
        for name, value in [
            ("BOOTSTRAP_PASSWORD", None),
            ("GITHUB_SECRET", "   "),
            ("GITHUB_ID", ""),
            ("DJANGO_SECRET_KEY", "a" * 64),
            ("DJANGO_SECRET_KEY", "django-insecure-" + "abcd1234" * 9),
            ("MIGRATE_PASSWORD", "tea-local"),
            ("RUNTIME_PASSWORD", (self.folder / "MIGRATE_PASSWORD").read_text()),
        ]:
            with self.subTest(name=name):
                path = self.folder / name
                original = path.read_text()
                try:
                    if value is None:
                        path.unlink()
                    else:
                        path.write_text(value)
                    with self.assertRaisesRegex(ValueError, name):
                        load(self.folder)
                    if name in MOUNTS["api"] and name != "RUNTIME_PASSWORD":
                        with self.assertRaises(ValueError):
                            credentials(MOUNTS["api"], self.folder)
                finally:
                    path.write_text(original)

    def test_production_provider_mounts_follow_reviewed_flags(self):
        enabled = {
            provider.upper() + suffix
            for provider in PRODUCTION_PROVIDERS
            for suffix in ("_ID", "_SECRET")
        }
        disabled = {
            provider.upper() + suffix
            for provider in set(PROVIDERS) - set(PRODUCTION_PROVIDERS)
            for suffix in ("_ID", "_SECRET")
        }
        self.assertEqual(enabled, {"GITHUB_ID", "GITHUB_SECRET"})
        for key in disabled:
            self.assertFalse((self.folder / key).exists())
        deployment = Deployment(self.folder, "tea-release-preflight")
        output = deployment.run("config", "--format", "json", capture_output=True)
        model = json.loads(output.stdout)
        services = model["services"]
        keys = {item["source"] for item in services["api"]["secrets"]}
        self.assertEqual(keys, enabled | {"RUNTIME_PASSWORD", "DJANGO_SECRET_KEY"})
        self.assertTrue(disabled.isdisjoint(model["secrets"]))
        for key in (
            "GOOGLE_ID", "TEA_INPUT_GOOGLE_SECRET", "TEA_AUTH_GOOGLE",
            "FACEBOOK_ID", "TEA_INPUT_FACEBOOK_SECRET", "TEA_AUTH_FACEBOOK",
        ):
            contaminated = services["web"] | {"environment": {key: "1"}}
            with self.subTest(key=key), self.assertRaises(ValueError):
                validate_services(model | {"services": services | {"web": contaminated}},
                                  self.folder)

    def test_origin_and_limits(self):
        values = ["", "http://tea.test", "https://*", "https://localhost",
                  "https://a.local", "https://127.0.0.1", "https://x@test.org",
                  "https://tea.test:8123", "https://tea.test/", "https://tea.test?x",
                  "https://tea.test#x", "https://unregistered.test"]
        path = self.folder / "config.json"
        try:
            legacy = self.config.copy()
            legacy.pop("CSP_MODE", None)
            path.write_text(json.dumps(legacy))
            self.assertNotIn("CSP_MODE", load(self.folder))
            path.write_text(json.dumps(legacy | {"CSP_MODE": "enforce"}))
            self.assertEqual(load(self.folder)["CSP_MODE"], "enforce")
            mutations = [{"PUBLIC_ORIGIN": v} for v in values]
            mutations += [{k: "1"} for k in ("DEBUG", "LOCAL_GITHUB_CALLBACK")]
            mutations += [{"ALLOWED_HOSTS": "*"}, {"STAFF_HOST": "a/b"},
                          {"BIND_IP": "invalid"}, {"HTTPS_PORT": 18080}]
            mutations += [{k: 0} for k in BUDGETS]
            mutations += [{"CSP_MODE": value} for value in ("", "off", "ENFORCE", "invalid")]
            for change in mutations:
                with self.subTest(change=change):
                    path.write_text(json.dumps(self.config | change))
                    with self.assertRaises(ValueError):
                        load(self.folder)
            for flag in ("DEBUG", "LOCAL_GITHUB_CALLBACK", "TEA_LOCAL_UNVERIFIED_EMAIL"):
                with self.assertRaisesRegex(ValueError, flag):
                    production_host(self.config | {flag: "1"})
        finally:
            path.write_text(json.dumps(self.config))

    def test_optional_flag_key_is_a_secret_for_the_api_only(self):
        key = "LAUNCHDARKLY_SDK_KEY"
        path = self.folder / key
        self.addCleanup(path.unlink, missing_ok=True)
        path.write_text("invalid")
        with self.assertRaisesRegex(ValueError, key):
            load(self.folder)
        value = "example-test-sdk-key-123"
        path.write_text(value)
        deployment = Deployment(self.folder, "tea-release-preflight")
        model = json.loads(deployment.run("config", "--format", "json", capture_output=True).stdout)
        self.assertNotIn(value, str(model))
        for name, service in model["services"].items():
            mounts = {mount["source"] for mount in service.get("secrets", [])}
            self.assertEqual(key in mounts, name == "api")
            self.assertNotIn(key, service.get("environment", {}))
        model["services"]["web"]["environment"] = {key: value}
        with self.assertRaisesRegex(ValueError, "web secret environment"):
            validate_services(model, self.folder)

    def test_compose_modes(self):
        deployment = Deployment(self.folder, "tea-release-preflight")
        model = json.loads(deployment.run("config", "--format", "json", capture_output=True).stdout)
        services = model["services"]
        self.assertEqual(set(services), set(MOUNTS))
        self.assertEqual(services["db"]["environment"]["POSTGRES_USER"], "tea_bootstrap")
        self.assertEqual(services["api"]["environment"]["TEA_JOB"], "api")
        self.assertEqual(services["migrate"]["environment"]["TEA_JOB"], "migrate")
        self.assertEqual(services["gateway"]["depends_on"]["api"]["condition"], "service_healthy")
        self.assertTrue(all(p["host_ip"] == "127.0.0.1" for p in services["gateway"]["ports"]))
        self.assertEqual(services["gateway"]["environment"]["CSP_MODE"], "report-only")
        self.assertNotIn("mock_wsgi", str(services))
        self.assertNotIn("--reload", str(services))
        for change in ({"command": ["gunicorn", "mock_wsgi"]}, {"network_mode": "host"},
                       {"environment": {"DEBUG": "1"}}, {"ports": [{"target": 8000}]},
                       {"secrets": []}, {"volumes": [{"type": "bind"}]}):
            invalid = services | {"api": services["api"] | change}
            with self.assertRaises(ValueError):
                validate_services(model | {"services": invalid}, self.folder)
        for mode in ("base", "default", "github", "test"):
            cmd = ["docker", "compose", "--env-file", "/dev/null", "-p", "teacheck"]
            if mode != "default":
                cmd.extend(["-f", "compose.yaml"])
            if mode in ("github", "test"):
                cmd.extend(["-f", f"compose.{mode}.yaml"])
            local = json.loads(subprocess.check_output(
                cmd + ["config", "--format", "json"], env=deployment.env, cwd=ROOT
            ))["services"]
            self.assertEqual(bool(local["web"].get("volumes")), mode != "base")
            self.assertEqual("--reload" in str(local["api"]), mode != "base")
            self.assertEqual("mock_wsgi" in str(local["api"]), mode == "test")
            self.assertEqual("LOCAL_GITHUB_CALLBACK" in str(local["api"]), mode == "github")
            for service in ("web", "api"):
                self.assertEqual(local[service]["build"]["context"], services[service]["build"]["context"])


class MailConfiguration(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.secret = secrets.token_urlsafe(48)
        self.api = {key: secrets.token_urlsafe(48) for key in API_KEYS}
        self.managed = {
            "TEA_DATABASE": "neon",
            "TEA_SECRET_SOURCE": "lightsail",
            **{"TEA_INPUT_" + key: value for key, value in self.api.items()},
        }
        self.mail = managed_mail_environment({
            "mode": "account-mail", "username": "SyntheticSmtpUser",
        })

    def test_managed_states_and_optional_secrets(self):
        for profile in (None, {"mode": "disabled"}, {"mode": "login-only"}):
            with self.subTest(profile=profile):
                values = self.managed | managed_mail_environment(profile)
                self.assertEqual(serving_inputs(values, self.folder), self.api)
                with self.assertRaises(InvalidSetting):
                    serving_inputs(
                        values | {"TEA_INPUT_SMTP_PASSWORD": self.secret},
                        self.folder,
                    )
        values = self.managed | self.mail | {"TEA_INPUT_SMTP_PASSWORD": self.secret}
        self.assertEqual(
            serving_inputs(values, self.folder), self.api | {"SMTP_PASSWORD": self.secret},
        )
        sdk = secrets.token_urlsafe(48)
        self.assertEqual(
            serving_inputs(values | {"TEA_INPUT_" + SDK_KEY_FILE: sdk}, self.folder),
            self.api | {"SMTP_PASSWORD": self.secret, SDK_KEY_FILE: sdk},
        )
        with self.assertRaisesRegex(InvalidSetting, "^TEA_SECRET_SOURCE$"):
            serving_inputs(self.managed | self.mail, self.folder)

    def test_invalid_managed_mail_settings_name_only(self):
        values = self.managed | self.mail | {"TEA_INPUT_SMTP_PASSWORD": self.secret}
        for changes, reported in (
            ({"TEA_PASSWORD_AUTH": "0"}, "TEA_PASSWORD_AUTH_MAIL"),
            ({"TEA_PASSWORD_AUTH_MAIL": "yes"}, "TEA_PASSWORD_AUTH_MAIL"),
            ({"TEA_SMTP_HOST": "smtp.example.net"}, "TEA_SMTP_HOST"),
            ({"TEA_SMTP_PORT": "465"}, "TEA_SMTP_PORT"),
            ({"TEA_SMTP_USER": " "}, "TEA_SMTP_USER"),
            ({"TEA_SMTP_FROM": "other@notify.teawheel.com"}, "TEA_SMTP_FROM"),
            ({"TEA_SMTP_PASSWORD": self.secret}, "TEA_SMTP"),
            ({"TEA_INPUT_SMTP_PASSWORD": ""}, "SMTP_PASSWORD"),
            ({"TEA_INPUT_SMTP_PASSWORD": None}, "SMTP_PASSWORD"),
            ({"MIGRATE_PASSWORD": self.secret}, "TEA_SECRET_SOURCE"),
        ):
            with self.subTest(setting=reported), self.assertRaisesRegex(
                InvalidSetting, "^" + reported + "$"
            ):
                serving_inputs(values | changes, self.folder)
        for profile in (
            {"mode": "login-only", "username": "extra"},
            {"mode": "account-mail"},
            {"mode": "unexpected"},
        ):
            with self.subTest(profile=profile), self.assertRaises(InvalidSetting):
                managed_mail_environment(profile)

    def test_file_channel_remains_available(self):
        for key, value in self.api.items():
            (self.folder / key).write_text(value)
        smtp = self.folder / "SMTP_PASSWORD"
        with self.assertRaisesRegex(InvalidSetting, "^SMTP_PASSWORD$"):
            serving_inputs(self.mail, self.folder)
        smtp.write_text(self.secret)
        values = self.mail.copy()
        del values["TEA_SMTP_PORT"]
        self.assertEqual(
            serving_inputs(values, self.folder), self.api | {"SMTP_PASSWORD": self.secret},
        )
        with self.assertRaises(InvalidSetting):
            serving_inputs(values | {"TEA_INPUT_SMTP_PASSWORD": self.secret}, self.folder)
        with self.assertRaises(InvalidSetting):
            serving_inputs(self.managed | self.mail, self.folder)
        with self.assertRaisesRegex(InvalidSetting, "^SMTP_PASSWORD$"):
            serving_inputs({}, self.folder)

    def test_production_uses_validated_smtp_with_starttls(self):
        env = self.managed | self.mail | {
            "TEA_INPUT_SMTP_PASSWORD": self.secret,
            "TEA_JOB": "api",
            "DJANGO_SETTINGS_MODULE": "config.production",
            "PUBLIC_ORIGIN": "https://www.teawheel.com",
            "TEA_NEON_HOST": "ep-live.eu-central-1.aws.neon.tech",
            "TEA_REMOVAL_BUCKET": "synthetic",
        }
        with (
            patch.dict("os.environ", env, clear=True),
            patch.dict(sys.modules, {"config.journal_identity": Mock()}),
        ):
            settings = runpy.run_module("config.production")
        self.assertEqual(settings["EMAIL_HOST_PASSWORD"], self.secret)
        self.assertEqual(settings["EMAIL_HOST"], "email-smtp.eu-central-1.amazonaws.com")
        self.assertEqual(settings["EMAIL_PORT"], 587)
        self.assertEqual(settings["EMAIL_HOST_USER"], "SyntheticSmtpUser")
        self.assertEqual(settings["DEFAULT_FROM_EMAIL"], "accounts@notify.teawheel.com")
        self.assertEqual(settings["EMAIL_BACKEND"], "django.core.mail.backends.smtp.EmailBackend")
        self.assertTrue(settings["EMAIL_USE_TLS"])
        self.assertEqual(settings["EMAIL_TIMEOUT"], 10)
        self.assertEqual(settings["ACCOUNT_EMAIL_VERIFICATION"], "mandatory")
