"""Collect started IDs and outcomes without emitting test data."""

import json
import unittest
from typing import override


def case_id(case):
    # Subtest parameters may contain input data.
    return getattr(case, "test_case", case).id()


class InventoryResult(unittest.TextTestResult):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.started = []

    @override
    def startTest(self, test):
        self.started.append(test.id())
        super().startTest(test)

    def report(self):
        failed = [case for case, _ in self.failures + self.errors]
        failed.extend(self.unexpectedSuccesses)
        skipped = [case for case, _ in self.skipped + self.expectedFailures]
        return {
            "tests": sorted(self.started),
            "count": self.testsRun,
            "failures": len(failed),
            "skips": len(skipped),
            "failed_ids": sorted(case_id(case) for case in failed),
            "skipped_ids": sorted(case_id(case) for case in skipped),
        }


def collect_harness():
    suite = unittest.defaultTestLoader.discover("tests")
    runner = unittest.TextTestRunner(resultclass=InventoryResult)
    result = runner.run(suite)
    print(json.dumps(result.report()), flush=True)
    return 0 if result.wasSuccessful() and result.testsRun else 1
