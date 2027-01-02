"""Check integration contracts without starting external services."""

from pathlib import Path
import tempfile
import unittest

from contracts import Job, Result, validate_plan
from runner import plan, resolved_job, summarize


class RunnerTests(unittest.TestCase):
    def test_serial_and_parallel_preserve_all_commands(self):
        adaptive, serial = plan(False), plan(True)
        expected = frozenset(job.id for job in adaptive)
        self.assertEqual(len(expected), 39)
        for jobs in (adaptive, serial):
            validate_plan(jobs, expected)
        self.assertEqual([job.argv for job in adaptive], [job.argv for job in serial])
        for before, after in zip(serial, serial[1:]):
            self.assertIn(before.id, after.requires)

    def test_worker_limit_reaches_subprocess(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            jobs = {job.id: job for job in plan(False)}
            unit = resolved_job(jobs["frontend-unit"], root, {}, 2, False)
            journeys = resolved_job(jobs["journey-1"], root, {}, 3, False)
            serial = resolved_job(jobs["journey-1"], root, {}, 1, True)
            self.assertEqual(unit.argv[-1], "--maxWorkers=2")
            self.assertEqual(journeys.env["TEA_LOCAL_JOURNEY_WORKERS"], "3")
            self.assertEqual(serial.env["TEA_LOCAL_JOURNEY_WORKERS"], "1")

    def test_summary_excludes_unfinished_work(self):
        jobs = (
            Job("start", "workflow", ("start",)),
            Job("after", "workflow", ("after",), requires=("start",)),
            Job("unfinished", "backend", ("unfinished",)),
        )
        results = (
            Result("1", "abc", "start", "passed", 0, 40, 1),
            Result("1", "abc", "after", "passed", 50, 10, 1),
        )
        report = summarize(jobs, results)
        self.assertEqual(report["critical_path_seconds"], 50)
        self.assertEqual(report["critical_path"], ["start", "after"])
        self.assertEqual(report["groups"]["backend"], {"passed": 0, "required": 1})
