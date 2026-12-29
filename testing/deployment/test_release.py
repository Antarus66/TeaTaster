from copy import deepcopy
import sys
import unittest

from fixtures import ROOT
sys.path.insert(0, str(ROOT / "deployment"))
from release import CONTROLS, hardening_decision as decision, hardening_template as template


class Release(unittest.TestCase):
    def setUp(self):
        self.identity = {"revision": "example", "configuration": "current", "policy": "v1",
                         "csp_mode": "report-only", "csp_policy_version": "fixture"}
        self.record = template(self.identity)
        for row in self.record["checks"].values():
            if "observations" in row:
                row["observations"] = dict.fromkeys(row["observations"], "pass")
            row.update(owner="tester", timestamp="2025-01-01T10:00:00Z",
                       evidence="private-test-record", result="pass")

    def decide(self):
        return decision(self.identity, self.record)

    def test_operator(self):
        self.assertIn("Eligible", self.decide())
        approval = self.record["approval"]
        approval.update(owner="operator", timestamp="2025-01-01T09:00:00Z",
                        evidence="ticket", result="approved")
        self.assertIn("Eligible", self.decide())
        approval["timestamp"] = "2025-01-01T11:00:00Z"
        self.assertEqual(self.decide(), "Approved")
        for key in self.identity:
            self.assertIn("Blocked", decision(self.identity | {key: "changed"}, self.record))

    def test_provider_evidence_cannot_be_substituted(self):
        checks = self.record["checks"]
        for provider in ("github", "google", "facebook"):
            key = "staging-" + provider
            record = deepcopy(self.record)
            del record["checks"][key]["observations"]
            self.assertEqual(decision(self.identity, record), "Blocked by " + key)
        checks["staging-google"]["observations"] = checks["staging-github"]["observations"]
        self.assertEqual(self.decide(), "Blocked by staging-google")

    def test_blockers(self):
        for name in CONTROLS:
            for field, value in [("owner", ""), ("timestamp", "invalid"), ("result", "failed"),
                                 ("candidate", "old"), ("evidence", None)]:
                record = deepcopy(self.record)
                record["checks"][name][field] = value
                self.assertEqual(decision(self.identity, record), "Blocked by " + name)
            record = deepcopy(self.record)
            del record["checks"][name]
            self.assertEqual(decision(self.identity, record), "Blocked by " + name)
