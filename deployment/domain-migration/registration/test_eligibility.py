from datetime import datetime
import unittest

from eligibility import blockers, CHECKS


NS = [f"ns-{i}.awsdns-01.{suffix}." for i, suffix in enumerate(("com", "org", "net", "co.uk"), 1)]
MIDNIGHT = datetime.fromisoformat("2027-02-26T23:00:00+00:00")


def snapshot(**changes):
    return {
        "domain": "teawheel.com", "registered": "2026-12-28T14:12:04+00:00",
        "expires": "2027-12-28T14:12:04+00:00", "operation": "none",
        "assigned_ns": NS, "serving_ns": [s.upper()[:-1] for s in reversed(NS)],
        **dict.fromkeys(CHECKS, True), **changes,
    }


class PreflightTest(unittest.TestCase):
    def test_prague_boundary_after_sixty_days(self):
        self.assertTrue(blockers(snapshot(), datetime.fromisoformat("2027-02-26T22:59:59+00:00")))
        self.assertFalse(blockers(snapshot(), MIDNIGHT))

    def test_never_duplicate_an_attempt(self):
        for state in ("unknown", "submitting", "pending", "failed", "completed", None):
            with self.subTest(state=state):
                self.assertTrue(blockers(snapshot(operation=state), MIDNIGHT))

    def test_contact_and_other_gates_require_positive_evidence(self):
        for key in CHECKS:
            with self.subTest(key=key):
                for value in (False, None, "true"):
                    self.assertIn(key, blockers(snapshot(**{key: value}), MIDNIGHT))
                data = snapshot()
                del data[key]
                self.assertIn(key, blockers(data, MIDNIGHT))

    def test_delegation_and_registration_drift(self):
        self.assertTrue(blockers(snapshot(serving_ns=NS[:3] + ["ns-5.awsdns-03.co.uk"]), MIDNIGHT))
        with self.assertRaises(ValueError):
            blockers(snapshot(serving_ns=[NS[0]] * 4), MIDNIGHT)
        self.assertTrue(blockers(snapshot(registered="2027-02-01T00:00:00+00:00"), MIDNIGHT))
        self.assertTrue(blockers(snapshot(expires="2027-02-24T00:00:00+00:00"), MIDNIGHT))
