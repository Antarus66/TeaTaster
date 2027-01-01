"""Offline checks for the protected hosted registration job."""

from datetime import timedelta
import json
import os
import subprocess
import unittest
from unittest.mock import patch

import test_controller as fixtures
import hosted_images


class HostedImages(unittest.TestCase):
    def setUp(self):
        f = self.fixture = fixtures.Controller()
        self.addCleanup(f.doCleanups)
        f.setUp()
        for job in f.jobs:
            job.update(status="completed", run_attempt=1, completed_at=f.clock.isoformat())
        f.site.lightsail.meta.region_name = "eu-central-1"
        self.worker = self.enterContext(patch.object(hosted_images, "ImageWorker"))
        self.worker.return_value = f.site.worker

    def register(self):
        f = self.fixture
        with patch.object(hosted_images, "contract", return_value=f.manifest):
            return hosted_images.register(f.github, f.site.lightsail, fixtures.REV, "tea")

    def test_checkout_matches_flag_off_contract(self):
        script = """
          import {candidate} from './verification/api/candidate.mjs';
          import {plan} from './verification/api/coverage.mjs';
          import {inspectRetired} from './verification/api/live/retired.mjs';
          const session = {
            document: {cookie: 'csrftoken=test; sessionid=test'},
            send: async (_, {method}) => ({
              status: 404, redirected: false, text: () => method === 'HEAD' ? '' : '{}',
              headers: new Map([['cache-control', 'no-store'], ['content-type', 'application/json']]),
            }),
          };
          const retired = await inspectRetired(session, {}, async () => 'unchanged');
          console.log(JSON.stringify({...candidate(), cases: plan.length, retired: retired.length}));
        """
        expected = json.loads(subprocess.check_output(
            ["node", "--input-type=module", "-e", script],
            cwd=hosted_images.ROOT / "frontend",
            env=dict(os.environ, TEA_TEST_FLAGS="off"),
        ))
        revision = expected.pop("revision")
        self.assertEqual(hosted_images.contract(revision), expected)
        with self.assertRaisesRegex(ValueError, "checkout"):
            hosted_images.contract("wrong")

    def test_registration_returns_verified_names_and_digests(self):
        registry = self.fixture.registry
        self.fixture.site.worker.push.side_effect = lambda service, name, image: registry.append(
            dict(image=f":tea.{name}.1", digest="sha256:" + fixtures.sha(image.encode()))
        )
        result = self.register()
        self.worker.assert_called_once_with("eu-central-1", "tea")
        self.assertEqual(result["ci"], self.fixture.ci)
        for name in ("web", "gateway", "api"):
            self.assertEqual(result["registered"][name], f":tea.{name}.1")
            local = "sha256:" + fixtures.sha(name.encode())
            self.assertEqual(result["images"][name], "sha256:" + fixtures.sha(local.encode()))

    def test_retry_after_rollback_requires_same_artifacts_and_registry(self):
        f = self.fixture
        f.site.worker.push.side_effect = lambda service, name, image: f.registry.append(
            dict(image=f":tea.{name}.1", digest="sha256:" + fixtures.sha(image.encode()))
        )
        registration = self.register()
        f.site.worker.push.reset_mock()

        def retry():
            return hosted_images.retry_registration(
                f.github, f.site.lightsail, fixtures.REV, "tea", registration
            )

        self.assertEqual(retry(), registration)
        with patch.dict(f.artifacts[0], id=7), self.assertRaises(ValueError):
            retry()
        with patch.dict(f.registry[0], digest="sha256:" + "0" * 64), self.assertRaises(ValueError):
            retry()
        f.registry.pop()
        with self.assertRaises(ValueError):
            retry()
        f.site.worker.push.assert_not_called()

    def test_rejects_stale_or_unrelated_artifacts_before_loading(self):
        f = self.fixture
        for row, changes in (
            (f.artifacts[0], dict(expired=True)),
            (f.artifacts[1], dict(created_at=(f.clock - timedelta(days=3)).isoformat())),
            (f.artifacts[1], dict(name="contract-another-1")),
            (f.push, dict(run_attempt=2)),
            (f.jobs[0], dict(head_sha="a" * 40)),
            (f.github.main.return_value, dict(protected=False)),
            (f.github.main.return_value, dict(sha="c" * 40)),
            (f.manifest, dict(source="0" * 64)),
            (f.downloads, {1: b"replaced"}),
        ):
            with self.subTest(changes=changes), patch.dict(row, changes):
                with self.assertRaises(ValueError):
                    self.register()
                f.site.worker.load_verified.assert_not_called()

    def test_changed_selection_during_download_blocks_loading(self):
        f = self.fixture
        f.github.artifacts.side_effect = [
            f.artifacts, [dict(f.artifacts[0], id=7), f.artifacts[1]]
        ]
        with self.assertRaisesRegex(ValueError, "CI result changed"):
            self.register()
        f.site.worker.load_verified.assert_not_called()

    def test_wrong_local_id_blocks_all_pushes(self):
        worker = self.fixture.site.worker
        worker.load_verified.side_effect = lambda path, image: ("linux", "amd64", "wrong")
        with self.assertRaisesRegex(ValueError, "platform or ID"):
            self.register()
        worker.push.assert_not_called()
