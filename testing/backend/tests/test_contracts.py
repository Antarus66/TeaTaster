import unittest

from contracts import Finding, Stage, fingerprint


class ContractTests(unittest.TestCase):
    def test_outcomes(self):
        self.assertEqual(Stage("seed", "pass").findings, ())
        item = Finding("backend/x.py", "E501", "Wrap the line.", fingerprint("x"), 3)
        failed = Stage("lint", "fail", findings=(item,))
        self.assertEqual(failed.findings[0].key[-1], fingerprint(b"x"))
        unavailable = Stage("seed", "blocked", ("Start Docker.",))
        self.assertEqual(unavailable.diagnostics, ("Start Docker.",))

    def test_invalid_stages(self):
        for args in [
            ("", "pass"),
            ("seed", "skip"),
            ("test", "fail"),
            ("x", "blocked"),
        ]:
            with self.subTest(args=args), self.assertRaises(ValueError):
                Stage(*args)
        with self.assertRaises(ValueError):
            Stage("lint", "pass", findings=(Finding("x", "E", "Fix.", "id"),))

    def test_invalid_findings(self):
        for path, line in [("/x", 1), ("../x", 1), ("x", 0), ("x", True), ("", 1)]:
            with self.subTest(path=path, line=line), self.assertRaises(ValueError):
                Finding(path, "E", "Fix.", "id", line)

    def test_interchangeable_source_stage_results(self):
        item = Finding("backend/example.py", "RULE", "Correct it.", fingerprint("x"))
        for name in ("boundaries", "principles", "lint", "format"):
            with self.subTest(name=name):
                self.assertEqual(Stage(name, "pass").diagnostics, ())
                failure = Stage(name, "fail", findings=(item,))
                self.assertEqual(failure.findings, (item,))
                self.assertEqual(Stage(name, "blocked", ("Missing.",)).findings, ())
                with self.assertRaises(ValueError):
                    Stage(name, "fail", findings=[item])
                with self.assertRaises(ValueError):
                    Stage(name, "blocked", ["Missing."])
                with self.assertRaises(AttributeError):
                    failure.outcome = "pass"
