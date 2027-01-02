"""Exercise reservations across processes and load changes."""

import multiprocessing
from pathlib import Path
import tempfile
import unittest

from budget import Budget
from contracts import Reservation
from sensors import AdaptiveLimits, PROFILES, Sample, select


def claim(run, job="work", slots=1, resources=()):
    return Reservation(run, job, 100, "start-100", slots, resources)


def contender(directory, run, start, results):
    budget = Budget(directory)
    start.wait()
    results.put(
        budget.request(claim(run, resources=("image:abc",)), PROFILES["fallback"])
    )


class BudgetTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.budget = Budget(self.temporary.name)

    def test_two_processes_cannot_acquire_one_slot_and_tag(self):
        start = multiprocessing.Event()
        results = multiprocessing.Queue()
        workers = [
            multiprocessing.Process(
                target=contender, args=(self.temporary.name, str(n), start, results)
            )
            for n in range(2)
        ]
        for worker in workers:
            worker.start()
        start.set()
        answers = [results.get(timeout=10) for _ in workers]
        for worker in workers:
            worker.join(10)
            self.assertEqual(worker.exitcode, 0)
        self.assertEqual(sorted(answers), [False, True])

    def test_fifo_owner_and_exclusive_resources(self):
        a, b, c = (
            claim("a", resources=("image",)),
            claim("b", resources=("image",)),
            claim("c"),
        )
        self.assertTrue(self.budget.request(a, PROFILES["normal"]))
        self.assertFalse(self.budget.request(b, PROFILES["normal"]))
        self.assertFalse(self.budget.request(c, PROFILES["normal"]))
        with self.assertRaises(ValueError):
            self.budget.release(claim("a", slots=2))
        self.budget.release(a)
        self.assertTrue(self.budget.request(b, PROFILES["normal"]))
        self.assertTrue(self.budget.request(c, PROFILES["normal"]))

    def test_recovery_requires_positive_evidence(self):
        a, b = claim("a"), claim("b")
        self.assertTrue(self.budget.request(a, PROFILES["normal"]))
        self.assertTrue(self.budget.request(b, PROFILES["normal"]))
        self.assertEqual(self.budget.reconcile(lambda _: None), [])
        self.assertEqual(len(self.budget.reconcile(lambda x: x["run_id"] == "a")), 1)
        self.budget.release(b)
        with self.assertRaises(ValueError):
            self.budget.release(a)

    def test_invalid_or_partial_ledger_fails_closed(self):
        Path(self.temporary.name, "ledger.json").write_text('{"version":1,')
        with self.assertRaises(ValueError):
            self.budget.request(claim("a"), PROFILES["normal"])

    def test_category_ceilings_apply_across_runs(self):
        a = claim("a", slots=3, resources=("class:storybook",))
        b = claim("b", slots=2, resources=("class:storybook",))
        self.assertTrue(self.budget.request(a, PROFILES["normal"]))
        self.assertFalse(self.budget.request(b, PROFILES["normal"]))
        self.budget.release(a)
        self.assertTrue(self.budget.request(b, PROFILES["normal"]))

    def test_samples_and_recovery_hysteresis(self):
        gib = 1024**3
        light = Sample(80, 1, gib, 10 * gib)
        heavy = Sample(15, 2, gib, 10 * gib)
        missing = Sample(None, 1, gib, 10 * gib)
        full = Sample(80, 1, gib, gib)
        self.assertEqual(select(missing).slots, 1)
        self.assertEqual(select(full).slots, 0)
        adaptive = AdaptiveLimits()
        self.assertEqual(adaptive.update(heavy, 1).slots, 3)
        self.assertEqual(adaptive.update(light, 2).slots, 3)
        self.assertEqual(adaptive.update(light, 3).slots, 3)
        self.assertEqual(adaptive.update(light, 4).slots, 6)
        self.assertEqual(adaptive.update(full, 5).slots, 0)


if __name__ == "__main__":
    unittest.main()
