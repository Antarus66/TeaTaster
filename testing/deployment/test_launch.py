"""Denial fixtures. A generated record never authenticates its own results."""

from copy import deepcopy
from datetime import datetime, timedelta, timezone
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from release import (
    CHECKS,
    CONDITIONS,
    CONTROLS,
    STAGING,
    STRICT_CASES,
    _compose_launch,
    _trusted,
    decision,
    digest,
    launch_identity,
    template,
)


class LaunchTests(unittest.TestCase):
    def setUp(self):
        image = "sha256:" + "a" * 64
        self.base = dict(
            revision="b" * 40,
            configuration="c" * 64,
            policy="policy-2",
            project="tea-release-check",
            credential_version="rotation-7",
            csp_mode="enforce",
            csp_policy_version="d" * 64,
            images=dict.fromkeys(
                ("api", "web", "gateway", "provision", "migrate"), image
            ),
        )
        self.identity = launch_identity(
            self.base,
            host="tea.example.test",
            documents="e" * 64,
            rollback="f" * 64,
            source="1" * 64,
            input_digest="2" * 64,
        )
        self.now = datetime.now(timezone.utc)
        self.time = lambda minutes: (self.now + timedelta(minutes=minutes)).isoformat()
        self.record = template(self.identity)
        self.rows = self.record["checks"]
        for index, (name, row) in enumerate(self.rows.items()):
            row.update(
                owner="reviewer",
                evidence=f"ref-{index}",
                timestamp=self.time(-2),
                expires=self.time(10),
                result="pass",
            )
            if name in CONDITIONS.values():
                row.update(applicability="applicable", basis=f"ref-basis-{index}")
            if "observations" in row:
                row["observations"] = dict.fromkeys(row["observations"], "pass")
        self.record["approval"].update(
            owner="operator",
            timestamp=self.time(-1),
            evidence="ref-authority",
            expires=self.time(10),
            result="approved",
        )
        self.trusted = deepcopy(self.record)

    def verify(self, record):
        return decision(self.identity, record, verified=deepcopy(record), now=self.now)

    def test_owner_approval_is_a_separate_later_action(self):
        self.assertIn("Blocked", decision(self.identity, self.record))
        self.assertIn(
            "Blocked", decision(self.identity, self.record, verified=self.record)
        )
        pending = template(self.identity)["approval"]
        unapproved = deepcopy(self.record)
        unapproved["approval"] = pending
        for submission in (unapproved, self.record):
            with patch("release.subprocess.run") as runner:
                status = decision(
                    self.identity, submission, verified=deepcopy(unapproved)
                )
                self.assertIn("Eligible", status)
                runner.assert_not_called()
        for result, minute in (
            ("prepared", -1),
            ("approved", -3),
            ("approved", -2),
            ("approved", 1),
            ("pending", -1),
        ):
            with self.subTest(result=result, minute=minute):
                copy = deepcopy(self.record)
                copy["approval"].update(result=result, timestamp=self.time(minute))
                self.assertNotEqual(self.verify(copy), "Approved")
        self.assertEqual(self.verify(self.record), "Approved")

    def test_no_standalone_or_local_approval_bypass(self):
        self.assertIn(
            "Blocked", decision(self.base, template(self.base), verified=self.trusted)
        )
        self.assertLessEqual(set(CONTROLS), set(CHECKS))
        for key in self.identity:
            changed = deepcopy(self.identity)
            del changed[key]
            self.assertIn(
                "Blocked", decision(changed, self.record, verified=self.trusted)
            )
        for name in CHECKS:
            item = deepcopy(self.record)
            del item["checks"][name]
            self.assertIn(name, self.verify(item))
        for name in set(STAGING) | {k for k in CONTROLS if k.startswith("staging-")}:
            item = deepcopy(self.record)
            item["checks"][name]["scope"] = "local"
            self.assertIn(name, self.verify(item))

    def test_authentication_evidence_tracks_the_reviewed_production_state(self):
        enabled = {
            "authorization", "token-exchange", "callback", "retry", "cancellation",
            "invalid-state-denied", "repeat-login", "safe-return", "logout",
        }
        disabled = {
            "sign-in-hidden", "login-post-denied", "callback-get-denied",
            "no-token-exchange", "credentials-absent",
        }
        for provider in ("github", "facebook", "google"):
            name = "staging-" + provider
            expected, wrong = (enabled, disabled) if provider == "github" else (disabled, enabled)
            self.assertEqual(set(self.rows[name]["observations"]), expected)
            item = deepcopy(self.record)
            item["checks"][name]["observations"] = dict.fromkeys(wrong, "pass")
            self.assertIn(name, self.verify(item))
            del item["checks"][name]["observations"]
            self.assertIn(name, self.verify(item))

    def test_candidate_drift_cannot_reuse_old_evidence(self):
        for key, value in self.identity.items():
            copy = deepcopy(self.identity)
            if key == "images":
                copy["images"]["gateway"] = "sha256:" + "b" * 64
            elif key == "host":
                copy[key] = "other.example.test"
            else:
                copy[key] = "3" * len(value)
            record = self.record | {"candidate": copy}
            self.assertIn("Blocked", decision(copy, record, verified=deepcopy(record)))
        for key in ("api", "web", "gateway", "migrate", "provision"):
            changed = deepcopy(self.identity)
            changed["images"][key] = "latest"
            self.assertIn(
                "Blocked", decision(changed, self.record, verified=self.trusted)
            )

    def test_independent_checks_and_redacted_errors(self):
        self.rows["staging-github"]["owner"] = "forged"
        self.assertIn(
            "Blocked", decision(self.identity, self.record, verified=self.trusted)
        )
        for field, value in (
            ("owner", ""),
            ("timestamp", self.time(1)),
            ("timestamp", "no-zone"),
            ("expires", self.time(0)),
            ("expires", self.time(-1)),
            ("expires", None),
            ("candidate", "unknown"),
            ("detail", "private"),
            ("evidence", "token=private"),
            ("result", "inapplicable"),
        ):
            item = deepcopy(self.record)
            item["checks"]["staging-google"][field] = value
            result = self.verify(item)
            self.assertIn("staging-google", result)
            self.assertNotIn("private", result)
        self.rows["private-diagnostics"] = {}
        self.assertEqual(self.verify(self.record), "Blocked by unknown controls")

    def test_conditional_duties_need_a_supported_disposition(self):
        for name in CONDITIONS.values():
            item = deepcopy(self.record)
            row = item["checks"][name]
            row.update(applicability="unresolved")
            self.assertIn(name, self.verify(item))
            row.update(applicability="inapplicable", result="inapplicable", basis="")
            self.assertIn(name, self.verify(item))
            row.update(basis="ref-disposition")
            self.assertEqual(self.verify(item), "Approved")
            self.assertIn(name, decision(self.identity, item, verified=self.trusted))

    def test_strict_operations_match_the_generated_contract(self):
        # The JS inventory independently checks this same contract against
        # the reviewed mappings, type declarations and successful live cases.
        program = """
            import {operations} from './src/shared/http/validation/validators.mjs';
            const routes = operations.map(({method, path}) => method + ' ' + path);
            console.log(JSON.stringify([...new Set(routes)]));
        """
        generated = subprocess.check_output(
            ["node", "--input-type=module", "-e", program], cwd=ROOT / "frontend"
        )
        routes = [case for case in STRICT_CASES if " /api/" in case]
        self.assertCountEqual(routes, json.loads(generated))

    def test_acceptance_and_other_methods_cannot_replace_dismissal(self):
        dismissal = "POST /api/v2/account/terms/dismissals/"
        cases = self.rows["strict-api"]["observations"]
        self.assertEqual(cases["POST /api/v2/account/terms/"], "pass")
        del cases[dismissal]
        self.assertIn(dismissal, self.verify(self.record))
        cases["GET /api/v2/account/terms/dismissals/"] = "pass"
        self.assertIn(dismissal, self.verify(self.record))

    def test_strict_evidence_cannot_cross_revisions_or_generated_inputs(self):
        for key, value in (("revision", "a" * 40), ("input_digest", "a" * 64)):
            with self.subTest(key=key):
                stale = self.identity | {key: value}
                self.rows["strict-api"]["candidate"] = digest(stale)
                self.assertEqual(self.verify(self.record), "Blocked by strict-api")

    def test_every_security_denial_and_strict_case_is_mandatory(self):
        for name, row in self.rows.items():
            for case in row.get("observations", {}):
                with self.subTest(name=name, case=case):
                    item = deepcopy(self.record)
                    item["checks"][name]["observations"][case] = "failed"
                    self.assertIn(name, self.verify(item))
                    if name == "strict-api":
                        self.assertIn(case, self.verify(item))
                    del item["checks"][name]["observations"][case]
                    self.assertIn(name, self.verify(item))
        candidate = self.identity | {"csp_mode": "report-only"}
        self.assertIn(
            "staging-browser-policy",
            decision(candidate, self.record, verified=self.trusted),
        )

    def test_alert_receipts_are_distinct_and_restricted(self):
        security = self.rows["staging-security-alert"]
        availability = self.rows["staging-availability-alert"]
        availability["evidence"] = security["evidence"]
        self.assertIn("duplicate alert", self.verify(self.record))
        security["observations"]["restricted-destination"] = "failed"
        self.assertIn("staging-security-alert", self.verify(self.record))

    def test_compose_uses_protected_checks_and_separate_approval(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory).resolve()
            path = folder / "evidence" / digest(self.identity)
            path.mkdir(parents=True)
            receipts = path / "checks.json"
            receipts.write_text(json.dumps(self.rows))
            receipts.chmod(0o644)
            with self.assertRaises(ValueError):
                _trusted(folder, self.identity)
            receipts.chmod(0o600)
            evidence = _trusted(folder, self.identity)
            self.assertIn(
                "Eligible", decision(self.identity, self.record, verified=evidence)
            )
            owner = path / "approval.json"
            owner.write_text(json.dumps(self.record["approval"]))
            owner.chmod(0o600)
            evidence = _trusted(folder, self.identity)
            self.assertEqual(
                decision(self.identity, self.record, verified=evidence), "Approved"
            )
            owner.unlink()
            owner.symlink_to(receipts)
            with self.assertRaises(ValueError):
                _trusted(folder, self.identity)

    def test_receiver_exports_match_two_different_restricted_deliveries(self):
        from alert_receipts import verify

        received = [
            dict(
                candidate=digest(self.identity),
                event=kind,
                evidence=self.rows[f"staging-{kind}-alert"]["evidence"],
                received=self.time(-2),
                destination="ref-oncall",
                restricted=True,
            )
            for kind in ("security", "availability")
        ]
        self.assertTrue(verify(self.record, "ref-oncall", received))
        self.assertFalse(verify(self.record, "ref-oncall", received[:1]))
        self.assertFalse(verify(self.record, "ref-oncall", received[:1] * 2))
        for change in (
            {"event": "application-error"},
            {"restricted": False},
            {"restricted": 1},
            {"candidate": "other"},
            {"destination": "ref-foreign"},
            {"payload": "private"},
            {"received": self.time(-5)},
        ):
            self.assertFalse(
                verify(self.record, "ref-oncall", [received[0] | change, received[1]])
            )

    @patch("release.subprocess.check_output")
    def test_compose_compares_clean_checkout_and_launch_manifest(self, command):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory).resolve()
            (folder / "config.json").write_text(
                json.dumps(
                    {
                        "PUBLIC_ORIGIN": "https://" + self.identity["host"],
                    }
                )
            )
            manifest = folder / "launch.json"
            with self.assertRaises(ValueError):
                _compose_launch(folder, self.base)
            manifest.write_text(
                json.dumps(
                    {key: self.identity[key] for key in ("documents", "rollback")}
                )
            )
            manifest.chmod(0o600)
            evidence = dict(
                revision=self.base["revision"],
                source=self.identity["source"],
                input=self.identity["input_digest"],
            )
            command.side_effect = [b"", json.dumps(evidence)]
            self.assertEqual(_compose_launch(folder, self.base), self.identity)
            command.side_effect = [b"changed"]
            with self.assertRaisesRegex(ValueError, "unclean"):
                _compose_launch(folder, self.base)
            command.side_effect = [b"", json.dumps(evidence | {"revision": "other"})]
            with self.assertRaisesRegex(ValueError, "drift"):
                _compose_launch(folder, self.base)
