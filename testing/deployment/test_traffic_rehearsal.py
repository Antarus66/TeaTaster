"""One real controller and viewer, one synthetic service and no network."""

import json
import sys
import time
import unittest
from copy import deepcopy
from datetime import timedelta
from functools import partial
from io import BytesIO
from unittest.mock import patch
from zipfile import ZipFile

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import availability
import builds
import test_auth_probe
import test_controller
from cloud import fingerprint
from config.social import PRODUCTION_PROVIDERS
from provider import edge_jobs, relay
from test_edge_cloud import evaluate
from test_edge_jobs import page, response, session


class TrafficRehearsal(unittest.TestCase):
    def setUp(self):
        f = self.fixture = test_controller.Controller()
        self.addCleanup(f.doCleanups)
        f.setUp()
        f.serving()
        self.before = f.store.read("candidates/" + f.key)[0]["identity"]
        self.old = f.downloads.copy()
        self.revision = "c" * 40
        with ZipFile(BytesIO(self.old[1])) as archive:
            files = {
                k: archive.read(k) for k in archive.namelist() if k != "SHA256SUMS"
            }
        files["revision"] = self.revision.encode()
        files["web.tar"] = b"replacement"
        files["web.id"] = ("sha256:" + test_controller.sha(files["web.tar"])).encode()
        files["SHA256SUMS"] = "".join(
            f"{test_controller.sha(v)}  {k}\n" for k, v in files.items()
        ).encode()
        f.start_release()
        f.github.main.return_value["sha"] = f.base["head_sha"] = self.revision
        f.github.pinned_ancestor.side_effect = lambda old, new: (
            old == self.before["revision"] and new == self.revision
        )
        contract = dict(f.contract, revision=self.revision, run="21")
        self.build(
            self.revision,
            21,
            {
                1: test_controller.packed(files),
                2: test_controller.packed(
                    {"contract.json": json.dumps(contract).encode()}
                ),
            },
        )
        f.release_stage = partial(f.release_stage, run=14)
        f.site.close_and_drain.side_effect = self.close
        f.site.start_private.side_effect = self.stage
        f.site.smoke.side_effect = self.smoke
        self.lag = False
        self.start = f.release_created = f.clock
        self.trace = {}
        self.record(200)
        f.clock += timedelta(seconds=5)

    def build(self, revision, run, downloads):
        f = self.fixture
        self.enterContext(patch.object(test_controller, "REV", revision))
        f.push.update(head_sha=revision, id=run)
        f.manifest["revision"] = revision
        f.github.jobs.side_effect = lambda number: (
            f.jobs if number == run else f.release_jobs
        )
        for job in f.jobs:
            job.update(head_sha=revision, run_id=run)
        for i, name in enumerate(("tea", "contract"), 1):
            artifact = i if run == 11 else run * 10 + i
            f.downloads[artifact] = downloads[i]
            f.artifacts[i - 1].update(
                name=f"{name}-{revision}-1",
                id=artifact,
                digest="sha256:" + test_controller.sha(downloads[i]),
            )
        f.ci = builds.selected(f.github, revision, f.clock)

    def viewer(self, **kwargs):
        f = self.fixture
        state = f.gate.copy()
        if "expires" in state:
            # The existing Node viewer fixture fixes Date.now() at second 1000.
            state["expires"] += 1000 - int(f.clock.timestamp())
        return evaluate(state, method="GET", **kwargs)

    def record(self, expected):
        status = self.viewer(path="/").get("statusCode", 200)
        self.assertEqual(status, expected)
        self.trace[int((self.fixture.clock - self.start).total_seconds())] = status

    def close(self, name, **options):
        f = self.fixture
        self.assertEqual(name, "tea")
        prior = self.viewer(path="/").get("statusCode", 200)
        if f.gate["mode"] == "open":
            self.assertEqual(f.site.worker.push.call_count, 3)
            self.record(200)
        f.clock += timedelta(seconds=5)
        f.close(name, **options)
        self.record(503)
        request = {"issued": int(time.time()) - 1, "challenge": "c" * 32}
        row = {
            "request": relay.digest(request),
            "version": "fixture",
            "observed": int(time.time()),
            "database": f.manifest["database"],
            "locations": {
                "east": self.viewer()["statusCode"],
                "west": prior if self.lag else self.viewer()["statusCode"],
            },
            "active_writers": [],
            "running_jobs": [],
        }
        relay.check_drain(request, "fixture", row, ["east", "west"], row["database"])
        return True

    def stage(self, desired):
        f = self.fixture
        self.assertEqual(f.gate["mode"], "closed")
        self.assertEqual(desired["serviceName"], "tea")
        self.assertEqual(desired["publicEndpoint"]["containerName"], "gateway")
        for name in ("web", "api"):
            self.assertNotIn("ports", desired["containers"][name])
        version = f.current["version"] + 1
        f.stage(desired)
        f.current["version"] = version
        self.record(503)
        request = self.viewer(cookie=test_auth_probe.TESTER)
        self.assertEqual(request["cookies"], {"sessionid": {"value": "session"}})
        self.assertNotIn("x-tea-origin", request["headers"])
        self.assertEqual(
            request["headers"]["x-tea-deployment"]["value"], f.gate["deployment"]
        )
        return True

    def smoke(self, key):
        f = self.fixture
        self.assertEqual(key, f.key)
        self.assertEqual(f.gate["mode"], "opening")
        self.record(200)
        self.assertEqual(self.viewer(host=f.config["endpoint"])["statusCode"], 403)
        with patch.object(edge_jobs, "HTTPSConnection") as https:
            https.return_value.getresponse.side_effect = [page(), session()]
            edge_jobs.public_journey()
        return True

    def report(self):
        elapsed = max(self.trace)
        ticks = list(range(0, elapsed + 1, 5))
        replies = []
        for tick in ticks:
            status = self.trace[max(offset for offset in self.trace if offset <= tick)]
            replies.append(page() if status == 200 else response())
        with (
            patch.object(edge_jobs, "HTTPSConnection") as https,
            patch.object(availability, "time") as clock,
        ):
            https.return_value.getresponse.side_effect = replies
            clock.monotonic.side_effect = [0, *ticks, elapsed]
            return availability.observe(elapsed)

    def prepare(self):
        f = self.fixture
        f.private(one_click=True)
        replacement = f.store.read("candidates/" + f.key)[0]["identity"]
        self.assertEqual(replacement["revision"], self.revision)
        self.assertNotEqual(self.before["images"]["web"], replacement["images"]["web"])
        self.assertEqual(f.release_stage("observe")["status"], "ready")
        self.record(503)
        f.clock += timedelta(seconds=5)

    def test_single_service_and_explicit_reversal(self):
        f = self.fixture
        self.prepare()
        self.assertEqual(f.release_stage("publish")["state"], "public")
        self.assertEqual(f.store.read("approved/14")[0]["authorization"], "release")
        self.record(200)
        report = self.report()
        self.assertEqual(report["elapsed_seconds"], 75)
        self.assertEqual(report["observed_downtime_seconds"], 65)

        # Re-register the actual prior artifact with a fresh deployment identity.
        f.site.reset_mock()
        self.build(self.before["revision"], 11, self.old)
        f.config["deployment"] = f.manifest["deployment"] = "a" * 64
        f.manifest["configuration"] = fingerprint(f.config)
        f.site.worker.push.side_effect = lambda service, name, image: f.registry.append(
            {"image": f":tea.{name}.3", "digest": image}
        )
        with patch.object(f, "invoke", partial(f.invoke, run=15)):
            f.private("rollback")
        f.site.compatible.return_value = False
        with self.assertRaisesRegex(ValueError, "compatibility"):
            f.invoke("rollback", 16)
        f.site.edge.put_key.assert_not_called()
        f.site.compatible.return_value = True
        self.assertEqual(f.invoke("rollback", 17)["state"], "public")
        self.assertEqual(f.store.read("approved/17")[0]["authorization"], "manual")
        restored = f.store.read("candidates/" + f.key)[0]["identity"]
        self.assertEqual(restored["revision"], self.before["revision"])
        self.assertEqual(restored["build"], self.before["build"])
        self.assertEqual(restored["images"], self.before["images"])
        self.assertEqual(
            restored["service_version"], self.before["service_version"] + 2
        )

    def test_lagging_location_stops_before_backup(self):
        f = self.fixture
        self.lag = True
        with self.assertRaisesRegex(ValueError, "maintenance handoff"):
            f.release_stage()
        f.site.backup.assert_not_called()
        f.site.start_private.assert_not_called()
        self.assertEqual(f.store.read("state")[0]["mode"], "locked")

    def test_interrupted_admission_expires_and_stays_unresolved(self):
        f = self.fixture
        self.prepare()

        def interrupted(key):
            self.smoke(key)
            f.clock += timedelta(seconds=120)
            self.record(503)
            raise InterruptedError

        f.site.smoke.side_effect = interrupted
        with self.assertRaises(InterruptedError):
            f.release_stage("publish")
        self.assertEqual(f.gate["mode"], "closed")
        self.assertNotIn(f.store.path("approved/14"), f.client.rows)
        report = self.report()
        self.assertTrue(report["unresolved"])
        self.assertIsNone(report["observed_downtime_seconds"])

    def test_extra_login_requires_review_of_both_probes(self):
        self.assertEqual(PRODUCTION_PROVIDERS, ("github",))
        guest = deepcopy(test_auth_probe.GUEST)
        guest["data"]["feature_flags"]["auth_facebook"] = True
        guest["_actions"]["sign-in-facebook"] = {
            **guest["_actions"]["sign-in-github"],
            "href": "/accounts/facebook/login/",
        }
        with patch.object(edge_jobs, "HTTPSConnection") as https:
            https.return_value.getresponse.side_effect = [page(), session(guest)]
            with self.assertRaises(ValueError):
                edge_jobs.public_journey()
        private = test_auth_probe.AuthProbeChecks()
        self.addCleanup(private.doCleanups)
        private.setUp()
        private.discovery = guest
        private.check(False)
