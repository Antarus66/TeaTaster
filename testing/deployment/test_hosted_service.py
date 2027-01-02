"""Offline checks for a single-service image replacement."""

from copy import deepcopy
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import hosted_service as service
from hosted_mail import fields
from config.deployment import API_KEYS


class Compatibility(unittest.TestCase):
    def test_compare_serving_commit_not_only_last_commit(self):
        root = Path(self.enterContext(TemporaryDirectory()))
        self.enterContext(patch.object(service, "ROOT", root))

        def git(*args):
            return subprocess.check_output(
                [
                    "git",
                    "-c",
                    "user.name=Test",
                    "-c",
                    "user.email=test@example.test",
                    "-c",
                    "commit.gpgsign=false",
                    *args,
                ],
                cwd=root,
                text=True,
            ).strip()

        def change(path):
            file = root / path
            file.parent.mkdir(parents=True, exist_ok=True)
            file.touch()
            git("add", path)
            git("commit", "-qm", "test")
            return git("rev-parse", "HEAD")

        git("init", "-q")
        old = change("backend/tea/views.py")
        current = change("frontend/app.js")
        self.assertTrue(service.compatible(old, current))
        with self.assertRaises(ValueError):
            service.compatible(old, current, activation=True)
        for path in (
            "backend/config/managed.py",
            "backend/tea/migrations/0033.py",
            "backend/tea/seed/en.json",
            "backend/tea/features/wheels/seeding/labels.py",
            "backend/requirements.txt",
            "frontend/package-lock.json",
        ):
            with self.subTest(path=path):
                change(path)
                updated = change("ui-" + current)
                with self.assertRaisesRegex(ValueError, "maintenance"):
                    service.compatible(current, updated)
                current = updated
        for revision in (old, "a" * 40, "HEAD"):
            with self.assertRaises(ValueError):
                service.compatible(current, revision)


class Replacement(unittest.TestCase):
    def setUp(self):
        self.api = Mock()
        self.fenced = Mock()
        self.locked = Mock()
        self.sleep = self.enterContext(patch.object(service.time, "sleep"))
        self.registry = []
        self.api.get_container_images.return_value = dict(containerImages=self.registry)

        def register(number):
            labels, images = {}, {}
            for role in ("api", "web", "gateway"):
                labels[role] = f":tea.{role}.{number}"
                images[role] = "sha256:" + service.digest(labels[role])
                self.registry.append(dict(image=labels[role], digest=images[role]))
            return dict(ci="123", registered=labels, images=images)

        old = register(8)["registered"]
        self.registration = register(9)
        host = "tea.example.eu-central-1.cs.amazonlightsail.com"
        self.live = dict(
            version=8,
            state="ACTIVE",
            containers=dict(
                api=dict(
                    image=old["api"],
                    command=["serve"],
                    environment=dict(
                        TEA_DATABASE="neon",
                        TEA_NEON_HOST="ep-source.eu-central-1.aws.neon.tech",
                        PUBLIC_ORIGIN="https://" + service.HOST,
                        DEBUG="0",
                        TEA_INPUT_SECRET="private-credential",
                    ),
                ),
                web=dict(image=old["web"], environment=dict(HOSTNAME="127.0.0.1")),
                gateway=dict(
                    image=old["gateway"],
                    ports={"8080": "HTTP"},
                    environment=dict(
                        PUBLIC_HOST=service.HOST,
                        LIGHTSAIL_ORIGIN=host,
                        TEA_DEPLOYMENT="1" * 64,
                        CSP_MODE="enforce",
                        TEA_EDGE_KEY="2" * 64,
                    ),
                ),
            ),
            publicEndpoint=dict(
                containerName="gateway",
                containerPort=8080,
                healthCheck=dict(path="/healthz"),
            ),
        )
        self.row = dict(
            containerServiceName="tea",
            power="small",
            scale=1,
            state="RUNNING",
            isDisabled=False,
            currentDeployment=self.live,
            url=f"https://{host}/",
        )
        self.api.get_container_services.return_value = dict(
            containerServices=[self.row]
        )
        self.previous = service.inspect_service(self.api, "tea")
        self.create = self.api.create_container_service_deployment
        self.create.side_effect = self.stage
        self.sleep.side_effect = self.activate

    def test_mail_activation_and_exact_rollback(self):
        api = self.live["containers"]["api"]["environment"]
        del api["TEA_INPUT_SECRET"]
        api["TEA_SECRET_SOURCE"] = "lightsail"
        api.update({"TEA_INPUT_" + key: service.digest(key) for key in API_KEYS})
        previous, settings, _ = service._read(self.api, "tea")
        activation = dict(username="smtp-user", target="0" * 64)
        values = fields(activation, service.digest("smtp"))
        settings["containers"]["api"]["environment"].update(values)
        with self.assertRaises(ValueError):
            service.check_mail(self.api, "tea", previous, activation, values)
        self.create.assert_not_called()
        activation["target"] = service.digest(settings)
        service.check_mail(self.api, "tea", previous, activation, values)
        target = dict(configuration=activation["target"])
        current = service.replace(
            self.api, "tea", previous, self.registration, "3" * 64,
            fenced=self.fenced, locked=self.locked,
            mail=(activation, values, target),
        )
        self.assertEqual(current["password_mode"], "account-mail")
        self.assertNotIn(values["TEA_INPUT_SMTP_PASSWORD"], str(current))
        self.create.side_effect = lambda serviceName, **spec: self.row.update(
            state="DEPLOYING", nextDeployment=dict(spec, version=10, state="ACTIVATING")
        )
        restored = service.replace(
            self.api, "tea", current, previous, previous["deployment"],
            fenced=self.fenced, locked=self.locked,
            mail=(activation, None, previous),
        )
        self.assertEqual(restored, dict(previous, version=10))

    def test_password_mode_comes_from_the_inspected_api(self):
        api = self.live["containers"]["api"]["environment"]
        self.assertNotIn("password_mode", self.previous)
        api["TEA_PASSWORD_AUTH"] = "1"
        self.assertEqual(service.inspect_service(self.api, "tea")["password_mode"], "login-only")
        api["TEA_PASSWORD_AUTH_MAIL"] = "1"
        self.assertEqual(service.inspect_service(self.api, "tea")["password_mode"], "account-mail")
        api["TEA_PASSWORD_AUTH"] = "0"
        with self.assertRaises(ValueError):
            service.inspect_service(self.api, "tea")

    def stage(self, serviceName, **spec):
        self.row.update(
            state="DEPLOYING", nextDeployment=dict(spec, version=9, state="ACTIVATING")
        )

    def activate(self, seconds):
        new = self.row.pop("nextDeployment")
        self.row.update(state="RUNNING", currentDeployment=dict(new, state="ACTIVE"))

    def replace(self):
        return service.replace(
            self.api, "tea", self.previous, self.registration, "3" * 64,
            fenced=self.fenced, locked=self.locked,
        )

    def test_only_two_full_checks_for_each_replacement_and_rollback(self):
        trace = []
        self.fenced.side_effect = lambda: trace.append("verify")
        self.locked.side_effect = lambda: trace.append("lock")

        def submit(serviceName, **spec):
            trace.append("submit")
            version = self.row["currentDeployment"]["version"] + 1
            self.row.update(
                state="DEPLOYING",
                nextDeployment=dict(spec, version=version, state="ACTIVATING"),
            )
            if polls == 0:
                self.activate(0)

        def wait(seconds):
            self.assertEqual(seconds, 10)
            trace.append("wait")
            if trace.count("wait") == polls:
                self.activate(seconds)

        self.create.side_effect = submit
        self.sleep.side_effect = wait
        current = self.previous
        for polls in (0, 1, 21):
            for target, key in (
                (self.registration, "3" * 64),
                (self.previous, self.previous["deployment"]),
            ):
                with self.subTest(polls=polls, deployment=key):
                    trace.clear()
                    current = service.replace(
                        self.api, "tea", current, target, key,
                        fenced=self.fenced, locked=self.locked,
                    )
                    self.assertEqual(current["images"], target["images"])
                    self.assertEqual(current["configuration"], self.previous["configuration"])
                    self.assertEqual(
                        trace,
                        ["verify", "submit"] + ["lock", "wait"] * polls + ["lock", "verify"],
                    )

    def test_submit_once_preserving_all_settings_and_return_only_identity(self):
        expected = deepcopy(self.live)
        expected.update(version=9)
        for key, name in self.registration["registered"].items():
            expected["containers"][key]["image"] = name
        expected["containers"]["gateway"]["environment"]["TEA_DEPLOYMENT"] = "3" * 64
        actual = self.replace()
        self.assertEqual(self.row["currentDeployment"], expected)
        self.assertEqual(
            actual,
            dict(
                self.previous,
                version=9,
                deployment="3" * 64,
                registered=self.registration["registered"],
                images=self.registration["images"],
            ),
        )
        self.assertEqual(
            set(actual),
            {
                "configuration",
                "version",
                "deployment",
                "registered",
                "images",
                "endpoint",
                "database",
            },
        )
        self.assertNotIn("private-credential", str(actual))
        self.assertNotIn("2" * 64, str(actual))
        self.create.assert_called_once()
        self.assertEqual(self.fenced.call_count, 2)
        self.assertEqual(self.locked.call_count, 2)

    def test_preflight_drift_blocks_submission(self):
        for obj, key, value in (
            (self.live["containers"]["gateway"]["environment"], "CSP_MODE", "report-only"),
            (self.row, "scale", 2),
            (self.row, "state", "DEPLOYING"),
            (self.live, "version", 10),
            (self.live["publicEndpoint"]["healthCheck"], "path", "/changed"),
            (
                self.live["containers"]["api"]["environment"],
                "TEA_INPUT_SECRET",
                "changed",
            ),
            (self.registry[0], "digest", "sha256:" + "1" * 64),
            (self.registry[-1], "digest", "sha256:" + "1" * 64),
            (self.registration["registered"], "api", ":tea.web.9"),
        ):
            with (
                self.subTest(key=key),
                patch.dict(obj, {key: value}),
                self.assertRaises(ValueError),
            ):
                self.replace()
        self.registry.append(self.registry[-1])
        with self.assertRaises(ValueError):
            self.replace()
        self.create.assert_not_called()

    def test_gate_lost_before_submission_or_after_activation(self):
        self.fenced.side_effect = [ValueError(), None, ValueError()]
        with self.assertRaises(ValueError):
            self.replace()
        self.create.assert_not_called()
        with self.assertRaisesRegex(ValueError, "Reconcile"):
            self.replace()
        self.create.assert_called_once()
        self.sleep.assert_called_once_with(10)

    def test_lost_authority_or_interruption_stops_wait(self):
        for error in (ValueError, KeyboardInterrupt):
            with self.subTest(error=error):
                self.locked.side_effect = error
                with self.assertRaises(error):
                    self.replace()
                self.create.assert_called_once()
                self.sleep.assert_not_called()
                self.fenced.assert_called_once()
                self.create.reset_mock()
                self.fenced.reset_mock()
                self.row.pop("nextDeployment")
                self.row["state"] = "RUNNING"

    def test_lost_response_is_not_retried_or_logged(self):
        self.create.side_effect = RuntimeError("private-credential")
        with self.assertRaisesRegex(ValueError, "Reconcile") as error:
            self.replace()
        self.assertNotIn("private-credential", str(error.exception))
        self.create.assert_called_once()

    def test_failed_or_unrelated_pending_deployment_stops_polling(self):
        for drift in (dict(state="FAILED"), dict(version=10), dict(containers={})):

            def stage(**request):
                self.stage(**request)
                self.row["nextDeployment"].update(drift)

            self.row.pop("nextDeployment", None)
            self.row.update(state="RUNNING")
            self.create.side_effect = stage
            with (
                self.subTest(drift=drift),
                self.assertRaisesRegex(ValueError, "Reconcile"),
            ):
                self.replace()
        self.sleep.assert_not_called()

    def test_timeout_does_not_authorize_another_write(self):
        with patch.object(service.time, "monotonic", side_effect=[0, 601]):
            with self.assertRaisesRegex(ValueError, "Timed out"):
                self.replace()
        self.create.assert_called_once()

    def test_serving_drift_after_activation_is_not_success(self):
        def drift(seconds):
            self.activate(seconds)
            self.registry[-1]["digest"] = "sha256:" + "e" * 64

        self.sleep.side_effect = drift
        with self.assertRaisesRegex(ValueError, "Reconcile"):
            self.replace()
        self.create.assert_called_once()
        self.fenced.assert_called_once()
