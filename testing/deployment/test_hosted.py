"""One owner dispatch, four runners and a shared in-memory versioned store."""

from datetime import timedelta
import sys
import time
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT
from test_controller import Ledger
import test_performance

sys.path.insert(0, str(ROOT / "deployment"))
import hosted
from costs import LINES, METERS
from release import CONDITIONS, digest, template

SHA = "a" * 40
ROLES = ("api", "gateway", "web")


class Hosted(unittest.TestCase):
    def setUp(self):
        self.ledger = Ledger()
        self.ledger.s3.list_objects_v2.side_effect = lambda Prefix, **kw: {
            "Contents": [{"Key": Prefix}] if Prefix in self.ledger.rows else []
        }
        self.client = lambda name: self.ledger.s3 if name == "s3" else Mock()
        self.expiry = (hosted.now() + timedelta(minutes=10)).isoformat()
        self.profile = dict(
            account="123456789012",
            bucket="example-test",
            edge="edge",
            configuration="f" * 64,
            policy="policy",
            documents="d" * 64,
            credential_version="rotation",
            locations=["a", "b"],
            expires=self.expiry,
            charges_approved=True,
            prices=dict.fromkeys(LINES, 1),
            allowances=dict.fromkeys(METERS, dict(used=1, projected=2, limit=10)),
        )
        self.before = dict(
            version=8,
            deployment="1" * 64,
            configuration="f" * 64,
            endpoint="test",
            database="2" * 64,
            images=dict.fromkeys(ROLES, "sha256:" + "3" * 64),
            registered={k: f":teawheel.{k}.1" for k in ROLES},
        )
        self.registration = dict(
            ci={"run": "321"},
            images=dict.fromkeys(ROLES, "sha256:" + "4" * 64),
            registered={k: f":teawheel.{k}.2" for k in ROLES},
        )
        for func, value in (
            ("contract", dict(source="5" * 64, input="6" * 64)),
            ("register", self.registration),
            ("inspect_service", self.before),
            ("recovery", "backup"),
            ("replace", None),
            ("builds.selected", None),
            ("compatible", True),
            ("authorize", None),
        ):
            setattr(
                self,
                func.split(".")[-1],
                self.enterContext(patch("hosted." + func, return_value=value)),
            )
        self.gate = self.enterContext(patch("hosted.Gate")).return_value
        self.gate.verify.return_value = "etag"
        self.gate.close.return_value = "closed"
        self.gate.admit.side_effect = self.admit
        runner = self.runner()
        self.store = runner.store
        runner.slots.initialize()
        marker = dict(
            account=self.profile["account"],
            bucket=self.store.bucket,
            edge="edge",
            identity=dict(
                host=hosted.HOST,
                project="teawheel",
                revision="7" * 40,
                service_version=8,
                **{k: self.before[k] for k in ("database", "deployment", "images")},
            ),
            registered=self.before["registered"],
        )
        self.store.write("manual-baseline", marker)
        self.store.write(
            "state",
            dict(
                mode="manual",
                candidate="",
                baseline_version=self.store.read("manual-baseline")[2],
                baseline=digest(marker),
            ),
        )

    def runner(self):
        return hosted.Update(self.client, Mock(), self.profile, SHA, "42")

    def apply(self, stage):
        self.runner().apply(stage)

    def plan(self, ready=True):
        self.apply("register")
        self.key = digest(self.store.read("updates/42/plan")[0])
        if ready:
            self.store.write(
                "observers/" + self.key,
                dict(
                    ready=True, revision=SHA, deployment=self.key, expires=self.expiry
                ),
            )
        self.live = dict(
            self.before,
            version=9,
            deployment=self.key,
            registered=self.registration["registered"],
            images=self.registration["images"],
        )

    def prepare(self, writers=None):
        self.plan()
        self.apply("close")
        self.replace.return_value = self.live

        def observer(store, path, deadline):
            request, _, version = store.read("updates/42/drain")
            return dict(
                request=digest(request),
                version=version,
                observed=request["issued"] + 1,
                database=self.before["database"],
                locations={"a": 503, "b": 503},
                running_jobs=[],
                active_writers=writers or [],
            )

        clock = int(time.time())
        with (
            patch("hosted.receive", side_effect=observer),
            patch("time.time", side_effect=[clock, clock + 2, clock + 3]),
        ):
            self.apply("replace")
        self.inspect_service.return_value = self.live

    def receipts(self, expired=False):
        identity = self.store.read("updates/42/private")[0]["identity"]
        key = digest(identity)
        stamp = hosted.now().isoformat()
        record = template(identity)
        del record["approval"]
        for i, (name, check) in enumerate(record["checks"].items()):
            check.update(
                owner="reviewer",
                evidence=f"ref-{i}",
                timestamp=stamp,
                expires=self.expiry,
                result="pass",
            )
            if name in CONDITIONS.values():
                check.update(applicability="applicable", basis="ref-basis")
            if "observations" in check:
                check["observations"] = dict.fromkeys(check["observations"], "pass")
        measurements = test_performance.Interaction()
        measurements.setUp()
        for burst in measurements.bursts:
            burst["candidate"] = key
        for kind, data in dict(
            verified=record,
            submitted=record,
            bursts=measurements.bursts,
            observations={k: (key, v[1]) for k, v in measurements.proof.items()},
        ).items():
            self.store.write(
                kind + "/" + key,
                dict(
                    scope="host",
                    candidate=key,
                    observed=stamp,
                    expires=stamp if expired else self.expiry,
                    data=data,
                ),
            )

    def admit(self, previous, deployment, etag, endpoint, check, private_check):
        check()
        private_check("test")
        check()
        return "published"

    def test_one_run(self):
        self.prepare()
        self.receipts()
        self.apply("publish")
        state = self.store.read("state")[0]
        self.assertEqual(
            (state["mode"], state["live"], state["revision"]),
            ("public", self.live, SHA),
        )
        self.runner().slots.available("release")
        self.assertEqual(
            hosted.predecessor(self.store, state, self.live, self.profile), SHA
        )
        with self.assertRaises(ValueError):
            self.apply("publish")

    def test_missing_observer_before_downtime(self):
        self.plan(False)
        with (
            patch("hosted.time.monotonic", side_effect=[0, 121]),
            self.assertRaises(TimeoutError),
        ):
            self.apply("close")
        self.gate.close.assert_not_called()
        self.runner().slots.available("release")

    def test_observer_read_denied_is_not_retried(self):
        self.plan()
        with (
            patch.object(self.store, "read", side_effect=PermissionError) as read,
            self.assertRaises(PermissionError),
        ):
            hosted.receive(self.store, "observers/" + self.key, time.monotonic() + 120)
        read.assert_called_once()

    def test_late_observer_receipt(self):
        self.plan()
        key = "observers/" + self.key
        listing = self.ledger.s3.list_objects_v2
        listing.side_effect = [{}, dict(Contents=[dict(Key=self.store.path(key))])]
        with patch("hosted.time.sleep") as sleep:
            self.assertTrue(
                hosted.receive(self.store, key, time.monotonic() + 120)["ready"]
            )
        sleep.assert_called_once_with(2)

    def test_ci_or_backup_changed(self):
        self.plan()
        self.recovery.return_value = "other"
        with self.assertRaises(ValueError):
            self.apply("close")
        self.recovery.return_value = "backup"
        self.selected.side_effect = ValueError
        with self.assertRaises(ValueError):
            self.apply("close")
        self.gate.close.assert_not_called()

    def test_active_writer_blocks(self):
        with self.assertRaises(ValueError):
            self.prepare(["writer"])
        self.replace.assert_not_called()
        self.assert_locked()

    def assert_locked(self):
        self.assertEqual(self.store.read("state")[0]["mode"], "locked")
        with self.assertRaises(ValueError):
            self.runner().slots.available("release")

    def test_timeout_preserves_lock(self):
        self.replace.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.prepare()
        with self.assertRaises(KeyError):
            self.apply("publish")
        self.gate.admit.assert_not_called()
        self.assert_locked()

    def test_expired_evidence(self):
        self.prepare()
        self.receipts(True)
        with self.assertRaises(ValueError):
            self.apply("publish")
        self.assert_locked()

    def test_public_record_conflict_closes_only_acknowledged_version(self):
        self.prepare()
        self.receipts()
        self.store.write("updates/42/public", {})
        with self.assertRaises(ValueError):
            self.apply("publish")
        self.gate.close.assert_called_with(self.key, "published")
        self.assert_locked()

    def test_wrong_predecessor(self):
        self.before["version"] = 7
        with self.assertRaises(ValueError):
            self.apply("register")
        self.register.assert_not_called()


class Owner(unittest.TestCase):
    def test_unauthorized_attempt_and_out_of_order_stage(self):
        reader = Mock()
        repo = dict(
            id=451509933, full_name="Antarus66/TeaTaster", owner=dict(id=7629380)
        )
        owner = dict(type="User", id=7629380)
        stamp = hosted.now().isoformat()
        run = dict(
            repository=repo,
            head_repository=repo,
            head_branch="main",
            run_attempt=1,
            id=42,
            status="in_progress",
            event="workflow_dispatch",
            path=".github/workflows/deploy.yml",
            head_sha=SHA,
            actor=owner,
            triggering_actor=owner,
            display_title="tea release " + SHA,
            created_at=stamp,
        )
        reader.run.return_value = run
        reader.get.return_value = dict(value="true", updated_at=stamp)
        reader.main.return_value = dict(protected=True, sha=SHA)
        reader.trusted_workflows.return_value = True
        reader.jobs.return_value = [
            dict(
                name="register-release / run",
                status="in_progress",
                conclusion=None,
                started_at=stamp,
                run_id=42,
                head_sha=SHA,
                run_attempt=1,
            )
        ]
        hosted.authorize(reader, "42", SHA, "register")
        for change in (
            dict(run_attempt=2),
            dict(triggering_actor=dict(type="User", id=100)),
            dict(head_branch="tag"),
        ):
            with patch.dict(run, change), self.assertRaises(ValueError):
                hosted.authorize(reader, "42", SHA, "register")
        with self.assertRaises(ValueError):
            hosted.authorize(reader, "42", SHA, "replace")
