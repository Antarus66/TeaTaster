"""Exercise scheduling and evidence without external services."""

import os
import subprocess
import sys
import tempfile
import time
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from contracts import Job
from evidence import (
    EvidenceError,
    check_api_pair,
    clean_revision,
    elapsed_report,
    write_report,
)
from scheduler import SchedulerError, run_jobs


class FakeBudget:
    def __init__(self):
        self.held = set()
        self.ids = set()

    def acquire(self, job):
        if self.held.intersection(job.resources):
            return False
        self.held.update(job.resources)
        self.ids.add(job.id)
        return True

    def release(self, job):
        self.held.difference_update(job.resources)
        self.ids.remove(job.id)


def command(name, code, requires=(), resources=()):
    return Job(
        name,
        "workflow",
        (sys.executable, "-c", code),
        requires=requires,
        resources=resources,
    )


class SchedulerTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root = Path(self.folder.name)
        self.budget = FakeBudget()

    def run_plan(self, jobs, **options):
        return run_jobs(
            jobs,
            frozenset(job.id for job in jobs),
            root=self.root,
            run_id="1",
            revision="rev",
            budget=self.budget,
            logs=self.root / "logs",
            base_env=dict(os.environ),
            workers=lambda _: 1,
            collect=lambda _: (),
            **options,
        )

    def test_overlap_dependency_and_exclusive_resources(self):
        code = "import time; time.sleep(.25)"
        jobs = (
            command("a", code, resources=("lock",)),
            command("b", code, resources=("lock",)),
            command("c", code),
            command("d", "pass", requires=("a", "b", "c")),
        )
        start = time.monotonic()
        results = self.run_plan(jobs)
        elapsed = time.monotonic() - start
        self.assertLess(elapsed, 0.95)
        self.assertGreaterEqual(elapsed, 0.45)
        self.assertEqual([x.status for x in results], ["passed"] * 4)
        self.assertEqual(self.budget.ids, set())

    def test_failure_stops_dependents_and_kills_other_child(self):
        jobs = (
            command("fail", "import time,sys; time.sleep(.1); sys.exit(7)"),
            command("slow", "import time; time.sleep(20)"),
            command("blocked", "pass", requires=("fail",)),
        )
        start = time.monotonic()
        with self.assertRaises(SchedulerError):
            self.run_plan(jobs)
        self.assertLess(time.monotonic() - start, 5)
        self.assertFalse((self.root / "logs/blocked.log").exists())
        self.assertEqual(self.budget.ids, set())

    def test_keyboard_interrupt_cleans_up(self):
        jobs = (command("slow", "import time; time.sleep(20)"),)

        def interrupt(_):
            raise KeyboardInterrupt

        with self.assertRaises(KeyboardInterrupt):
            self.run_plan(jobs, pause=interrupt)
        self.assertEqual(self.budget.ids, set())


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime.now(timezone.utc)
        self.candidate = {"revision": "rev", "source": "src", "input": "in"}
        self.on = {
            **self.candidate,
            "checkedAt": self.now.isoformat(),
            "sessionProbe": True,
            "unit": "passed",
            "results": [1],
            "retired": [1],
        }
        self.off = {**self.on, "sessionProbe": False}

    def test_both_modes_fresh_order_and_candidate(self):
        check_api_pair(self.on, self.off, self.candidate, self.now)
        for on, off in (
            ({}, self.off),
            (self.off, self.on),
            (self.on, {**self.off, "revision": "other"}),
            (self.on, {**self.off, "results": []}),
            (
                self.on,
                {**self.off, "checkedAt": (self.now - timedelta(hours=1)).isoformat()},
            ),
        ):
            with self.subTest(on=on, off=off), self.assertRaises(EvidenceError):
                check_api_pair(on, off, self.candidate, self.now)

    def test_worktree_revision_and_untracked_changes(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            subprocess.run(["git", "init", "-q", str(root)], check=True)
            subprocess.run(
                [
                    "git",
                    "-C",
                    str(root),
                    "-c",
                    "user.name=Test",
                    "-c",
                    "user.email=test@example.invalid",
                    "commit",
                    "--allow-empty",
                    "-qm",
                    "initial",
                ],
                check=True,
            )
            revision = subprocess.check_output(
                ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
            ).strip()
            clean_revision(root, revision)
            with self.assertRaises(EvidenceError):
                clean_revision(root, "wrong")
            (root / "untracked").write_text("change")
            with self.assertRaises(EvidenceError):
                clean_revision(root, revision)

    def test_timing_and_report_field_restrictions(self):
        for seconds, target in ((599, True), (600, True), (601, False)):
            self.assertEqual(elapsed_report(0, seconds, True)["target_met"], target)
        self.assertFalse(elapsed_report(0, 1, False)["target_met"])
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "report.json"
            with self.assertRaises(EvidenceError):
                write_report(path, {"token": "secret"})
            write_report(path, elapsed_report(0, 1, True))
            self.assertEqual(path.stat().st_mode & 0o777, 0o600)
            with self.assertRaises(FileExistsError):
                write_report(path, elapsed_report(0, 1, True))


if __name__ == "__main__":
    unittest.main()
