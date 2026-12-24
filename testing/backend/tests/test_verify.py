import io
import json
import shutil
import tempfile
import unittest
from collections import Counter
from pathlib import Path
from unittest.mock import patch

import verify
from contracts import Finding, Stage, fingerprint


class VerificationTests(unittest.TestCase):
    def setUp(self):
        self.item = Finding("backend/tea/x.py", "E501", "Wrap.", fingerprint("x"), 1)
        self.old = Counter({("lint", *self.item.key): 1})

    def evaluate(self, items=(), strict=False, legacy=None):
        stage = Stage("lint", "fail" if items else "pass", findings=items)
        return verify.report(
            [stage], self.old if legacy is None else legacy, strict, ("lint",)
        )

    def test_exact_legacy_and_removal(self):
        self.assertTrue(self.evaluate((self.item,))[0])
        self.assertFalse(self.evaluate((self.item,), strict=True)[0])
        ok, text = self.evaluate()
        self.assertTrue(ok)
        self.assertIn("OBSOLETE", text)
        self.assertFalse(self.evaluate((self.item,), legacy=Counter())[0])
        for strict in (True, False):
            self.assertTrue(self.evaluate(strict=strict, legacy=Counter())[0])

    def test_replacements_duplicates_and_stable_order(self):
        other = Finding(self.item.path, "E501", "Wrap.", fingerprint("y"), 3)
        self.assertFalse(self.evaluate((other,))[0])
        self.assertFalse(self.evaluate((self.item, self.item))[0])
        self.assertEqual(
            self.evaluate((self.item, other)), self.evaluate((other, self.item))
        )
        self.assertEqual(sum(self.old.values()), 1)

    def test_format_uses_complete_bytes(self):
        item = Finding("backend/x.py", "format", "Format.", fingerprint(b"x=1\n"))
        saved = Counter({("format", *item.key): 1})
        for content, ok in [(b"x=1\n", True), (b"x=1", False)]:
            new = Finding(item.path, item.rule, item.correction, fingerprint(content))
            stage = Stage("format", "fail", findings=(new,))
            self.assertEqual(verify.report([stage], saved, False, ("format",))[0], ok)

    def test_missing_duplicate_unavailable_and_runtime_failures(self):
        good = Stage("tests", "pass")
        for stages in (
            [],
            [good, good],
            [Stage("tests", "blocked", ("No database.",))],
            [Stage("tests", "fail", ("Failed test.",))],
            [Stage("tests", "fail", findings=(self.item,))],
        ):
            with self.subTest(stages=stages):
                self.assertFalse(verify.report(stages, self.old, False, ("tests",))[0])

    def test_no_tool_exception_for_mixed_failures(self):
        stage = Stage("lint", "fail", ("Cannot finish.",), (self.item,))
        self.assertFalse(verify.report([stage], self.old, False, ("lint",))[0])

    def test_malformed_legacy(self):
        entry = dict(
            stage="lint",
            path=self.item.path,
            rule="E501",
            count=1,
            identity=self.item.identity,
        )
        for override in (
            dict(path="backend/*"),
            dict(rule="*"),
            dict(count=True),
            dict(count=0),
            dict(stage="tests"),
            dict(identity="x"),
        ):
            with self.subTest(override=override), self.assertRaises(ValueError):
                verify.allowances(
                    dict(
                        revision=verify.compatibility.REVISION,
                        ruff="0.14.10",
                        findings=[entry | override],
                    )
                )

    def test_read_only_and_tampered_reference(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "reference"
            shutil.copytree(verify.REFERENCE, path)
            before = {file: file.read_bytes() for file in path.glob("*.json")}
            for strict in (True, False):
                stage, allowed = verify.load_reference(path)
                self.assertTrue(
                    verify.report([stage], allowed, strict, ("reference",))[0]
                )
                self.assertEqual(before, {file: file.read_bytes() for file in before})
            (path / "runtime.json").write_text("{}")
            self.assertEqual(verify.load_reference(path)[0].outcome, "fail")

    def test_empty_reference_and_reintroduced_allowances(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "reference"
            shutil.copytree(verify.REFERENCE, path)
            file = path / "legacy.json"
            original = json.loads(file.read_text())
            restored = dict(
                stage="lint",
                path=self.item.path,
                rule=self.item.rule,
                count=1,
                identity=self.item.identity,
            )
            for strict in (False, True):
                for entries in ([], [restored]):
                    file.write_text(json.dumps(original | {"findings": entries}))
                    stage, legacy = verify.strict_reference(path)
                    self.assertFalse(legacy)
                    ok, _ = verify.report([stage], legacy, strict, ("reference",))
                    self.assertEqual(ok, not entries)
                    self.assertFalse(self.evaluate((self.item,), strict, legacy)[0])

    def test_both_commands_require_the_clean_policy(self):
        for args in (["verify.py"], ["verify.py", "--strict"]):
            with (
                self.subTest(args=args),
                patch("sys.argv", args),
                patch("sys.stdout", new_callable=io.StringIO),
                patch.object(
                    verify.principles,
                    "check",
                    return_value=[Stage("principles", "pass")],
                ),
                patch.object(verify, "harness", return_value=Stage("harness", "pass")),
                patch.object(
                    verify.style,
                    "check",
                    return_value=[
                        Stage("lint", "pass"),
                        Stage("format", "pass"),
                    ],
                ),
                patch.object(
                    verify.boundaries,
                    "check",
                    return_value=[
                        Stage("boundaries", "pass"),
                    ],
                ),
                patch.object(
                    verify.compatibility,
                    "check",
                    return_value=[
                        Stage(name, "pass") for name in verify.compatibility.STAGES
                    ],
                ),
                patch.object(
                    verify.http_contract, "check", return_value=[Stage("http", "pass")]
                ),
            ):
                self.assertEqual(verify.main(), 0)
                for check in (
                    verify.harness,
                    verify.style.check,
                    verify.boundaries.check,
                    verify.principles.check,
                    verify.http_contract.check,
                    verify.compatibility.check,
                ):
                    check.assert_called_once()
                clean = Stage("principles", "pass")
                for invalid in (
                    [],
                    [clean, clean],
                    [None],
                    [Stage("principles", "blocked", ("No input.",))],
                    [Stage("principles", "fail", findings=(self.item,))],
                ):
                    verify.principles.check.return_value = invalid
                    self.assertEqual(verify.main(), 1)
                verify.principles.check.return_value = [clean]
                with patch.object(
                    verify,
                    "load_reference",
                    return_value=(Stage("reference", "pass"), self.old),
                ):
                    self.assertEqual(verify.main(), 1)
                verify.style.check.return_value[0] = Stage(
                    "lint", "fail", findings=(self.item,)
                )
                self.assertEqual(verify.main(), 1)

    def test_scenario_evidence_requires_its_own_review(self):
        index = json.loads((verify.REFERENCE / "scenarios.json").read_text())
        self.assertEqual(len(index), 396)
        self.assertEqual(len({row[0] for row in index}), 17)
        stage = verify.check_inventory(verify.ROOT, verify.REFERENCE)
        self.assertEqual(stage.outcome, "pass")
        self.assertIn("unverified", stage.diagnostics[0])
        with tempfile.TemporaryDirectory() as temp:
            stage = verify.check_inventory(Path(temp), verify.REFERENCE)
            self.assertEqual(stage.outcome, "fail")

    def test_summaries_and_nonzero_exits_cannot_pass(self):
        with patch.object(verify.subprocess, "run") as process:
            result = process.return_value
            result.stderr = "private\nRan 500 tests\nOK"
            result.stdout = ""
            result.returncode = 0
            stage = verify.harness(verify.ROOT)
            self.assertEqual(stage.outcome, "blocked")
            self.assertNotIn("private", str(stage))
            names, _ = verify.inventory.required_tests(
                verify.ROOT / "testing/backend", "harness"
            )
            result.stdout = json.dumps(
                dict(tests=sorted(names), count=len(names), failures=0, skips=0)
            )
            self.assertEqual(verify.harness(verify.ROOT).outcome, "pass")
            result.returncode = 1
            self.assertEqual(verify.harness(verify.ROOT).outcome, "fail")

    def test_mixed_report_is_stable_and_actionable(self):
        first = Stage("principles", "fail", findings=(self.item,))
        second = Stage("tests", "blocked", ("Cannot read test report.",))
        names = ("principles", "tests", "harness")
        ok, text = verify.report([first, second], Counter(), True, names)
        self.assertFalse(ok)
        self.assertEqual(
            (ok, text), verify.report([second, first], Counter(), False, names)
        )
        for expected in (
            "harness",
            "backend/tea/x.py:1 E501 Wrap.",
            "BLOCKED tests",
            "design-review",
        ):
            self.assertIn(expected, text)
