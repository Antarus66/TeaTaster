import os
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import style
from contracts import Stage, fingerprint

CONFIG = Path("backend/pyproject.toml")


class StyleTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()
        (self.root / "backend").mkdir()
        (self.root / "testing/backend").mkdir(parents=True)
        shutil.copyfile(
            Path(__file__).resolve().parents[3] / CONFIG, self.root / CONFIG
        )

    def write(self, name, source):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(source)
        return path

    def snapshot(self):
        return {
            path: path.read_bytes() for path in self.root.rglob("*") if path.is_file()
        }

    def check(self):
        before = self.snapshot()
        stages = style.check(self.root)
        self.assertEqual(self.snapshot(), before)
        self.assertEqual([stage.name for stage in stages], ["lint", "format"])
        return stages

    def test_valid_and_historical_migrations(self):
        self.write("backend/tea/models.py", 'TEA_NAME = "tea"\n')
        self.write("backend/tea/migrations/0001_initial.py", "import os\nx=1\n")
        self.assertEqual(self.check(), [Stage("lint", "pass"), Stage("format", "pass")])

    def test_discovered_config_preserves_migrations(self):
        self.write("backend/tea/models.py", "TEA = 1\n")
        self.write("backend/tea/migrations/0001_initial.py", "import os\nx=1\n")
        before = self.snapshot()
        for folder, target in ((self.root, "backend"), (self.root / "backend", ".")):
            for args in (["check"], ["format", "--check"]):
                with self.subTest(folder=folder, args=args):
                    subprocess.run(
                        ["ruff", *args, "--no-cache", target],
                        cwd=folder,
                        check=True,
                        capture_output=True,
                    )
        self.assertEqual(self.snapshot(), before)

    def test_lint_coverage_and_stable_findings(self):
        cases = {
            "backend/config/urls.py": ("import sys\nimport os\n", "I001"),
            "backend/tea/tests/test_api.py": ("def badName():\n    pass\n", "N802"),
            "backend/tea/management/commands/run.py": (
                "def run():\n    unused = 1\n",
                "F841",
            ),
            "testing/backend/checks.py": ('X = "' + "word " * 18 + '"\n', "E501"),
            "testing/backend/tests/test_api.py": ("# " + "word " * 15 + "\n", "W505"),
            "backend/tea/features/example/models.py": (
                "from django.db import models\n\n\n"
                "class Leaf(models.Model):\n"
                "    name = models.TextField(null=True)\n",
                "DJ001",
            ),
            "backend/tea/features/example/migrations/example.py": (
                "def run(values=[]):\n    pass\n",
                "B006",
            ),
            "backend/tea/common/fields.py": (
                "from typing import List\n\nvalues: List[int] = []\n",
                "UP006",
            ),
        }
        for path, (source, _) in cases.items():
            self.write(path, source)

        lint, formatted = self.check()
        self.assertEqual(lint.outcome, "fail")
        self.assertEqual([lint, formatted], self.check())
        self.assertTrue(all(item.line for item in lint.findings))
        detected = {(item.path, item.rule) for item in lint.findings}
        for path, (_, code) in cases.items():
            self.assertIn((path, code), detected)

    def test_import_identity_covers_full_block(self):
        path = "backend/tea/helpers.py"
        self.write(path, "import sys\nimport os\n")
        first, _ = self.check()
        self.write(path, "\nimport sys\nimport os\n")
        moved, _ = self.check()
        self.write(path, "import sys\nimport json\n")
        changed, _ = self.check()

        def identity(stage):
            return next(item.identity for item in stage.findings if item.rule == "I001")

        self.assertEqual(identity(first), identity(moved))
        self.assertNotEqual(identity(first), identity(changed))

    def test_format_uses_exact_bytes(self):
        path = self.write("backend/tea/value.py", "VALUE=1\n")
        lint, formatted = self.check()
        self.assertEqual(lint.outcome, "pass")
        self.assertEqual(formatted.outcome, "fail")
        (item,) = formatted.findings
        self.assertEqual(item.path, "backend/tea/value.py")
        self.assertEqual(item.identity, fingerprint(path.read_bytes()))

    def test_missing_tool_blocks_both_checks(self):
        self.write("backend/sample.py", "VALUE = 1\n")
        with patch.dict(os.environ, {"PATH": ""}):
            for stage in self.check():
                self.assertEqual(stage.outcome, "blocked")
                self.assertIn("requirements-dev.txt", stage.diagnostics[0])

    def test_invalid_configuration_blocks_both_checks(self):
        self.write(CONFIG, '[tool.ruff]\nrequired-version = "==0.0.1"\n')
        self.write("backend/sample.py", "VALUE = 1\n")
        for stage in self.check():
            self.assertEqual(stage.outcome, "blocked")
            self.assertNotIn(str(self.root), stage.diagnostics[0])

    def test_decision_limits(self):
        for branches, complexity, expected in (
            (9, 10, set()),
            (10, 11, {"C901"}),
            (12, 13, {"C901"}),
            (13, 14, {"C901", "PLR0912"}),
        ):
            with self.subTest(branches=branches):
                source = "def decide(value):\n" + "".join(
                    f"    if value == {n}:\n        return {n}\n"
                    for n in range(branches)
                )
                paths = {
                    "backend/tea/example.py",
                    "backend/tea/tests/test_example.py",
                    "testing/backend/checks.py",
                }
                for path in paths:
                    self.write(path, source)
                lint, formatted = self.check()
                self.assertEqual(formatted.outcome, "pass")
                self.assertEqual(
                    {(item.path, item.rule) for item in lint.findings},
                    {(path, rule) for path in paths for rule in expected},
                )
                for item in lint.findings:
                    self.assertEqual(item.line, 1)
                    limit = f"{complexity} > 10" if item.rule == "C901" else "13 > 12"
                    self.assertIn(limit, item.correction)
                before = self.snapshot()
                result = subprocess.run(
                    ["ruff", "check", "--no-cache", "--no-fix", "backend"],
                    cwd=self.root,
                    capture_output=True,
                    text=True,
                )
                self.assertEqual(result.returncode, int(bool(expected)))
                for rule in ("C901", "PLR0912"):
                    self.assertEqual(rule in result.stdout, rule in expected)
                self.assertEqual(self.snapshot(), before)
