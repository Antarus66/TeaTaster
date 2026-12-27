import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from performance import verify, percentile, PerformanceFailure, GROUPS


class Interaction(unittest.TestCase):
    def setUp(self):
        self.bursts = []
        self.proof = {}
        for device in ("desktop", "phone"):
            for state in ("awake", "suspended"):
                for _ in range(4):
                    run = f"{len(self.bursts):032x}"
                    self.proof[run] = ("candidate", state)
                    self.bursts.append(
                        dict(
                            candidate="candidate",
                            run=run,
                            device=device,
                            state=state,
                            browser="chromium",
                            region="eu",
                            visits=[
                                dict(
                                    response=100,
                                    visible=1000,
                                    selection=2500,
                                    selected=True,
                                    errors=[],
                                )
                                for _ in range(5)
                            ],
                        )
                    )

    def test_exact_limit(self):
        self.assertEqual(len(verify("candidate", self.bursts, self.proof)), 4)
        self.assertEqual(percentile([2900] * 5 + [2499] * 15), 2499)
        for block in self.bursts[-2:]:
            for visit in block["visits"]:
                visit["selection"] = 2500.01
        with self.assertRaises(ValueError):
            verify("candidate", self.bursts, self.proof)

    def test_no_lost_or_failed_visits(self):
        for bad in (self.bursts[:-1], self.bursts + self.bursts[:1]):
            with self.assertRaises(ValueError):
                verify("candidate", bad, self.proof)
        with self.assertRaises(ValueError):
            verify("candidate", self.bursts, {})
        self.bursts[0]["visits"][1]["errors"].append("timeout")
        with self.assertRaises(ValueError):
            verify("candidate", self.bursts, self.proof)

    def test_owner_gets_the_failing_group_without_request_details(self):
        for i, group in enumerate(GROUPS):
            with self.assertRaises(PerformanceFailure) as missing:
                verify(
                    "candidate",
                    self.bursts[: i * 4] + self.bursts[i * 4 + 1 :],
                    self.proof,
                )
            self.assertEqual(missing.exception.group, group)
            self.assertIsNone(missing.exception.measured)
            for burst in self.bursts[i * 4 : i * 4 + 4]:
                for visit in burst["visits"]:
                    visit["selection"] = 2600
            with self.assertRaises(PerformanceFailure) as slow:
                verify("candidate", self.bursts, self.proof)
            self.assertEqual(
                (slow.exception.group, slow.exception.measured), (group, 2600)
            )
            for burst in self.bursts[i * 4 : i * 4 + 4]:
                for visit in burst["visits"]:
                    visit["selection"] = 2500
