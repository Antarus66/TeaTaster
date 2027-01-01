"""Rehearse release decisions without network, credentials or cloud charges."""

from copy import deepcopy
from datetime import datetime, timedelta, timezone
from io import BytesIO
import hashlib
import json
import secrets
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch
from zipfile import ZipFile

from fixtures import ROOT
from journal_fixture import journal_inputs

sys.path.insert(0, str(ROOT / "deployment"))
import builds
from costs import LINES, METERS
from cloud import API_KEYS, BUDGETS, fingerprint
from controller import launch
from release import template, CONDITIONS
from release_store import Coordination, Lease, Store
from monitor import checksum
from recovery import source
import test_recovery
import test_performance

REV = "b" * 40
DB = "ep-fake-test.eu-west-1.aws.neon.tech"
OWNER = {"id": 7629380, "type": "User"}
REPO = {"id": 451509933, "full_name": "Antarus66/TeaTaster", "owner": OWNER}


def sha(value):
    return hashlib.sha256(value).hexdigest()


def packed(files):
    stream = BytesIO()
    with ZipFile(stream, "w") as archive:
        for path, body in files.items():
            archive.writestr(path, body)
    return stream.getvalue()


class Ledger:
    def __init__(self):
        storage = test_recovery.Copies()
        storage.setUp()
        self.s3 = storage.s3
        self.s3.put_object.side_effect = self.put
        self.s3.get_object.side_effect = self.get
        self.rows = {}
        self.version = 0

    def put(self, Key, Body, ChecksumSHA256, ServerSideEncryption, **kw):
        previous = self.rows.get(Key, {})
        if ("IfNoneMatch" in kw and previous) or (
            "IfMatch" in kw and previous.get("ETag") != kw["IfMatch"]
        ):
            raise ValueError("Conditional conflict")
        if not (
            kw.get("IfNoneMatch") == "*" or kw.get("IfMatch")
        ) or ChecksumSHA256 != checksum(Body):
            raise ValueError("Missing condition")
        self.version += 1
        self.rows[Key] = dict(
            ETag=sha(Body),
            Body=Body,
            ContentLength=len(Body),
            VersionId=str(self.version),
            ServerSideEncryption=ServerSideEncryption,
            ChecksumSHA256=ChecksumSHA256,
        )
        return self.rows[Key]

    def get(self, Key, **kw):
        row = self.rows[Key]
        return row | dict(Body=BytesIO(row["Body"]))


class Controller(unittest.TestCase):
    def setUp(self):
        self.clock = datetime.now(timezone.utc) - timedelta(minutes=4)
        self.time = patch("controller.now", side_effect=lambda: self.clock)
        self.time.start()
        self.addCleanup(self.time.stop)
        self.github = Mock()
        self.site = Mock()
        self.client = Ledger()
        self.store = Store(self.client.s3, "protected", "tea")
        self.store.initialize()
        self.github.main.return_value = dict(sha=REV, protected=True)
        self.github.trusted_workflows.return_value = True
        self.base = dict(
            repository=REPO,
            head_repository=REPO,
            run_attempt=1,
            head_branch="main",
            head_sha=REV,
        )
        self.push = self.base | dict(
            id=11,
            event="push",
            status="completed",
            conclusion="success",
            path=builds.CI,
        )
        self.github.latest_push.return_value = self.push
        self.jobs = [
            dict(name=j, run_id=11, head_sha=REV, conclusion="success")
            for j in builds.JOBS
        ]
        self.github.jobs.return_value = self.jobs
        self.contract = dict(
            revision=REV,
            source="a" * 64,
            input="b" * 64,
            run="11",
            attempt="1",
            checkedAt=self.clock.isoformat(),
            strict=True,
            cases=258,
            retired=210,
        )
        files = {"revision": REV.encode()}
        for name in sorted(builds.IMAGES):
            files[name + ".tar"] = name.encode()
            files[name + ".id"] = ("sha256:" + sha(name.encode())).encode()
        files["SHA256SUMS"] = "".join(
            f"{sha(v)}  {k}\n" for k, v in files.items()
        ).encode()
        self.downloads = {
            1: packed(files),
            2: packed({"contract.json": json.dumps(self.contract).encode()}),
        }
        self.artifacts = [
            dict(
                name=f"{name}-{REV}-1",
                id=i,
                digest="sha256:" + sha(self.downloads[i]),
                created_at=self.clock.isoformat(),
                expires_at=(self.clock + timedelta(days=2)).isoformat(),
                expired=False,
            )
            for i, name in enumerate(("tea", "contract"), 1)
        ]
        self.github.artifacts.return_value = self.artifacts
        self.github.download.side_effect = lambda i, path: path.write_bytes(
            self.downloads[i]
        )
        self.config = dict(
            service="tea",
            database=DB,
            host="tea.example.test",
            staff="staff.example.test",
            endpoint="tea.test.cs.amazonlightsail.com",
            journal="journal",
            region="eu-central-1",
            credential_access_review="8" * 64,
            csp="enforce",
            deployment="d" * 64,
            **dict.fromkeys(BUDGETS, "10"),
        )
        self.remaining = 900000
        self.manifest = dict(
            expires=int(self.clock.timestamp()) + 3600,
            prices=dict.fromkeys(LINES, 0)
            | {"hosting": 1500, "domain_first_year": 1200},
            charges_approved=True,
            reviewed=True,
            preview=False,
            revision=REV,
            service="tea",
            database=source(DB),
            host=self.config["host"],
            deployment=self.config["deployment"],
            operation="publish",
            configuration=fingerprint(self.config),
            policy="edge-1",
            credential_version="v2",
            documents="e" * 64,
            rollback="f" * 64,
            csp_policy_version="d" * 64,
            **{k: self.contract[k] for k in ("input", "source", "cases", "retired")},
        )
        self.site.reviewed.return_value = self.manifest
        self.site.allowances.return_value = {
            key: dict(used=10, projected=50, limit=100) for key in METERS
        }
        self.site.alert.return_value = True
        self.site.config.return_value = self.config
        self.site.secrets.return_value = dict(
            origin=secrets.token_hex(32),
            api={k: secrets.token_hex(32) for k in API_KEYS},
            journal=journal_inputs(),
        )
        for check in (
            "close_and_drain",
            "verify_backup",
            "fenced",
            "setup",
            "observe",
            "private_readiness",
            "verify_recovery",
            "recovery_monitor_ready",
            "compatible",
            "authority_current",
            "smoke",
        ):
            getattr(self.site, check).return_value = True
        self.site.backup.side_effect = lambda run: dict(
            database=source(DB), decision=run, created=self.clock.isoformat()
        )
        self.registry = []
        self.site.lightsail.get_container_images.side_effect = lambda **kw: dict(
            containerImages=deepcopy(self.registry)
        )
        self.site.worker.load_verified.side_effect = lambda path, id: (
            "linux",
            "amd64",
            "sha256:" + sha(path.read_bytes()),
        )
        self.site.worker.push.side_effect = (
            lambda service, name, id: self.registry.append(
                dict(image=f":tea.{name}.1", digest=id)
            )
        )
        self.site.setup_receipt.side_effect = lambda job, identity: dict(
            job=job,
            revision=REV,
            deployment=fingerprint(identity),
            image=identity["images"]["api"],
            status="succeeded",
        )
        self.site.start_private.side_effect = self.stage
        self.etag = "etag"
        self.gate = dict(
            mode="closed", version=1, host=self.config["host"], deployment="0" * 64
        )
        self.site.gate.side_effect = lambda: (deepcopy(self.gate), self.etag)
        self.site.edge.put_key.side_effect = self.switch
        self.site.close_and_drain.side_effect = self.close
        self.ci = builds.selected(self.github, REV, self.clock)
        self.key = ""

    def stage(self, desired):
        self.gate = dict(
            mode="test",
            version=1,
            testerDigest=hashlib.sha256(b"b" * 64).hexdigest(),
            expires=int(self.clock.timestamp()) + 600,
            host=self.config["host"],
            deployment=self.config["deployment"],
        )
        self.current = deepcopy(desired) | dict(state="ACTIVE", version=5)
        self.site.lightsail.get_container_services.return_value = dict(
            containerServices=[
                dict(
                    power="small",
                    containerServiceName="tea",
                    isDisabled=False,
                    scale=1,
                    state="RUNNING",
                    currentDeployment=self.current,
                )
            ]
        )
        return True

    def close(self, name, *, expected_gate=None):
        if expected_gate is not None:
            self.assertEqual(expected_gate, (self.gate, self.etag))
        self.gate = dict(
            mode="closed", version=1, host=self.config["host"],
            deployment=self.gate["deployment"],
        )
        return True

    def switch(self, **params):
        self.assertEqual(params["IfMatch"], self.etag)
        self.etag += "x"
        self.gate = json.loads(params["Value"])
        return dict(ETag=self.etag)

    def invoke(self, action="prepare", run=12, change=None, env=None):
        prep = action == "prepare"
        title = f"tea {action} {REV} " + ("maintenance" if prep else self.key)
        path = "prepare" if prep else "deploy"
        self.github.run.return_value = (
            self.base
            | dict(
                event="workflow_dispatch",
                actor=OWNER,
                triggering_actor=OWNER,
                path=f".github/workflows/{path}.yml",
                id=run,
                status="in_progress",
                created_at=self.clock.isoformat(),
                display_title=title,
            )
            | (change or {})
        )
        hint = dict(
            owner="7629380",
            revision=REV,
            candidate="" if prep else self.key,
            run=str(run),
            action=action,
            ci=self.ci if prep else {},
        )
        # Each isolated decision starts with reconciled coordination records.
        coordination = Coordination(Ledger().s3, "protected", "tea", "123456789012")
        coordination.initialize()
        return launch(
            hint,
            env or ("tea-prepare" if prep else "tea-admission"),
            self.github,
            self.store,
            self.site,
            coordination,
            milliseconds=lambda: self.remaining,
        )

    def test_partial_dispatch_window_cannot_consume_a_decision(self):
        for age in (1486, 1200, 1140):
            with self.subTest(age=age), self.assertRaises(TimeoutError):
                self.invoke(
                    change={
                        "created_at": (self.clock - timedelta(seconds=age)).isoformat()
                    }
                )
        self.assertNotIn(self.store.path("decisions/12"), self.client.rows)
        self.site.reviewed.assert_not_called()
        self.site.worker.push.assert_not_called()

    def test_invalid_or_short_invocation_cannot_consume_a_decision(self):
        for remaining in (None, True, 900000.0, -1, 0, 360000):
            self.remaining = remaining
            with self.subTest(remaining=remaining), self.assertRaises(TimeoutError):
                self.invoke()
        self.assertNotIn(self.store.path("decisions/12"), self.client.rows)

    def test_review_expiry_blocks_registration(self):
        self.manifest["expires"] = int(self.clock.timestamp()) + 290
        with self.assertRaises(TimeoutError):
            self.invoke()
        self.site.worker.push.assert_not_called()
        self.site.close_and_drain.assert_not_called()

    def test_controller_cannot_start_migration_with_insufficient_time(self):
        def provision(*args):
            self.remaining = 359999
            return True

        self.site.setup.side_effect = provision
        with self.assertRaises(TimeoutError):
            self.invoke()
        self.assertEqual(
            [x.args[0] for x in self.site.setup.call_args_list], ["provision"]
        )
        self.site.start_private.assert_not_called()
        self.assertEqual(self.store.read("state")[0]["mode"], "closed")

    def test_late_smoke_cannot_open_and_cleanup_can_use_reserve(self):
        self.private()

        def late(*args):
            self.remaining = 110000
            return True

        def drain(name):
            check = self.site.set_deadline.call_args.args[0]
            self.assertEqual(check(60), 110)
            return self.close(name)

        self.site.smoke.side_effect = late
        self.site.close_and_drain.side_effect = drain
        with self.assertRaises(TimeoutError):
            self.invoke("publish", 13)
        self.assertEqual(self.site.edge.put_key.call_count, 1)
        self.assertEqual(self.gate["mode"], "closed")
        self.assertNotIn(self.store.path("approved/13"), self.client.rows)

    def test_exhausted_cleanup_leaves_lock_for_independent_reconciliation(self):
        self.private()

        def exhausted(*args):
            self.remaining = 40000
            return True

        self.site.smoke.side_effect = exhausted
        with self.assertRaises(TimeoutError):
            self.invoke("publish", 13)
        self.site.emergency_close.assert_called_once()
        self.assertEqual(self.store.read("state")[0]["mode"], "locked")

    def start_release(self):
        self.release_created = self.clock - timedelta(hours=1)
        self.release_switch = {
            "name": "TEA_RELEASE_ENABLED",
            "value": "true",
            "updated_at": self.release_created.isoformat(),
        }
        self.github.get.return_value = self.release_switch
        self.release_jobs = []
        self.github.jobs.side_effect = (
            lambda run: self.jobs if run == 11 else self.release_jobs
        )

    def release_stage(self, action="prepare", *, run=12, **change):
        start = self.clock.isoformat()
        for job in self.release_jobs:
            if job["status"] == "in_progress":
                job.update(status="completed", conclusion="success", completed_at=start)
        self.release_jobs.append(
            dict(
                name=f"{action}-release / dispatch",
                started_at=start,
                run_id=run,
                run_attempt=1,
                head_sha=REV,
                status="in_progress",
                conclusion=None,
            )
        )
        return self.invoke(
            action,
            run,
            change=dict(
                display_title=f"tea release {REV}",
                path=".github/workflows/deploy.yml",
                created_at=self.release_created.isoformat(),
            ) | change,
        )

    def test_release_publishes_only_same_run_candidate(self):
        self.start_release()
        self.private(one_click=True)
        self.assertEqual(self.release_stage("observe")["status"], "ready")
        self.site.edge.put_key.assert_not_called()
        self.assertEqual(self.release_stage("publish")["state"], "public")
        self.assertEqual(self.store.read("decisions/12")[0]["action"], "prepare")
        self.assertEqual(
            self.store.read("decisions/12-publish")[0]["action"], "publish"
        )
        self.assertEqual(self.store.read("approved/12")[0]["authorization"], "release")
        self.release_jobs.pop()
        with self.assertRaises(ValueError):
            self.release_stage("publish")
        self.assertEqual(self.site.edge.put_key.call_count, 2)

    def test_release_observation_pending_and_publish_rechecks_evidence(self):
        self.start_release()
        self.private(one_click=True)
        missing = RuntimeError()
        missing.response = {"Error": {"Code": "NoSuchKey"}}
        read = self.store.read

        def delayed(key):
            if key.startswith("verified/"):
                raise missing
            return read(key)

        with patch.object(self.store, "read", side_effect=delayed):
            self.assertEqual(self.release_stage("observe")["status"], "pending")
        self.evidence("verified", self.inputs["verified"], candidate="2" * 64)
        with self.assertRaises(ValueError):
            self.release_stage("publish")
        self.site.edge.put_key.assert_not_called()

    def test_release_cannot_skip_observation_or_substitute_an_old_candidate(self):
        self.start_release()
        self.private()
        self.release_jobs.clear()
        with self.assertRaises(ValueError):
            self.release_stage("publish")
        self.release_jobs.clear()
        self.clock -= timedelta(seconds=1)
        self.release_jobs.append(
            dict(
                name="prepare-release / dispatch",
                started_at=(self.clock - timedelta(seconds=10)).isoformat(),
                run_id=13,
                head_sha=REV,
                status="completed",
                conclusion="success",
                completed_at=self.clock.isoformat(),
            )
        )
        with self.assertRaises(ValueError):
            self.release_stage("observe", run=13)
        self.site.edge.put_key.assert_not_called()

    def test_release_denies_switched_off_and_untrusted_dispatches(self):
        self.start_release()
        for change in (
            dict(event="push"),
            dict(run_attempt=2),
            dict(head_sha="c" * 40),
            dict(triggering_actor={"id": 2, "type": "User"}),
        ):
            self.release_jobs.clear()
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.release_stage(**change)
        self.release_jobs.clear()
        self.release_switch["value"] = "false"
        with self.assertRaises(ValueError):
            self.release_stage()
        self.site.close_and_drain.assert_not_called()

    def private(self, operation="publish", *, one_click=False):
        self.manifest["operation"] = operation
        result = self.release_stage() if one_click else self.invoke()
        self.assertEqual(result["state"], "private")
        self.key = result["candidate"]
        self.assertEqual(self.gate["mode"], "test")
        self.assertFalse(self.site.edge.put_key.called)
        self.clock += timedelta(seconds=30)
        row = self.store.read("candidates/" + self.key)[0]
        record = template(row["identity"])
        del record["approval"]
        self.observed = self.clock.isoformat()
        self.expires = (self.clock + timedelta(hours=1)).isoformat()
        for i, (name, check) in enumerate(record["checks"].items()):
            check.update(
                owner="reviewer",
                evidence=f"ref-{i}",
                timestamp=self.observed,
                expires=self.expires,
                result="pass",
            )
            if name in CONDITIONS.values():
                check.update(applicability="applicable", basis="ref-basis")
            if "observations" in check:
                check["observations"] = dict.fromkeys(check["observations"], "pass")
        measurements = test_performance.Interaction()
        measurements.setUp()
        for burst in measurements.bursts:
            burst["candidate"] = self.key
        self.inputs = dict(
            verified=record,
            submitted=deepcopy(record),
            bursts=measurements.bursts,
            observations={k: (self.key, v[1]) for k, v in measurements.proof.items()},
        )
        for kind, data in self.inputs.items():
            self.evidence(kind, data)
        self.clock += timedelta(seconds=30)

    def evidence(self, kind, data, **extra):
        key = kind + "/" + self.key
        etag = self.client.rows.get(self.store.path(key), {}).get("ETag")
        self.store.write(
            key,
            dict(
                scope="host",
                candidate=self.key,
                observed=self.observed,
                expires=self.expires,
                data=data,
            )
            | extra,
            etag=etag,
        )

    def test_owner_publish_and_replay(self):
        self.private()
        self.assertEqual(
            [x.args[0] for x in self.site.setup.call_args_list],
            ["provision", "migrate"],
        )
        self.assertEqual(self.invoke("publish", 13)["state"], "public")
        self.assertEqual(self.store.read("state")[0]["mode"], "public")
        self.assertEqual(self.store.read("approved/13")[0]["actor"], "7629380")
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.assertEqual(self.site.edge.put_key.call_count, 2)
        self.assertEqual(self.site.setup.call_count, 2)
        for value in self.site.secrets.return_value["api"].values():
            self.assertNotIn(value, str(self.client.rows))

    def test_budget_and_capacity_checked_before_maintenance(self):
        self.manifest["charges_approved"] = False
        with self.assertRaises(ValueError):
            self.invoke(run=19)
        self.manifest["charges_approved"] = True
        self.manifest["prices"]["hosting"] = 1501
        with self.assertRaises(ValueError):
            self.invoke(run=20)
        self.manifest["prices"]["hosting"] = 1500
        self.site.allowances.return_value["compute"]["projected"] = 100
        with self.assertRaises(ValueError):
            self.invoke(run=21)
        self.site.alert.assert_called_once_with({"compute": "exhaustion"})
        self.site.close_and_drain.assert_not_called()
        self.site.worker.push.assert_not_called()

    def test_warning_and_recheck_recovery_before_admission(self):
        self.site.allowances.return_value["storage"].update(used=70, projected=90)
        self.private()
        self.site.alert.assert_called_with({"storage": "70%"})
        self.site.verify_recovery.return_value = False
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.site.edge.put_key.assert_not_called()

    def test_changed_manifest_stops_setup(self):
        def update(*args):
            self.manifest["reviewed"] = False
            return True

        self.site.verify_backup.side_effect = update
        with self.assertRaises(ValueError):
            self.invoke(run=21)
        self.site.setup.assert_not_called()
        self.assertEqual(self.gate["mode"], "closed")

    def test_rollback_requires_own_rehearsal(self):
        self.private("rollback")
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.assertEqual(self.invoke("rollback", 14)["state"], "public")

    def test_pin_survives_merges_before_and_during_private_preparation(self):
        dispatched, tip = "c" * 40, "d" * 40
        self.github.pinned_ancestor.side_effect = lambda older, newer: (
            (older, newer) in {(REV, dispatched), (dispatched, tip)}
        )

        def branch():
            head = dispatched if self.github.main.call_count == 1 else tip
            return dict(sha=head, protected=True)

        self.github.main.side_effect = branch
        result = self.invoke(change={"head_sha": dispatched})
        self.assertEqual(result["state"], "private")
        self.github.pinned_ancestor.assert_any_call(REV, dispatched)
        self.github.pinned_ancestor.assert_any_call(dispatched, tip)
        self.github.trusted_workflows.assert_any_call(tip, "tea-prepare")
        self.github.latest_push.assert_called_with(builds.CI, REV)
        self.assertEqual(
            self.store.read("candidates/" + result["candidate"])[0]["identity"][
                "revision"
            ],
            REV,
        )

    def test_pin_rejects_rewrites_or_workflow_drift_at_either_boundary(self):
        dispatched, tip = "c" * 40, "d" * 40
        self.github.main.return_value = dict(sha=tip, protected=True)
        for rejected in (REV, dispatched):
            self.github.pinned_ancestor.side_effect = (
                lambda older, newer: older != rejected
            )
            with self.assertRaisesRegex(ValueError, "Unverified main"):
                self.invoke(change={"head_sha": dispatched})
        self.site.close_and_drain.assert_not_called()
        self.github.download.assert_not_called()

    def test_untrusted_or_changed_dispatch(self):
        for bad in (
            dict(status="cancelled"),
            dict(display_title="tea prepare"),
            dict(run_attempt=2),
            dict(actor=OWNER | dict(type="Bot")),
            dict(triggering_actor=OWNER | dict(id=4)),
            dict(event="schedule"),
            dict(head_sha="d" * 40),
            dict(path=".github/workflows/deploy.yml"),
        ):
            with self.assertRaises(ValueError):
                self.invoke(change=bad)
        self.github.trusted_workflows.return_value = False
        with self.assertRaises(ValueError):
            self.invoke()
        with self.assertRaises(ValueError):
            self.invoke(env="tea-backup")
        self.site.close_and_drain.assert_not_called()

    def test_conflicting_decision_is_consumed(self):
        event = dict(
            run="32",
            revision=REV,
            action="prepare",
            candidate="",
            issued=self.clock.isoformat(),
            actor="7629380",
        )
        lease = Lease(self.store, event)
        with self.assertRaises(ValueError), lease.hold():
            self.fail("Accepted an unrecorded dispatch")
        lease.consume()
        with lease.hold():
            with self.assertRaises(ValueError):
                self.invoke()
            lease.outcome = lease.previous
        with self.assertRaises(ValueError), lease.hold():
            self.fail("Reused a recorded dispatch")
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.close_and_drain.assert_not_called()

    def test_untrusted_artifacts_before_maintenance(self):
        for i, bad in enumerate(
            (dict(expired=True), dict(digest="sha256:" + "0" * 64), dict(id=2)), 20
        ):
            self.github.artifacts.return_value = [
                self.artifacts[0] | bad,
                self.artifacts[1],
            ]
            with self.assertRaises(ValueError):
                self.invoke(run=i)
        self.github.artifacts.return_value = self.artifacts
        self.downloads[2] += b"corrupt"
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.close_and_drain.assert_not_called()

    def test_failures_during_preparation(self):
        for item, method, effect in (
            (1, "verify_backup", [False]),
            (2, "setup", [True, False]),
            (3, "start_private", [False]),
            (4, "private_readiness", [False]),
            (5, "verify_recovery", [False]),
            (6, "setup", [True, InterruptedError]),
        ):
            self.setUpFresh(method, effect)
            with (
                self.subTest(method=method),
                self.assertRaises((ValueError, InterruptedError)),
            ):
                self.invoke(run=30 + item)
            self.assertEqual(self.gate["mode"], "closed")
            self.assertEqual(self.store.read("state")[0]["mode"], "closed")
            self.site.edge.put_key.assert_not_called()
            getattr(self.site, method).side_effect = None
            self.site.start_private.side_effect = self.stage

    def setUpFresh(self, method, effect):
        self.registry.clear()
        getattr(self.site, method).side_effect = effect

    def test_evidence_and_live_drift(self):
        self.private()
        for i, extra in enumerate(
            (
                dict(scope="local"),
                dict(expires=self.clock.isoformat()),
                dict(observed=self.clock.isoformat()),
                dict(candidate="e" * 64),
            ),
            40,
        ):
            self.evidence("verified", self.inputs["verified"], **extra)
            with self.assertRaises(ValueError):
                self.invoke("publish", i)
        self.evidence("verified", self.inputs["verified"])
        self.current["version"] += 1
        with self.assertRaises(ValueError):
            self.invoke("publish", 49)
        self.site.edge.put_key.assert_not_called()

    def test_expired_tester_grant_blocks_opening_and_closes(self):
        self.private()
        self.gate["expires"] = int(self.clock.timestamp())
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.site.edge.put_key.assert_not_called()
        self.site.smoke.assert_not_called()
        self.assertEqual(self.gate["mode"], "closed")
        self.assertNotIn(self.store.path("approved/13"), self.client.rows)

    def test_expired_build_during_setup_cannot_be_saved(self):
        def expire(identity):
            self.artifacts[0]["expired"] = True
            return True

        self.site.private_readiness.side_effect = expire
        with self.assertRaisesRegex(ValueError, "Stale or unverified artifact"):
            self.invoke()
        self.assertEqual(self.gate["mode"], "closed")
        self.assertFalse(any("/candidates/" in k for k in self.client.rows))

    def test_changed_contract_during_smoke_cannot_be_published(self):
        self.private()

        def supersede(key):
            self.artifacts[1]["digest"] = "sha256:" + "0" * 64
            return True

        self.site.smoke.side_effect = supersede
        with self.assertRaisesRegex(ValueError, "CI proof superseded"):
            self.invoke("publish", 13)
        self.assertEqual(self.gate["mode"], "closed")
        self.assertNotIn(self.store.path("approved/13"), self.client.rows)

    def test_expired_smoke_window_cannot_be_committed(self):
        self.private()

        def late(key):
            self.assertEqual(self.gate["mode"], "opening")
            self.clock += timedelta(seconds=120)
            return True

        self.site.smoke.side_effect = late
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.assertEqual(self.gate["mode"], "closed")
        self.assertNotIn(self.store.path("approved/13"), self.client.rows)

    def test_failed_public_smoke_closes_gate(self):
        self.private()
        self.site.smoke.return_value = False
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.assertEqual(self.gate["mode"], "closed")
        self.assertEqual(self.store.read("state")[0]["mode"], "closed")
        self.assertNotIn(self.store.path("approved/13"), self.client.rows)

    def test_cancelled_between_provision_and_migration(self):
        def cancel(*args):
            self.github.run.return_value["status"] = "cancelled"
            return True

        self.site.setup.side_effect = cancel
        with self.assertRaises(ValueError):
            self.invoke()
        self.assertEqual(self.site.setup.call_count, 1)
        self.assertEqual(self.gate["mode"], "closed")
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.start_private.assert_not_called()

    def test_evidence_overwritten_before_open(self):
        self.private()

        def replace(event, identity):
            self.evidence("verified", self.inputs["verified"])
            return True

        self.site.authority_current.side_effect = replace
        with self.assertRaisesRegex(ValueError, "Changed evidence"):
            self.invoke("publish", 14)
        self.site.edge.put_key.assert_not_called()
        self.assertEqual(self.gate["mode"], "closed")

    def test_missing_staging_sample_and_unauthorized_caller(self):
        self.private()
        self.evidence("bursts", self.inputs["bursts"][:-1])
        with self.assertRaises(ValueError):
            self.invoke("publish", 15)
        with self.assertRaises(ValueError):
            self.invoke("publish", 16, env="tea-prepare")
        self.site.edge.put_key.assert_not_called()

    def test_initial_install_requires_fresh_empty_database_confirmation(self):
        self.site.backup.side_effect = lambda run: dict(empty=True)
        self.site.verify_empty.return_value = False
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.setup.assert_not_called()
        self.registry.clear()
        self.site.verify_empty.return_value = True
        result = self.invoke(run=14)
        self.assertEqual(result["state"], "private")
        self.assertEqual(result["checks"], "private-recovery-pending")
        self.assertIsNone(result["backup_age_seconds"])
        self.site.verify_recovery.assert_not_called()
        request = self.store.read("inspection-requests/14")[0]
        self.assertEqual(request["candidate"], result["candidate"])
        self.assertEqual(request["version"], 5)

    def test_initial_install_requires_post_migration_recovery_before_admission(self):
        self.site.backup.side_effect = lambda run: dict(empty=True)
        self.site.verify_empty.return_value = True
        started = self.clock
        self.private()
        self.site.verify_recovery.return_value = False
        with self.assertRaises(ValueError):
            self.invoke("publish", 13)
        self.site.edge.put_key.assert_not_called()
        self.assertEqual(
            self.site.verify_recovery.call_args.args[1],
            dict(prepared=started.isoformat(), decision=self.clock.isoformat()),
        )

    def test_initial_exception_does_not_apply_to_rollback_or_extra_fields(self):
        self.site.backup.side_effect = lambda run: dict(empty=True, extra=True)
        self.site.verify_empty.return_value = True
        with self.assertRaises(ValueError):
            self.invoke()
        self.registry.clear()
        self.manifest["operation"] = "rollback"
        self.site.backup.side_effect = lambda run: dict(empty=True)
        with self.assertRaises(ValueError):
            self.invoke(run=14)
        self.site.setup.assert_not_called()

    def test_stale_backup_and_unavailable_review(self):
        self.github.trusted_workflows.return_value = False
        with self.assertRaises(ValueError):
            self.invoke()
        self.github.trusted_workflows.return_value = True
        self.site.backup.side_effect = lambda run: dict(
            database=source(DB),
            decision=run,
            created=(self.clock - timedelta(seconds=1)).isoformat(),
        )
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.setup.assert_not_called()

    def test_changed_authority_or_false_ready_observation(self):
        self.private()
        self.site.observe.side_effect = lambda k, *args: k != "certificate"
        with self.assertRaises(ValueError):
            self.invoke("publish", 15)
        self.site.observe.side_effect = None
        self.site.authority_current.return_value = False
        with self.assertRaises(ValueError):
            self.invoke("publish", 16)
        self.site.edge.put_key.assert_not_called()

    def test_switch_without_readback_triggers_emergency_closure(self):
        self.private()
        self.site.edge.put_key.side_effect = TimeoutError
        self.site.close_and_drain.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.invoke("publish", 17)
        self.site.emergency_close.assert_called_once_with(self.manifest["deployment"])
        self.assertEqual(self.store.read("state")[0]["mode"], "locked")
        with self.assertRaises(ValueError):
            self.invoke("publish", 18)

    def test_untrusted_or_incomplete_ci(self):
        for bad in (
            dict(event="pull_request"),
            dict(run_attempt=2),
            dict(status="queued"),
            dict(path=".github/workflows/other.yml"),
            dict(head_repository=REPO | dict(id=4)),
        ):
            self.github.latest_push.return_value = self.push | bad
            with self.assertRaises(ValueError):
                builds.selected(self.github, REV, self.clock)
        self.github.latest_push.return_value = self.push
        for jobs in (
            self.jobs[:-1],
            self.jobs + self.jobs[:1],
            [self.jobs[0] | dict(conclusion="skipped"), *self.jobs[1:]],
        ):
            self.github.jobs.return_value = jobs
            with self.assertRaises(ValueError):
                builds.selected(self.github, REV, self.clock)
        self.github.jobs.return_value = self.jobs
        self.github.artifacts.return_value = self.artifacts + self.artifacts[:1]
        with self.assertRaises(ValueError):
            builds.selected(self.github, REV, self.clock)

    def test_registry_lookup_failure_closes_worker_before_maintenance(self):
        self.site.lightsail.get_container_images.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.invoke()
        worker = self.site.worker
        self.assertEqual(worker.load_verified.call_count, 3)
        worker.push.assert_not_called()
        worker.close.assert_called_once_with()
        for call in worker.load_verified.call_args_list:
            self.assertFalse(call.args[0].exists())
        self.site.close_and_drain.assert_not_called()

    def test_successful_registration_closes_worker_before_maintenance(self):
        def drain(name, *, expected_gate):
            self.assertEqual(self.site.worker.push.call_count, 3)
            self.site.worker.close.assert_called_once_with()
            self.site.secrets.assert_called_once_with()
            return self.close(name, expected_gate=expected_gate)

        self.site.close_and_drain.side_effect = drain
        self.assertEqual(self.invoke()["state"], "private")

    def serving(self):
        self.private()
        self.assertEqual(self.invoke("publish", 13)["state"], "public")
        self.site.reset_mock()
        self.config["deployment"] = self.manifest["deployment"] = "e" * 64
        self.manifest["configuration"] = fingerprint(self.config)
        self.site.worker.push.side_effect = lambda service, name, image: self.registry.append(
            dict(image=f":tea.{name}.2", digest=image)
        )

    def assert_untouched(self):
        self.assertEqual(self.gate["mode"], "open")
        self.site.close_and_drain.assert_not_called()
        self.site.emergency_close.assert_not_called()
        self.site.backup.assert_not_called()
        self.site.setup.assert_not_called()
        self.site.start_private.assert_not_called()

    def test_open_site_with_empty_ledger_is_not_a_first_install(self):
        self.gate["mode"] = "open"
        self.start_release()
        with self.assertRaises(ValueError):
            self.release_stage()
        self.assert_untouched()
        self.assertEqual(self.store.read("state")[0]["mode"], "closed")

    def test_invalid_replacement_secrets_preserve_public_release(self):
        self.serving()
        self.site.secrets.return_value["origin"] = ""
        with self.assertRaises(ValueError):
            self.invoke(run=14)
        self.assert_untouched()
        self.assertEqual(self.store.read("state")[0]["candidate"], self.key)

    def test_denied_prior_candidate_read_preserves_public_release(self):
        self.serving()

        def deny(Key, **kwargs):
            if Key == self.store.path("candidates/" + self.key):
                raise PermissionError
            return self.client.get(Key, **kwargs)

        self.client.s3.get_object.side_effect = deny
        with self.assertRaises(PermissionError):
            self.invoke(run=14)
        self.assert_untouched()
        self.assertEqual(self.store.read("state")[0]["mode"], "public")

    def test_service_drift_preserves_traffic(self):
        self.serving()
        self.current["version"] += 1
        with self.assertRaises(ValueError):
            self.invoke(run=14)
        self.assert_untouched()

    def test_edge_drift_preserves_traffic(self):
        self.serving()
        self.gate["deployment"] = "a" * 64
        with self.assertRaises(ValueError):
            self.invoke(run=14)
        self.assert_untouched()

    def test_unhealthy_recovery_monitor_keeps_current_site_open(self):
        self.serving()
        self.site.recovery_monitor_ready.return_value = False
        with self.assertRaises(ValueError):
            self.invoke(run=14)
        self.site.recovery_monitor_ready.assert_called_once_with(source(DB))
        self.assert_untouched()

    def test_initial_close_timeout_never_retries_with_a_new_etag(self):
        self.serving()
        self.site.close_and_drain.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.invoke(run=14)
        self.site.close_and_drain.assert_called_once_with(
            "tea", expected_gate=(self.gate, self.etag)
        )
        self.site.emergency_close.assert_not_called()
        self.site.backup.assert_not_called()
        self.assertEqual(self.store.read("state")[0]["mode"], "locked")

    def test_prepared_replacement_uses_checked_public_gate(self):
        self.serving()
        expected = deepcopy(self.gate), self.etag
        self.assertEqual(self.invoke(run=14)["state"], "private")
        self.site.close_and_drain.assert_called_once_with("tea", expected_gate=expected)
        self.assertEqual(self.gate["deployment"], "e" * 64)

    def test_reject_stale_contract_or_mutable_registry(self):
        self.manifest["input"] = "e" * 64
        with self.assertRaises(ValueError):
            self.invoke()
        self.manifest["input"] = "b" * 64
        self.site.worker.push.side_effect = (
            lambda service, name, sha: self.registry.append(
                dict(image=f":tea.{name}.latest", digest=sha)
            )
        )
        with self.assertRaises(ValueError):
            self.invoke(run=13)
        self.site.worker.close.assert_called_once_with()
        self.site.close_and_drain.assert_not_called()

    def test_checks_combined_disk_demand_before_extracting_any_entry(self):
        body = packed({"a.tar": b"123", "b.tar": b"456"})
        with TemporaryDirectory() as root, patch("builds.shutil.disk_usage") as usage:
            directory = Path(root)
            path = directory / "artifact.zip"
            path.write_bytes(body)
            usage.return_value.free = 5
            with self.assertRaisesRegex(ValueError, "temporary storage"):
                builds.unpack(path, {"a.tar", "b.tar"}, "sha256:" + sha(body), directory)
            self.assertEqual(list(directory.iterdir()), [path])

    def test_stale_preview_and_extra_artifact_files(self):
        self.manifest["preview"] = True
        with self.assertRaises(ValueError):
            self.invoke()
        self.site.worker.push.assert_not_called()
        self.manifest["preview"] = False
        self.downloads[2] = packed({"contract.json": b"{}", "../hidden": b"synthetic"})
        self.artifacts[1]["digest"] = "sha256:" + sha(self.downloads[2])
        self.ci = builds.selected(self.github, REV, self.clock)
        with self.assertRaisesRegex(ValueError, "archive files"):
            self.invoke(run=13)
        self.site.worker.load_verified.assert_not_called()
