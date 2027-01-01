"""Exercise the inactive installer with synthetic AWS and independent review data."""

from base64 import b64encode
from copy import deepcopy
from datetime import datetime, timezone
from functools import cache, partial
from hashlib import sha256
from pathlib import Path
import ssl
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch
import unittest

import test_controller
import test_source_pins
from fixtures import inputs
from test_private_jobs import ACCOUNT, NOW, REGION, REVISION
from provider import numbered, review_gate, source_pins


@cache
def worker_certificate():
    with TemporaryDirectory() as temp:
        inputs(Path(temp))
        return ssl.PEM_cert_to_DER_cert((Path(temp) / "TLS_CERT").read_text())


class Installation(unittest.TestCase):
    def setUp(self):
        reader = test_source_pins.SourcePins()
        self.addCleanup(reader.doCleanups)
        reader.setUp()
        self.source = reader
        self.reader = Mock()
        self.reader.refresh.side_effect = lambda: reader.refresh() | dict(
            workflows=self.settings["workflows"],
            revision=REVISION,
            ci_sha256="e" * 64,
        )
        self.lam = Mock(
            spec=[
                "meta",
                "get_function_configuration",
                "list_versions_by_function",
                "get_waiter",
                "update_function_configuration",
                "publish_version",
            ]
        )
        self.lam.meta.region_name = REGION
        self.lam.meta.endpoint_url = f"https://lambda.{REGION}.amazonaws.com"
        self.lam.meta.config.retries = {"total_max_attempts": 1}
        self.lam.meta.config.ignore_configured_endpoint_urls = True
        self.lam.get_function_configuration.side_effect = self.get
        self.lam.list_versions_by_function.side_effect = self.versions
        self.lam.update_function_configuration.side_effect = self.update
        self.lam.publish_version.side_effect = self.publish
        self.state = {}
        self.settings = dict(
            account=ACCOUNT,
            bucket="evidence",
            **reader.scope,
            packages={"job": "a" * 64, "controller": "b" * 64},
            workflows={
                k + ".yml": "c" * 64
                for k in (
                    "prepare",
                    "deploy",
                    "protected-release",
                    "frontend-architecture",
                )
            },
            versions={},
            runtime={},
            profiles={},
        )
        self.prefix = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:"
        for side in numbered.CONTROLLER_JOBS:
            self.stage(side, side + "-execution", "controller")
            self.settings["profiles"][side] = dict(
                controller=self.prefix + side + ":1", jobs={}, version=1
            )
        der = worker_certificate()
        self.settings["profiles"]["tea-prepare"].update(
            certificate_der=b64encode(der).decode(),
            certificate_sha256=sha256(der).hexdigest(),
        )
        for side, op, name, role, _ in numbered.targets():
            self.stage(name, role, "job")
            self.settings["profiles"][side]["jobs"][op] = self.prefix + name + ":1"
        self.job = "tea-job-a-smoke"
        self.lose = None

    def stage(self, name, role, package):
        controller = package == "controller"
        checksum = bytes.fromhex(self.settings["packages"][package])
        row = dict(
            FunctionName=name,
            FunctionArn=self.prefix + name,
            Version="$LATEST",
            Role=f"arn:aws:iam::{ACCOUNT}:role/{role}",
            State="Active",
            CodeSha256=b64encode(checksum).decode(),
            RevisionId="original",
            Runtime="python3.12",
            PackageType="Zip",
            Handler="deployment.release_runtime.handler"
            if controller
            else "job.handler",
            Timeout=900 if controller else 18,
            MemorySize=2048 if controller else 256,
            Architectures=["x86_64"],
            EphemeralStorage={"Size": 512},
            Layers=[
                {"Arn": f"arn:aws:lambda:{REGION}:{ACCOUNT}:layer:tea-release-sdk:1"}
            ],
        )
        self.state[name] = {"$LATEST": row}
        self.settings["versions"][name] = 1
        self.settings["runtime"][name] = numbered.runtime(row)

    def versions(self, FunctionName):
        return {"Versions": [{"Version": v} for v in self.state[FunctionName]]}

    def get(self, FunctionName, Qualifier="$LATEST"):
        return deepcopy(self.state[FunctionName][Qualifier])

    def update(self, FunctionName, RevisionId, Environment):
        row = self.state[FunctionName]["$LATEST"]
        self.assertEqual(row["RevisionId"], RevisionId)
        row.update(RevisionId="updated", Environment=Environment)
        if self.lose == "update":
            raise TimeoutError

    def publish(self, FunctionName, RevisionId, CodeSha256):
        row = self.get(FunctionName)
        self.assertEqual(
            (row["RevisionId"], row["CodeSha256"]), (RevisionId, CodeSha256)
        )
        versions = self.state[FunctionName]
        self.assertNotIn("1", versions)
        row.update(Version="1", FunctionArn=row["FunctionArn"] + ":1")
        versions["1"] = row
        if self.lose == "publish":
            raise TimeoutError
        return row

    def install(self, apply=True, reader=None):
        return numbered.install(
            self.lam, self.settings, reader or self.reader.refresh, apply=apply
        )

    def test_install_from_the_actual_ci_and_source_reader_interfaces(self):
        def stamp(seconds):
            return datetime.fromtimestamp(seconds, timezone.utc).isoformat()

        github = Mock()
        github.pins = self.settings["workflows"]
        github.main.return_value = {"sha": REVISION, "protected": True}
        github.trusted_workflows.return_value = True
        github.latest_push.return_value = dict(
            id=11,
            repository=test_controller.REPO,
            head_repository=test_controller.REPO,
            run_attempt=1,
            head_branch="main",
            head_sha=REVISION,
            event="push",
            path=test_controller.builds.CI,
            conclusion="success",
            status="completed",
        )
        github.jobs.return_value = [
            dict(
                name=job,
                run_id=11,
                head_sha=REVISION,
                run_attempt=1,
                completed_at=stamp(NOW - 60),
                status="completed",
                conclusion="success",
            )
            for job in test_controller.builds.JOBS
        ]
        github.artifacts.return_value = [
            dict(
                name=f"{name}-{REVISION}-1",
                id=i,
                created_at=stamp(NOW - 70),
                expires_at=stamp(NOW + 7200),
                expired=False,
                digest="sha256:" + str(i) * 64,
            )
            for i, name in enumerate(("tea", "contract"), 1)
        ]
        read_sources = partial(
            source_pins.refresh,
            self.source.ssm,
            ACCOUNT,
            service=self.settings["service"],
            configuration=self.settings["configuration"],
        )
        reader = partial(review_gate.refresh, github, REVISION, NOW + 300, read_sources)
        with patch.object(review_gate, "datetime", wraps=datetime) as clock:
            clock.now.return_value = datetime.fromtimestamp(NOW, timezone.utc)
            self.install(reader=reader)
            self.assertEqual(
                self.get("tea-prepare", "1")["Environment"]["Variables"][
                    "TEA_CI_SHA256"
                ],
                reader()["ci_sha256"],
            )
            github.jobs.return_value[0]["completed_at"] = stamp(NOW - 15)
            with self.assertRaises(ValueError):
                self.install(reader=reader)
            self.assertEqual(self.lam.publish_version.call_count, 31)

    def test_preview_then_bind_jobs_before_controllers_and_recheck(self):
        self.assertEqual(len(self.install(False)["pending"]), 31)
        self.lam.update_function_configuration.assert_not_called()
        result = self.install()
        self.assertEqual(
            result, {s: self.prefix + s + ":1" for s in numbered.CONTROLLER_JOBS}
        )
        names = [
            c.kwargs["FunctionName"] for c in self.lam.publish_version.call_args_list
        ]
        self.assertEqual(len(names), 31)
        self.assertEqual(set(names[-2:]), set(numbered.CONTROLLER_JOBS))
        env = self.get(self.job, "1")["Environment"]["Variables"]
        self.assertEqual(env["TEA_CONTROLLER_VERSION_ARN"], result["tea-admission"])
        self.assertEqual(env["TEA_REVISION"], REVISION)
        self.assertEqual(self.install(), result)
        self.assertEqual(self.lam.publish_version.call_count, 31)

    def test_previous_uncertain_writes_are_read_back(self):
        for stage in ("update", "publish"):
            self.lose = stage
            with self.assertRaises(TimeoutError):
                self.install()
        self.lose = None
        self.install()
        self.assertEqual(self.lam.publish_version.call_count, 31)
        self.assertEqual(self.lam.update_function_configuration.call_count, 31)

    def test_last_function_preflight_failure_prevents_all_writes(self):
        row = self.state["tea-admission"]["$LATEST"]
        for key, value in (
            ("Role", "wrong"),
            ("Layers", []),
            ("Timeout", 8),
            ("CodeSha256", "wrong"),
            ("Version", "1"),
            ("LastUpdateStatus", "Failed"),
            ("State", "Pending"),
        ):
            with self.subTest(key=key):
                self.state["tea-admission"]["$LATEST"] = row | {key: value}
                with self.assertRaises(ValueError):
                    self.install()
        self.lam.update_function_configuration.assert_not_called()

    def test_version_alias_skipped_version_and_cross_side_are_denied(self):
        for bad in ("alias", "$LATEST", 0, True, 2):
            self.settings["versions"][self.job] = bad
            with self.assertRaises(ValueError):
                self.install()
        self.settings["versions"][self.job] = 1
        self.settings["profiles"]["tea-prepare"]["jobs"]["backup"] = (
            self.prefix + self.job + ":1"
        )
        with self.assertRaises(ValueError):
            self.install()
        self.lam.update_function_configuration.assert_not_called()

    def test_no_result_on_expired_or_changed_review_or_numbered_mismatch(self):
        snapshot = self.reader.refresh()
        stale = snapshot | {"through": test_source_pins.NOW}
        changed = snapshot | {"review_version": 3}
        for results in ([stale], [snapshot, changed]):
            with self.assertRaises(ValueError):
                self.install(reader=Mock(side_effect=results))
        self.lam.update_function_configuration.assert_not_called()
        with self.assertRaises(ValueError):
            self.install(reader=Mock(side_effect=[snapshot, snapshot, changed]))
        self.state[self.job]["1"]["Environment"]["Variables"]["TEA_JOB_OPERATION"] = (
            "backup"
        )
        with self.assertRaises(ValueError):
            self.install()

    def test_worker_trust_bound_only_to_numbered_preparation(self):
        self.install()
        for name in self.state:
            variables = self.get(name, "1")["Environment"]["Variables"]
            self.assertNotIn("SSL_CERT_DIR", variables)
            self.assertEqual(
                "TEA_WORKER_CERTIFICATE" in variables, name == "tea-prepare"
            )

    def test_reject_substituted_or_concatenated_cert_before_install(self):
        profile = self.settings["profiles"]["tea-prepare"]
        profile["certificate_sha256"] = "0" * 64
        with self.assertRaises(ValueError):
            self.install()
        combined = worker_certificate() * 2
        profile.update(
            certificate_der=b64encode(combined).decode(),
            certificate_sha256=sha256(combined).hexdigest(),
        )
        with self.assertRaises(ValueError):
            self.install()
        self.lam.update_function_configuration.assert_not_called()

    def test_deny_source_substitution_and_injected_settings(self):
        for change in (
            {"AWS_ENDPOINT_URL": "other"},
            {"TEA_REVISION": "b" * 40},
            {"TEA_JOB_SOURCE_ARN": "other"},
            {"TEA_JOB_OPERATION": "credentials"},
        ):
            pins = self.reader.refresh()
            pins["targets"]["tea-admission"]["smoke"].update(change)
            with self.assertRaises(ValueError):
                self.install(reader=lambda: pins)
        self.lam.update_function_configuration.assert_not_called()

    def test_deny_update_if_setup_changed_during_audit(self):
        with self.assertRaises(ValueError):
            self.install(reader=Mock(side_effect=self.change_later()))
        self.assertNotIn("1", self.state[self.job])
        self.assertNotIn("1", self.state["tea-prepare"])

    def change_later(self):
        yield self.reader.refresh()
        self.state[self.job]["$LATEST"]["RevisionId"] = "changed"
        yield self.reader.refresh()
