"""Verify the actual timer commands and their one-shot deployment."""

import json
import os
import shlex
import subprocess
import sys
import tempfile
import unittest
from copy import deepcopy
from datetime import UTC, datetime, timedelta
from pathlib import Path

from fixtures import ROOT
from journal_fixture import journal_inputs
from config.deployment import validate_retention_journal
from retention_evidence import verify

SCHEDULE = ROOT / "deployment/retention"


class SchedulerTests(unittest.TestCase):
    def test_managed_journal_only_goes_to_delivery_jobs(self):
        managed = dict(TEA_DATABASE="neon")
        writer = dict(
            managed,
            AWS_DEFAULT_REGION="eu-central-1",
            TEA_REMOVAL_BUCKET="test-journal",
            **journal_inputs(),
        )
        for action in ("deliver", "expire"):
            validate_retention_journal(writer, action)
            for key in (*journal_inputs(), "AWS_DEFAULT_REGION", "TEA_REMOVAL_BUCKET"):
                with (
                    self.subTest(key=key, action=action),
                    self.assertRaises(ValueError),
                ):
                    validate_retention_journal(
                        {k: v for k, v in writer.items() if k != key}, action
                    )
            for bad in ("AWS_SESSION_TOKEN", "TEA_JOURNAL_OTHER"):
                with self.assertRaises(ValueError):
                    validate_retention_journal(writer | {bad: "stale"}, action)
        for action in ("sessions", "preview"):
            validate_retention_journal(managed, action)
            with self.assertRaises(ValueError):
                validate_retention_journal(writer, action)
        for action in ("deliver", "expire", "sessions", "preview"):
            validate_retention_journal({}, action)
            with self.assertRaises(ValueError):
                validate_retention_journal(journal_inputs(), action)

    def test_fixed_utc_jobs_and_command_allowlist(self):
        lines = (SCHEDULE / "tea-retention.cron").read_text().splitlines()
        self.assertIn("CRON_TZ=UTC", lines)
        jobs = [shlex.split(line) for line in lines if line and line[0].isdigit()]
        base = [
            "2",
            "*",
            "*",
            "*",
            "docker",
            "compose",
            "--env-file",
            "/etc/tea-taster/retention.env",
            "-f",
            "/opt/tea-taster/deployment/retention/compose.yaml",
            "run",
            "--rm",
            "--no-deps",
            "-T",
            "retention",
        ]
        self.assertEqual(
            jobs,
            [
                [minute, *base, action]
                for minute, action in (
                    ("0", "sessions"),
                    ("10", "deliver"),
                    ("20", "expire"),
                )
            ],
        )

    def test_runtime_secret_only_and_no_new_storage(self):
        image = "sha256:" + "a" * 64
        env = {key: os.environ[key] for key in ("HOME", "PATH")}
        env.update(
            INPUT_DIR="/secure",
            PUBLIC_ORIGIN="https://tea.example.test",
            TEA_BACKEND_IMAGE=image,
            TEA_TARGET="tt9ret",
            TEA_INPUT_SMTP_PASSWORD="synthetic-mail-marker",
        )
        model = json.loads(
            subprocess.check_output(
                [
                    "docker",
                    "compose",
                    "--env-file",
                    os.devnull,
                    "-f",
                    str(SCHEDULE / "compose.yaml"),
                    "config",
                    "--format",
                    "json",
                ],
                cwd=ROOT,
                env=env,
            )
        )
        self.assertEqual(set(model["services"]), {"retention"})
        job = model["services"]["retention"]
        self.assertEqual(job["image"], image)
        self.assertEqual(job["entrypoint"], ["python", "-m", "config.retention"])
        self.assertEqual(
            job["environment"],
            {
                "PUBLIC_ORIGIN": env["PUBLIC_ORIGIN"],
                "TEA_JOB": "retention",
                "DJANGO_SETTINGS_MODULE": "config.production",
            },
        )
        self.assertEqual(job["user"], "nobody")
        self.assertTrue(job["read_only"])
        self.assertEqual(job["cap_drop"], ["ALL"])
        self.assertEqual(job["security_opt"], ["no-new-privileges:true"])
        self.assertFalse(job.get("ports"))
        self.assertEqual(
            [secret["source"] for secret in job["secrets"]], ["RUNTIME_PASSWORD"]
        )
        self.assertEqual(set(job["networks"]), {"database"})
        self.assertEqual([v["source"] for v in job["volumes"]], ["tea-removals"])
        self.assertTrue(model["networks"]["database"]["external"])
        self.assertTrue(model["volumes"]["tea-removals"]["external"])


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.candidate = "c" * 64
        self.now = datetime.now(UTC)
        stamp = dict(candidate=self.candidate, captured=self.now.isoformat())
        self.inventory = dict(stamp, backups={})
        self.current = dict(stamp, backups={})
        for kind, days in (("ordinary", 30), ("security", 90)):
            self.inventory[kind] = ["ref-collector"]
            self.current[kind] = {
                "ref-collector": dict(
                    control="ref-policy",
                    days=days,
                    complete=True,
                    count=10,
                    oldest=self.age(days - 1),
                )
            }
        for kind in ("current", "noncurrent", "duplicate", "snapshot"):
            source = "ref-provider" if kind == "snapshot" else "ref-store"
            row = dict(id="ref-" + kind, kind=kind, created=self.age(29))
            self.inventory["backups"].setdefault(source, []).append(
                dict(row, disposal=None)
            )
            store = self.current["backups"].setdefault(
                source,
                dict(control="ref-policy", complete=True, copies=[]),
            )
            store["copies"].append(dict(row, expires=self.age(-1)))

    def age(self, days, *, extra=0):
        return (self.now - timedelta(days=days, microseconds=extra)).isoformat()

    def check(self):
        return verify(self.candidate, self.inventory, self.current, self.now)

    def test_exact_elapsed_log_deadlines_and_empty_sources(self):
        self.assertEqual(self.check(), 4)
        for kind, days in (("ordinary", 30), ("security", 90)):
            row = self.current[kind]["ref-collector"]
            row.update(oldest=self.age(days, extra=-1))
            self.assertEqual(self.check(), 4)
            for change in (
                dict(oldest=self.age(days)),
                dict(oldest=self.age(-1)),
                dict(oldest=None),
                dict(days=days + 1),
                dict(complete=False),
                dict(oldest="2026-01-01"),
                dict(count=False),
                dict(count=0),
            ):
                with self.subTest(change=change):
                    self.current[kind]["ref-collector"] = row | change
                    with self.assertRaisesRegex(ValueError, kind):
                        self.check()
            self.current[kind]["ref-collector"] = row | dict(count=0, oldest=None)
            self.assertEqual(self.check(), 4)
            self.current[kind] = {}
            with self.assertRaisesRegex(ValueError, kind):
                self.check()
            self.inventory[kind] = []
            self.assertEqual(self.check(), 4)

    def test_each_retained_version_must_expire_by_its_original_deadline(self):
        for source, store in self.current["backups"].items():
            for i, copy in enumerate(store["copies"]):
                with self.subTest(kind=copy["kind"]):
                    receipt = self.inventory["backups"][source][i]
                    copy.update(expires=self.age(-1, extra=-1))
                    with self.assertRaisesRegex(ValueError, "backups"):
                        self.check()
                    receipt.update(created=self.age(30))
                    copy.update(created=self.age(30), expires=self.age(0))
                    with self.assertRaisesRegex(ValueError, "backups"):
                        self.check()
                    receipt.update(created=self.age(30, extra=-1))
                    copy.update(
                        created=receipt["created"], expires=self.age(0, extra=-1)
                    )
                    self.assertEqual(self.check(), 4)

    def test_unexpected_missing_duplicate_disposed_and_incomplete_listings(self):
        original = deepcopy(self.current["backups"])
        store = original["ref-store"]
        rows = store["copies"]
        for change in (
            dict(complete=False),
            dict(copies=rows[1:]),
            dict(copies=rows + [rows[0]]),
            dict(copies=rows + [rows[0] | dict(id="ref-unknown")]),
            dict(copies=[rows[0] | dict(created=self.age(28)), *rows[1:]]),
        ):
            self.current["backups"]["ref-store"] = store | change
            with self.assertRaisesRegex(ValueError, "backups"):
                self.check()
        self.current["backups"] = {"ref-store": store}
        with self.assertRaisesRegex(ValueError, "backups"):
            self.check()
        self.current["backups"] = original
        disposed = self.inventory["backups"]["ref-store"][0]
        disposed.update(
            created=self.age(35), disposal=dict(time=self.age(5), receipt="ref-gone")
        )
        with self.assertRaisesRegex(ValueError, "backups"):
            self.check()
        rows.pop(0)
        self.assertEqual(self.check(), 3)
        disposed["disposal"].update(time=self.age(4))
        with self.assertRaisesRegex(ValueError, "backups"):
            self.check()
        self.current["backups"] = self.inventory["backups"] = {}
        with self.assertRaisesRegex(ValueError, "backups"):
            self.check()

    def test_stale_malformed_or_wrong_candidate(self):
        valid = self.inventory
        for change in (
            dict(candidate="d" * 64),
            dict(captured=self.age(1)),
            dict(captured=self.age(-1)),
            dict(extra="private"),
        ):
            self.inventory = valid | change
            with self.assertRaisesRegex(ValueError, "inventory"):
                self.check()

    def test_private_cli_rejects_unsafe_files_and_prints_no_payloads(self):
        with tempfile.TemporaryDirectory() as folder:
            scope, readback = [
                Path(folder).resolve() / p for p in ("scope", "readback")
            ]

            def run():
                return subprocess.run(
                    [
                        sys.executable,
                        "-B",
                        "testing/deployment/retention_evidence.py",
                        self.candidate,
                        str(scope),
                        str(readback),
                    ],
                    cwd=ROOT,
                    capture_output=True,
                    text=True,
                )

            scope.write_text(json.dumps(self.inventory))
            readback.write_text(json.dumps(self.current))
            scope.chmod(0o600)
            readback.chmod(0o644)
            self.assertNotEqual(run().returncode, 0)
            readback.chmod(0o600)
            result = run()
            self.assertEqual(result.returncode, 0)
            self.assertIn("Verified retained copies: 4", result.stdout)
            del self.current["backups"]["ref-store"]
            self.current["backups"]["ref-private"] = {}
            readback.write_text(json.dumps(self.current))
            result = run()
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("backups", result.stderr)
            self.assertNotIn("ref-private", result.stdout + result.stderr)
