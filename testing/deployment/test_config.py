import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fixtures import ROOT, inputs
sys.path.insert(0, str(ROOT / "deployment"))
from launch import Deployment, load, validate_services
from config.deployment import BUDGETS, MOUNTS, credentials, production_host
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
