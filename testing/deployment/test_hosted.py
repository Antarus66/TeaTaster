"""One owner dispatch, four runners and a shared in-memory versioned store."""

import sys
import unittest
from unittest.mock import Mock, call, patch

from fixtures import ROOT
from test_controller import Ledger

sys.path.insert(0, str(ROOT / "deployment"))
import hosted
from release import digest

SHA = "a" * 40
ROLES = ("api", "gateway", "web")


class Hosted(unittest.TestCase):
    def setUp(self):
        self.ledger = Ledger()
        self.client = lambda name: self.ledger.s3 if name == "s3" else Mock()
        self.profile = dict(
            account="123456789012",
            bucket="example-test",
            edge="edge",
            configuration="f" * 64,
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
            ("register", self.registration),
            ("inspect_service", self.before),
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

    def plan(self):
        self.apply("register")
        self.key = digest(self.store.read("updates/42/plan")[0])
        self.live = dict(
            self.before,
            version=9,
            deployment=self.key,
            registered=self.registration["registered"],
            images=self.registration["images"],
        )

    def prepare(self):
        self.plan()
        self.apply("close")
        self.replace.return_value = self.live

        self.apply("replace")
        self.inspect_service.return_value = self.live

    def admit(self, previous, deployment, etag, endpoint, check, restoring=False, *, password_mode):
        self.assertEqual(password_mode, self.before.get("password_mode", "disabled"))
        check()
        return "published"

    def test_publish_checks_inspected_password_mode(self):
        self.before["password_mode"] = "account-mail"
        self.prepare()
        self.apply("publish")
        self.gate.admit.assert_called_once()

    def test_one_run(self):
        self.prepare()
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

    def test_recovery_work_blocks_closure(self):
        self.plan()
        for slot in ("backup", "drill"):
            with self.runner().slots.hold(slot, "43"):
                with self.assertRaisesRegex(ValueError, "Maintenance busy"):
                    self.apply("close")
                self.runner().slots.available("release")
        self.gate.close.assert_not_called()

    def test_ci_changed(self):
        self.plan()
        self.selected.side_effect = ValueError
        with self.assertRaises(ValueError):
            self.apply("close")
        self.gate.close.assert_not_called()

    def assert_locked(self):
        self.assertEqual(self.store.read("state")[0]["mode"], "locked")
        with self.assertRaises(ValueError):
            self.runner().slots.available("release")

    def test_wait_rechecks_ownership_without_probing_the_gate(self):
        self.plan()
        self.apply("close")
        self.gate.verify.reset_mock()

        def lose_lock(*args, fenced, locked, **kwargs):
            fenced()
            locked()
            state, etag, _ = self.store.read("state")
            self.store.write("state", dict(state, run="43"), etag=etag)
            locked()
            self.fail("Continued after the release lock changed")

        self.replace.side_effect = lose_lock
        with self.assertRaises(ValueError):
            self.apply("replace")
        self.gate.verify.assert_called_once_with("closed", self.before["deployment"], "closed")
        with self.assertRaises(KeyError):
            self.store.read("updates/42/private")
        self.gate.admit.assert_not_called()

    def test_rollback_checks_same_recovered_gate_at_both_boundaries(self):
        self.prepare()
        self.gate.verify.reset_mock()
        self.gate.verify.side_effect = [ValueError(), "candidate-tag", "candidate-tag", ValueError()]

        def rollback(*args, fenced, locked, **kwargs):
            fenced()
            locked()
            locked()
            fenced()
            return dict(self.before, version=10)

        self.replace.side_effect = rollback
        with self.assertRaises(ValueError):
            self.apply("restore")
        self.assertEqual(self.gate.verify.call_args_list, [
            call("closed", self.before["deployment"], "closed"),
            call("closed", self.key),
            call("closed", self.key, "candidate-tag"),
            call("closed", self.key, "candidate-tag"),
        ])
        self.gate.admit.assert_not_called()
        self.assert_locked()

    def test_timeout_preserves_lock(self):
        self.replace.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.prepare()
        with self.assertRaises(KeyError):
            self.apply("publish")
        self.gate.admit.assert_not_called()
        self.assert_locked()

    def test_smoke_failure_restores_exact_images_and_previous_revision(self):
        self.prepare()
        self.gate.admit.side_effect = ValueError
        with self.assertRaises(ValueError):
            self.apply("publish")
        self.assert_locked()
        restored = dict(self.before, version=10)
        self.replace.return_value = restored
        self.apply("restore")
        self.assertEqual(
            self.replace.call_args.args[2:5],
            (self.live, self.before, self.before["deployment"]),
        )
        self.assert_locked()
        self.inspect_service.return_value = restored
        self.gate.admit.side_effect = self.admit
        self.apply("reopen")
        state = self.store.read("state")[0]
        self.assertTrue(state["rollback"])
        self.assertEqual(state["live"], restored)
        self.assertEqual(state["revision"], "7" * 40)
        self.runner().slots.available("release")

    def test_failed_replace_with_previous_active(self):
        self.plan()
        self.apply("close")
        self.gate.verify.reset_mock()
        self.apply("restore")
        self.gate.verify.assert_called_with("closed", self.before["deployment"], "etag")
        self.apply("reopen")
        self.replace.assert_not_called()
        self.assertEqual(self.store.read("state")[0]["live"], self.before)

    def test_unrelated_version_blocks_reversal(self):
        self.prepare()
        self.inspect_service.return_value = dict(self.live, version=12)
        for stage in ("restore", "reopen"):
            with self.assertRaises(ValueError):
                self.apply(stage)
        self.assert_locked()
        self.gate.admit.assert_not_called()

    def test_reversal_smoke_failure_keeps_lock(self):
        self.prepare()
        self.inspect_service.return_value = dict(self.before, version=10)
        self.gate.admit.side_effect = ValueError
        with self.assertRaises(ValueError):
            self.apply("reopen")
        self.assert_locked()

    def test_public_record_conflict_closes_only_acknowledged_version(self):
        self.prepare()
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
