"""Exercise the local verification plan and result contracts."""

import json
import unittest
from dataclasses import replace
from pathlib import Path

from contracts import Job, Result, validate_plan, validate_results


HERE = Path(__file__).parent


def inventory():
    raw = json.loads((HERE / "inventory.json").read_text())
    assert raw["version"] == 1
    jobs = []
    for item in raw["jobs"]:
        item = {key: value for key, value in item.items() if key != "details"}
        for key in ("argv", "requires", "resources", "outputs"):
            item[key] = tuple(item[key])
        jobs.append(Job(**item))
    return tuple(jobs)


class ContractTests(unittest.TestCase):
    def test_inventory_preserves_original_command_variants(self):
        jobs = inventory()
        expected = {
            "compose-version",
            "npm-ci",
            "chromium-install",
            "openspec",
            "workflow-policy",
            "actionlint",
            "audit",
            "frontend-source",
            "privacy",
            "backend-harness",
            "backend-normal",
            "backend-strict",
            "backend-upgrade",
            "frontend-unit",
            "storybook-build",
            "storybook-test",
            "linux-browser-image",
            "linux-boards",
            "frontend-build",
            "continuity",
            "free-wheel",
            "journey-2",
            "free-journey",
            "api-on",
            "inventory-recovery",
            "api-off",
            "api-receipt",
            "journey-1",
            "compose-config",
            "deployment-unit",
            "postgres-pull",
            "backend-image",
            "managed-tls",
            "managed-roles",
            "offline-recovery",
            "restore-privacy",
            "retention",
            "rehearsal",
            "images",
        }
        validate_plan(jobs, frozenset(expected))
        by_id = {j.id: j for j in jobs}
        self.assertEqual(by_id["backend-strict"].argv[-1], "--strict")
        self.assertEqual(by_id["api-on"].env["TEA_TEST_FLAGS"], "on")
        self.assertEqual(by_id["api-off"].env["TEA_TEST_FLAGS"], "off")
        self.assertEqual(by_id["journey-1"].argv[-1], "1/2")
        self.assertEqual(by_id["journey-2"].argv[-1], "2/2")
        self.assertEqual(by_id["api-receipt"].requires, ("api-off",))

    def test_missing_duplicate_unknown_and_cycle_fail(self):
        jobs = (
            Job("a", "backend", ("a",)),
            Job("b", "backend", ("b",), requires=("a",)),
        )
        expected = frozenset({"a", "b"})
        validate_plan(jobs, expected)
        for invalid in (
            jobs[:1],
            jobs + jobs[:1],
            (jobs[0], replace(jobs[1], requires=("missing",))),
            (replace(jobs[0], requires=("b",)), jobs[1]),
        ):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                validate_plan(invalid, expected)

    def test_conflicting_output_fails(self):
        jobs = (
            Job("a", "backend", ("a",), outputs=("file",)),
            Job("b", "backend", ("b",), outputs=("file",)),
        )
        with self.assertRaises(ValueError):
            validate_plan(jobs, frozenset({"a", "b"}))

    def test_fake_serial_trace_requires_every_pass(self):
        jobs = (
            Job("a", "backend", ("a",), outputs=("a.json",)),
            Job("b", "backend", ("b",), requires=("a",)),
        )
        results = (
            Result("1", "abc", "a", "passed", 0, 1, 1, ("a.json",)),
            Result("1", "abc", "b", "passed", 1, 1, 1),
        )
        validate_results(jobs, results, "1", "abc")
        invalid = (
            results[:1],
            (replace(results[0], revision="other"), results[1]),
            (replace(results[0], evidence=()), results[1]),
            (results[0], replace(results[1], status="skipped")),
        )
        for trace in invalid:
            with self.subTest(trace=trace), self.assertRaises(ValueError):
                validate_results(jobs, trace, "1", "abc")


if __name__ == "__main__":
    unittest.main()
