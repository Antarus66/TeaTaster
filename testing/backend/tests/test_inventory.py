import io
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import compatibility
import inventory
from contracts import fingerprint
from runner import InventoryResult


def passed(*names):
    return {"count": len(names), "tests": list(names), "failures": 0, "skips": 0}


class InventoryTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.directory = Path(temp.name)
        self.path = self.directory / "required_tests.json"
        self.data = {"harness": ["test_a.Test.check"], "django": ["tea.a", "tea.b"]}

    def write(self, text):
        self.path.write_text(text)
        digest = patch.object(inventory, "DIGEST", fingerprint(self.path.read_bytes()))
        digest.start()
        self.addCleanup(digest.stop)

    def test_digest_and_inputs(self):
        with self.assertRaises(FileNotFoundError):
            inventory.required_tests(self.directory, "django")
        self.write(json.dumps(self.data))
        self.path.write_text(json.dumps(self.data | {"django": ["tea.a"]}))
        with self.assertRaisesRegex(ValueError, "Unreviewed"):
            inventory.required_tests(self.directory, "django")
        self.write('{"django":[],"django":["tea.a"],"harness":["test.check"]}')
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            inventory.required_tests(self.directory, "django")

    def test_invalid_and_overlapping_names(self):
        for names in ([], ["tea.b", "tea.a"], ["tea.a"] * 2, ["tea..a"], ["bad.id"]):
            self.write(json.dumps(self.data | {"django": names}))
            with self.assertRaises(ValueError):
                inventory.required_tests(self.directory, "django")
        self.write(json.dumps(self.data))
        with self.assertRaisesRegex(ValueError, "Overlapping"):
            inventory.required_tests(self.directory, "django", {"tea.a"})

    def test_reviewed_moves_are_one_to_one_and_read_only(self):
        text = json.dumps(self.data)
        self.write(text)
        moves = self.directory / "supplemental_moves/django"
        moves.mkdir(parents=True)
        path = moves / "test.json"
        for bad in ({"tea.x": "tea.c"}, {"tea.a": "tea.b"}, {"tea.a": "test.h"}):
            path.write_text(json.dumps(bad))
            with self.assertRaises(ValueError):
                inventory.required_tests(self.directory, "django")
        path.write_text('{"tea.a":"tea.c"}')
        targets, old = inventory.required_tests(self.directory, "django")
        self.assertEqual(targets, {"tea.b", "tea.c"})
        self.assertEqual(old, {"tea.a"})
        for names, result in (
            (["tea.b", "tea.c"], "pass"),
            (["tea.a", "tea.b", "tea.c"], "fail"),
            (["tea.b"], "fail"),
        ):
            stage = inventory.compare_tests(passed(*names), targets, retired=old)
            self.assertEqual(stage.outcome, result)
        self.assertEqual(self.path.read_text(), text)
        self.assertEqual(path.read_text(), '{"tea.a":"tea.c"}')

    def test_original_only_cannot_pass(self):
        directory = Path(__file__).resolve().parents[1]
        runtime, _ = compatibility.load_reference(directory / "reference")
        original = inventory.moved_tests(directory / "test_moves", runtime["tests"])
        more, _ = inventory.required_tests(directory, "django", original)
        result = inventory.compare_tests(passed(*original), original | more)
        self.assertEqual(result.outcome, "fail")
        for name in more:
            self.assertIn(name, result.diagnostics[1])

    def test_replacement_duplicates_and_totals(self):
        for suite, name in (("tests", "tea.check"), ("harness", "test.check")):
            extra = passed(name, "new.first")
            for report in (
                passed("new.first", "new.second"),
                passed(name, name),
                extra | {"count": 1},
                passed(),
            ):
                stage = inventory.compare_tests(report, {name}, suite)
                self.assertEqual((stage.name, stage.outcome), (suite, "fail"))
            valid = inventory.compare_tests(extra, {name}, suite)
            self.assertEqual(valid.outcome, "pass")

    def test_abort_before_and_during_suite(self):
        stack = Mock()
        stack.python.side_effect = subprocess.CalledProcessError(1, ["test"])
        with self.assertRaises(subprocess.CalledProcessError):
            compatibility.test_inventory(stack)
        stack.python.side_effect = subprocess.CalledProcessError(
            1, ["test"], output=json.dumps(passed("tea.a"))
        )
        with self.assertRaises(subprocess.CalledProcessError):
            compatibility.test_inventory(stack)

    def test_outcomes_are_collected_without_payloads(self):
        class Cases(unittest.TestCase):
            def test_error(self):
                raise ValueError("private")

            @unittest.skip("private")
            def test_skip(self):
                pass

            def test_failure(self):
                with self.subTest(value="private"):
                    self.fail("private")

            @unittest.expectedFailure
            def test_expected(self):
                self.fail("private")

            @unittest.expectedFailure
            def test_unexpected(self):
                pass

        Cases.__qualname__ = "Cases"
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(Cases)
        runner = unittest.TextTestRunner(
            resultclass=InventoryResult, stream=io.StringIO()
        )
        report = runner.run(suite).report()
        self.assertEqual(report["count"], 5)
        self.assertEqual(report["failures"], 3)
        self.assertEqual(report["skips"], 2)
        for stage in ("harness", "tests"):
            result = inventory.compare_tests(report, set(report["tests"]), stage)
            self.assertEqual(result.outcome, "fail")
            self.assertIn("test_error", str(result))
            self.assertIn("test_skip", str(result))
            self.assertNotIn("private", str(result))

    def test_malformed_totals_cannot_pass_or_leak_data(self):
        for mutation in (
            {"count": "private-marker"},
            {"count": True},
            {"failures": False},
            {"skips": []},
            {"failed_ids": "private-marker"},
            {"skipped_ids": [None]},
        ):
            for name in ("tests", "harness"):
                with self.subTest(field=next(iter(mutation)), suite=name):
                    stage = inventory.compare_tests(
                        passed("tea.case") | mutation, {"tea.case"}, name
                    )
                    self.assertEqual(stage.outcome, "fail")
                    self.assertNotIn("private-marker", str(stage))
