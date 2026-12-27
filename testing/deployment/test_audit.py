"""Use inert data to exercise both outcomes without network or credentials."""

from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import json
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import audit


class AuditTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        for file in (
            "backend/requirements.txt",
            "testing/backend/requirements-dev.txt",
        ):
            path = self.root / file
            path.parent.mkdir(parents=True)
            path.write_text("demo==1.0\n")
        frontend = self.root / "frontend"
        frontend.mkdir()
        (frontend / "package-lock.json").write_text(
            json.dumps(
                {
                    "packages": {
                        "demo": {"resolved": "https://registry.npmjs.org/demo"}
                    },
                }
            )
        )

    def test_scanner_rejects_credentials_without_echoing_them(self):
        self.assertTrue(audit.clean_source(b'getenv("CLOUD_ACCESS_TOKEN")'))
        for marker in (
            b"-----BEGIN " + b"PRIVATE KEY-----",
            b"AKIA" + b"S" * 16,
            b"ghp_" + b"x" * 22,
            b"postgresql://test:" + b"dummy123" + b"@local.invalid/db",
            b"DEMO_SECRET=" + b"0" * 32,
            b"Authorization: Bearer " + b"a" * 30,
        ):
            self.assertFalse(audit.clean_source(marker))
        with (
            patch("audit.secrets", autospec=True, return_value=False),
            patch(
                "audit.python_packages",
                autospec=True,
                side_effect=subprocess.CalledProcessError(1, ["private"]),
            ),
            patch("audit.javascript_packages", autospec=True, return_value=True),
        ):
            output = StringIO()
            with redirect_stdout(output):
                self.assertEqual(audit.main(), 1)
            self.assertEqual(
                output.getvalue().splitlines(),
                [
                    "secrets blocked",
                    "python_packages blocked",
                    "javascript_packages passed",
                ],
            )

    @patch("audit._run")
    def test_incomplete_or_vulnerable_python_pins_block(self, run):
        pkg = dict(name="demo", version="1.0", vulns=[])
        run.return_value = {"dependencies": [pkg]}
        self.assertTrue(audit.python_packages(self.root))
        for dependencies in (
            [],
            [pkg | {"vulns": [{}]}],
            [pkg | {"version": "0.9"}],
            [pkg | {"skip_reason": "unavailable"}],
        ):
            run.return_value = {"dependencies": dependencies}
            self.assertFalse(audit.python_packages(self.root))

    @patch("audit._run")
    def test_npm_audit_uses_real_inventory_and_rejects_advisories(self, run):
        report = {
            "auditReportVersion": 2,
            "vulnerabilities": {},
            "metadata": {
                "dependencies": {"total": 1},
                "vulnerabilities": {"total": 0},
            },
        }
        run.return_value = report
        self.assertTrue(audit.javascript_packages(self.root))
        for patch_data in (
            {"vulnerabilities": {"demo": {}}},
            {"error": "unavailable"},
            {"auditReportVersion": 1},
        ):
            run.return_value = report | patch_data
            self.assertFalse(audit.javascript_packages(self.root))
        report["metadata"]["dependencies"]["total"] = 0
        self.assertFalse(audit.javascript_packages(self.root))
