"""Exercise the release CLI with private, synthetic rollback candidates only."""

from contextlib import redirect_stdout
from datetime import UTC, datetime, timedelta
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import release


def build(version):
    """Model compatible v2 bundles with a common document set and API input."""
    backend = "sha256:" + release.digest(["api", version])
    return dict(
        revision=version * 40,
        source=release.digest(["source", version]),
        input=release.digest("v2"),
        documents=release.digest("notices"),
        images=dict(
            api=backend, migrate=backend, provision=backend,
            db="sha256:" + release.digest("postgres"),
            web="sha256:" + release.digest(["web", version]),
            gateway="sha256:" + release.digest(["gateway", version]),
        ),
    )


def private_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value))
    path.chmod(0o600)


class RollbackTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name).resolve()
        private_json(self.folder / "config.json", dict(
            PUBLIC_ORIGIN="https://tea.example.test", CSP_MODE="enforce",
        ))
        for name in ("TLS_CERT", "STAFF_CA"):
            (self.folder / name).write_bytes(b"fixture")
        self.before = build("a")
        self.upgrade = build("b")
        self.running = self.before
        self.project = "tea-release-isolated"
        self.rollback = release.digest(build("c"))
        self.failed = None
        self.now = datetime.now(UTC)
        stack = self.enterContext(patch("release.Deployment", autospec=True)).return_value
        stack.env = {}
        stack.run.side_effect = self.compose
        self.addCleanup(stack.restore.assert_not_called)
        self.enterContext(patch("release.subprocess.check_output", self.inspect))
        # Neither preparation nor an approval may invoke a deployment or traffic switch.
        self.enterContext(patch("release.subprocess.run", side_effect=AssertionError))

    def compose(self, *args, **kwargs):
        if args == ("config", "--hash", "*"):
            output = "\n".join(f"{key} hash-{key}" for key in self.running["images"])
        elif args[:3] == ("ps", "--all", "-q"):
            output = args[-1].encode()
        elif args == ("exec", "-T", "api", "python", "-m", "config.probe"):
            if self.failed == "probe":
                raise subprocess.CalledProcessError(1, args, stderr=b"private")
            output = b""
        elif args == ("exec", "-T", "gateway", "cat", "/etc/nginx/browser.conf"):
            policy = (ROOT / "deployment/gateway/browser.conf").read_bytes()
            output = policy.replace(b"Content-Security-Policy-Report-Only ",
                                    b"Content-Security-Policy ")
        else:
            self.fail(f"Unexpected Compose action {args[0]}")
        return subprocess.CompletedProcess(args, 0, stdout=output)

    def inspect(self, args, **kwargs):
        if args[:2] == ["docker", "inspect"]:
            service = args[-1]
            state = "exited 0" if service in ("provision", "migrate") else "running 0 healthy"
            if service == self.failed:
                state = "exited 1" if service == "migrate" else "running 0 unhealthy"
            return f"{self.running['images'][service]} hash-{service} {state}"
        if args == ["git", "rev-parse", "HEAD"]:
            return self.running["revision"]
        if args == ["git", "status", "--porcelain"]:
            return b""
        if args[:2] == ["node", "--input-type=module"]:
            return json.dumps({key: self.running[key] for key in ("revision", "source", "input")})
        self.fail(f"Unexpected inspection {args[0]}")

    def cli(self, record=None, *, status=None):
        private_json(self.folder / "launch.json", dict(
            rollback=self.rollback, documents=self.running["documents"],
        ))
        action = "template" if record is None else "check"
        argv = ["release.py", str(self.folder), self.project, "policy-2", "rotation-3", action]
        body = record if isinstance(record, str) else json.dumps(record)
        with (
            patch.object(sys, "argv", argv),
            patch.object(sys, "stdin", StringIO(body)),
            redirect_stdout(StringIO()) as output,
        ):
            if status is None:
                release.main()
                return json.loads(output.getvalue())
            with self.assertRaises(SystemExit) as stopped:
                release.main()
            self.assertEqual(stopped.exception.code, status)
            return output.getvalue().strip()

    def assert_rejected(self, record=None):
        output = self.cli(record, status="Blocked by invalid candidate or checklist")
        self.assertEqual(output, "")

    def receipts(self, identity):
        record = release.template(identity)
        checked = (self.now - timedelta(minutes=2)).isoformat()
        expires = (self.now + timedelta(minutes=10)).isoformat()
        for name, row in record["checks"].items():
            row.update(owner="reviewer", evidence="ref-" + name,
                       timestamp=checked, expires=expires, result="pass")
            if "observations" in row:
                row["observations"] = dict.fromkeys(row["observations"], "pass")
            if "applicability" in row:
                row.update(applicability="applicable", basis="ref-reviewed")
        record["approval"].update(
            result="approved", owner="operator", evidence="ref-owner", expires=expires,
            timestamp=(self.now - timedelta(minutes=1)).isoformat(),
        )
        return record

    def evidence(self, identity):
        return self.folder / "evidence" / release.digest(identity)

    def test_duplicate_operation_in_submission_or_receipt_blocks_release(self):
        identity = self.cli()["candidate"]
        directory = self.evidence(identity)
        submission = self.receipts(identity)
        checks = directory / "checks.json"
        private_json(checks, submission["checks"])
        private_json(directory / "approval.json", submission["approval"])
        self.assertEqual(self.cli(submission, status=0), "Approved")

        def duplicate(text):
            key = '"POST /api/v2/account/terms/dismissals/": '
            self.assertEqual(text.count(key), 1)
            return text.replace(key, key + '"failed", ' + key)

        self.assert_rejected(duplicate(json.dumps(submission)))
        checks.write_text(duplicate(checks.read_text()))
        self.assert_rejected(submission)

    def test_return_to_prior_images_requires_fresh_checks_and_later_authorization(self):
        self.project = "tea-release-original"
        original = self.cli()["candidate"]
        approved = self.receipts(original)
        stored = self.receipts(original)
        private_json(self.evidence(original) / "checks.json", stored["checks"])
        private_json(self.evidence(original) / "approval.json", stored["approval"])
        self.assertEqual(self.cli(approved, status=0), "Approved")

        self.running = self.upgrade
        self.rollback = release.digest(self.before)
        upgrade = self.cli()["candidate"]
        self.assertNotEqual(upgrade["images"], original["images"])
        self.failed = "probe"
        self.assert_rejected(approved)

        # A separate, reconciled copy uses the previous bundle as a unit.
        self.failed = None
        self.project = "tea-release-isolated"
        self.running = self.before
        self.rollback = original["rollback"]
        pending = self.cli()
        current = pending["candidate"]
        manifest = {key: current[key] for key in ("revision", "images", "documents", "source")}
        manifest["input"] = current["input_digest"]
        self.assertEqual(release.digest(manifest), upgrade["rollback"])
        self.assertNotEqual(release.digest(current), release.digest(original))
        self.assert_rejected(approved)

        directory = self.evidence(current)
        private_json(directory / "checks.json", stored["checks"])
        private_json(directory / "approval.json", stored["approval"])
        self.assertEqual(self.cli(approved, status=1), "Blocked by candidate mismatch")
        self.assertIn("restore-and-rollback", self.cli(approved | {"candidate": current}, status=1))

        verified = self.receipts(current)
        submission = self.receipts(current)
        private_json(directory / "checks.json", verified["checks"])
        closed = "Eligible for operator approval. Public rollout remains blocked."
        self.assertEqual(self.cli(submission, status=1), closed)
        authority = directory / "approval.json"
        authority.unlink()
        self.assertEqual(self.cli(submission, status=1), closed)
        approval = verified["approval"]
        checked = verified["checks"]["restore-and-rollback"]["timestamp"]
        premature = approval | {"timestamp": checked}
        private_json(authority, premature)
        self.assertEqual(self.cli(submission | {"approval": premature}, status=1), closed)
        expired = approval | {"expires": self.now.isoformat()}
        private_json(authority, expired)
        self.assertEqual(self.cli(submission | {"approval": expired}, status=1), closed)
        private_json(authority, approval)
        self.assertEqual(self.cli(submission | {"approval": pending["approval"]}, status=1), closed)
        self.assertEqual(self.cli(submission, status=0), "Approved")

        # A changed fallback or mixed web image invalidates the approval.
        self.rollback = release.digest(self.upgrade)
        self.assert_rejected(submission)
        self.rollback = current["rollback"]
        mixed = self.before["images"] | {"web": self.upgrade["images"]["web"]}
        self.running = self.before | {"images": mixed}
        self.assert_rejected(submission)

    def test_invalid_recovery_evidence_blocks_even_with_matching_approval(self):
        identity = self.cli()["candidate"]
        directory = self.evidence(identity)
        private_json(directory / "approval.json", self.receipts(identity)["approval"])
        for control, observation in (
            ("restore-and-rollback", "empty-target"),
            ("restore-and-rollback", "reconciliation"),
            ("restore-and-rollback", "sessions"),
            ("restore-and-rollback", "grants"),
            ("restore-and-rollback", "rollback"),
            ("readiness", None),
            ("strict-api", "GET /api/v2/account/export/"),
        ):
            with self.subTest(control=control, observation=observation):
                submission = self.receipts(identity)
                reviewed = self.receipts(identity)
                row = reviewed["checks"][control]
                if observation:
                    row["observations"][observation] = "failed"
                else:
                    row["result"] = "failed"
                private_json(directory / "checks.json", reviewed["checks"])
                for record in (submission, reviewed):
                    self.assertIn("Blocked by " + control, self.cli(record, status=1))

    def test_missing_expired_or_local_recovery_receipt_cannot_be_substituted(self):
        identity = self.cli()["candidate"]
        directory = self.evidence(identity)
        submission = self.receipts(identity)
        private_json(directory / "approval.json", self.receipts(identity)["approval"])
        for invalid in ("missing", "expired", "local"):
            with self.subTest(invalid=invalid):
                checks = self.receipts(identity)["checks"]
                row = checks["restore-and-rollback"]
                if invalid == "missing":
                    del checks["restore-and-rollback"]
                elif invalid == "expired":
                    row["expires"] = self.now.isoformat()
                else:
                    row["scope"] = "local"
                private_json(directory / "checks.json", checks)
                for record in (submission, submission | {"checks": checks}):
                    self.assertEqual(self.cli(record, status=1), "Blocked by restore-and-rollback")

    def test_failed_setup_or_health_never_produces_a_template(self):
        for failure in ("migrate", "db", "api", "gateway", "probe"):
            with self.subTest(failure=failure):
                self.failed = failure
                self.assert_rejected()
        self.failed = None
        images = self.before["images"] | {"migrate": self.upgrade["images"]["migrate"]}
        self.running = self.before | {"images": images}
        self.assert_rejected()
