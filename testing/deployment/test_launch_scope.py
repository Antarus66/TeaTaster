"""Reviewed scope by original requirement ID, independent of archived plans."""

import re
import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from release import CHECKS, CONDITIONS

# Each destination names the protected evidence row for all listed IDs.
REQUIRED = {
    "identity": "1.1 1.2 1.3 1.4 1.5 1.6",
    "rights": "2.1 2.2 2.6 2.7 13.7",
    "documents": "2.3 2.4 3.1 3.3 3.4 3.5 3.6 3.7 3.8 3.9 3.10 3.11 3.12 5.11 13.4",
    "terms": "4.1 4.2 4.3 4.4 4.5 4.6 4.8 4.9 13.5 13.6 14.3",
    "storage": "5.1 5.2 5.3 5.4 5.8 5.9 5.10",
    "account": "6.1 6.2 6.3 6.4 6.5 6.6 6.7 6.8 6.9 6.10 6.11 6.12 6.13 14.1",
    "retention": "7.1 7.2 7.4 7.5 7.9 12.1 12.3 14.4",
    "sharing": "8.1 8.2 8.3 8.4 8.5 8.6 8.7 8.8 8.9 8.11 8.12 8.13 8.15 14.5",
    "staging-provider-policy": "9.1 9.2 9.3 9.4 9.8 9.9 9.10",
    "staging-tls-redirect-hsts": "10.1 11.1",
    "staging-session-csrf": "10.2 10.3",
    "staging-browser-policy": "10.4",
    "staging-private-origins": "10.5 10.6 11.12",
    "staging-staff-mfa-recovery": "10.7 10.8",
    "staging-limits": "10.9",
    "runtime-grants": "10.10",
    "secret-scan": "10.11 10.16",
    "staging-private-data": "8.10 10.12 10.13 10.14 14.2",
    "dependency-audit": "10.15",
    "regression-tests": "10.17 11.11",
    "preflight-and-isolation": "11.2",
    "staging-backup": "7.7 11.3 11.4",
    "restore-and-rollback": "7.8 11.5 11.10 14.14",
    "readiness": "11.7",
    "staging-alert-delivery": "11.9",
    "free-service": "13.1 13.2 13.3",
    "strict-api": "14.6 14.7 14.8",
    "stories-and-journeys": "14.9 14.10 14.11 14.12 14.13",
}
DECLINED = set("2.8 2.9 7.3 11.6 11.8 12.2 12.4 12.5 12.6 12.7 12.8 12.9 12.10".split())


class ScopeTests(unittest.TestCase):
    def test_all_approved_rows_have_one_source_and_declined_rows_have_none(self):
        matrix = ROOT / "openspec/changes/verify-public-launch-readiness/coverage.md"
        rows = re.findall(r"^(\d+\.\d+) \| [^|]+ \| (\w+) \|", matrix.read_text(), re.M)
        self.assertEqual(len(rows), 154)
        self.assertEqual(len(dict(rows)), len(rows))
        mapped = [key for group in REQUIRED.values() for key in group.split()]
        self.assertCountEqual(
            mapped, [key for key, state in rows if state in ("Include", "Verify")]
        )
        self.assertEqual(
            set(CONDITIONS), {key for key, state in rows if state == "Conditional"}
        )
        self.assertEqual(DECLINED, {key for key, state in rows if state == "Declined"})
        self.assertFalse(DECLINED.intersection(mapped))
        self.assertTrue(set(REQUIRED) | set(CONDITIONS.values()) <= set(CHECKS))
