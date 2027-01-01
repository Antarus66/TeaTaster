"""Join the protected push, independent pin reader and controller request."""

from datetime import datetime, timedelta, timezone
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

import test_controller
from fixtures import ROOT
from provider import review_gate
from provider.package import INSTALLER, REVIEW_GATE, build
import release_runtime
from release import digest


class PostCI(unittest.TestCase):
    def setUp(self):
        suite = test_controller.Controller()
        self.addCleanup(suite.doCleanups)
        suite.setUp()
        self.suite = suite
        self.github = suite.github
        self.github.pins = dict.fromkeys(review_gate.WORKFLOWS, "a" * 64)
        self.revision = test_controller.REV
        self.through = int(datetime.now(timezone.utc).timestamp()) + 600
        for job in suite.jobs:
            job.update(
                status="completed", run_attempt=1, completed_at=suite.clock.isoformat()
            )
        self.read = Mock(
            return_value=dict(through=self.through, review_version=4, targets={})
        )

    def refresh(self):
        return review_gate.refresh(self.github, self.revision, self.through, self.read)

    def test_exact_push_and_completion_and_both_protected_environments(self):
        result = self.refresh()
        self.assertEqual(result["ci_sha256"], digest(self.suite.ci))
        self.assertEqual(result["revision"], self.revision)
        self.read.assert_called_once_with(
            revision=self.revision,
            through=self.through,
            after=review_gate.ceil(self.suite.clock.timestamp()),
        )
        self.assertEqual(
            [c.args for c in self.github.trusted_workflows.call_args_list],
            [(self.revision, side) for side in ("tea-prepare", "tea-admission")] * 2,
        )

    def test_moved_tip_or_attempt_during_refresh_is_rejected(self):
        self.read.side_effect = lambda **kwargs: self.read.return_value
        self.github.main.side_effect = [
            {"sha": sha, "protected": True}
            for sha in (self.revision, self.revision, "e" * 40)
        ]
        with self.assertRaises(ValueError):
            self.refresh()
        self.github.main.side_effect = None
        self.suite.jobs[-1]["run_attempt"] = 2
        with self.assertRaises(ValueError):
            self.refresh()
        self.read.assert_called_once()

    def test_build_change_before_return_invalidates_all_pins(self):
        def replace(**kwargs):
            self.suite.artifacts[0]["id"] = 998
            return self.read.return_value

        self.read.side_effect = replace
        with self.assertRaises(ValueError):
            self.refresh()

    def test_expiring_artifact_or_late_check_stops_before_source_access(self):
        first = self.suite.artifacts[0]
        expiry = first["expires_at"]
        first["expires_at"] = datetime.fromtimestamp(
            self.through, timezone.utc
        ).isoformat()
        with self.assertRaises(ValueError):
            self.refresh()
        first["expires_at"] = expiry
        self.suite.jobs[0]["completed_at"] = (
            datetime.now(timezone.utc) + timedelta(seconds=30)
        ).isoformat()
        with self.assertRaises(ValueError):
            self.refresh()
        self.read.assert_not_called()

    def test_both_entrypoints_require_the_same_live_binding(self):
        review = self.refresh()
        for side in ("tea-prepare", "tea-admission"):
            prep = side == "tea-prepare"
            arn = f"arn:aws:lambda:eu-central-1:123456789012:function:{side}:1"
            context = SimpleNamespace(
                invoked_function_arn=arn, get_remaining_time_in_millis=lambda: 900000
            )
            settings = dict(
                TEA_ENVIRONMENT=side,
                TEA_REVISION=self.revision,
                TEA_CONTROLLER_VERSION_ARN=arn,
                TEA_BINDING_EXPIRES=str(review["through"]),
                TEA_CI_SHA256=review["ci_sha256"],
                TEA_WORKFLOW_PINS="{}",
                TEA_SERVICE="tea",
                TEA_RELEASE_BUCKET="test-bucket",
            )
            event = dict(
                owner="7629380",
                run="7",
                action="prepare" if prep else "publish",
                candidate="" if prep else "c" * 64,
                revision=self.revision,
                ci=self.suite.ci if prep else {},
            )
            bindings = Mock()
            bindings.storage = self.suite.client.s3
            bindings.coordination_client = self.suite.client.s3
            for payload, overrides in [
                (event | {"revision": "f" * 40}, {}),
                (event | {"ci": self.suite.ci | {"artifact": 303}}, {}),
                (event, {"TEA_BINDING_EXPIRES": "1"}),
            ]:
                with self.assertRaises(ValueError):
                    release_runtime.invoke(
                        payload, context, bindings, settings | overrides
                    )
            bindings.github_token.assert_not_called()
            with patch("release_runtime.launch", return_value={}) as launch:
                release_runtime.invoke(event, context, bindings, settings)
                self.assertEqual(
                    launch.call_args.kwargs["binding_expires"], self.through
                )

    def test_separate_reader_and_installer_packages(self):
        for module, files in (("review_gate", REVIEW_GATE), ("numbered", INSTALLER)):
            with TemporaryDirectory() as folder:
                path = Path(folder, "role.zip")
                path.write_bytes(build(ROOT, files)[0])
                self.assertFalse(
                    set(files) & {"job.py", "controller.py", "source_pins.py"}
                )
                subprocess.run(
                    [
                        sys.executable,
                        "-IBS",
                        "-c",
                        "import sys; sys.path.insert(0,sys.argv[1]); __import__(sys.argv[2])",
                        str(path),
                        module,
                    ],
                    check=True,
                    cwd=folder,
                    env={},
                )
