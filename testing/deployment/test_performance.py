import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from performance import verify, percentile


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
