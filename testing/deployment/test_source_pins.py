"""Use synthetic SSM records to check the separate installation authority."""

from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch

from test_private_jobs import ACCOUNT, CONFIG, NOW, PARAMETER, REVISION, reviewed
from provider import job, source_pins
from release import digest


class SourcePins(unittest.TestCase):
    def test_release_bundle_is_complete_separate_and_create_only(self):
        from fixtures import ROOT
        from preflight import package
        from provider.package import release_bundle

        controller = package(ROOT)
        checkpoint = dict(
            tracked_and_untracked_clean=True,
            controller_sha256=sha256(controller).hexdigest(),
            release_authorized=False,
        )
        with TemporaryDirectory() as folder:
            target = Path(folder, "new")
            for drift in (dict(tracked_and_untracked_clean=False), dict(controller_sha256="")):
                with self.assertRaises(ValueError):
                    release_bundle(ROOT, target, checkpoint | drift, controller)
                self.assertFalse(target.exists())
            with self.assertRaises(ValueError):
                release_bundle(ROOT, ROOT / "invalid", checkpoint, controller)
            release_bundle(ROOT, target, checkpoint, controller)
            manifest = json.loads((target / "manifest.json").read_text())
            self.assertIs(manifest["release_authorized"], False)
            self.assertEqual(set(manifest["packages"]), {
                "pins", "installer", "review_gate", "worker", "backup", "setup", "job", "layer",
                "backup_publisher", "recovery_publisher", "supervision",
                "traffic_publisher", "activity_probe", "inspector_publisher"
            })
            self.assertEqual((target / "controller.zip").read_bytes(), controller)
            for name, info in manifest["packages"].items():
                data = (target / f"{name}.zip").read_bytes()
                self.assertEqual(sha256(data).hexdigest(), info["sha256"])
            with self.assertRaises(FileExistsError):
                release_bundle(ROOT, target, checkpoint, controller)

    def test_independent_publisher_packages(self):
        from fixtures import ROOT
        from provider.package import PACKAGES, build

        for name in ("backup_publisher", "recovery_publisher", "worker_runtime",
                     "traffic_publisher", "activity_probe", "inspector_publisher"):
            files = PACKAGES["supervision" if name == "worker_runtime" else name]
            self.assertFalse(set(files) & {"job.py", "receiver.py", "source_pins.py"})
            with TemporaryDirectory() as folder:
                path = Path(folder, name + ".zip")
                path.write_bytes(build(ROOT, files)[0])
                subprocess.run(
                    [sys.executable, "-IBS", "-c",
                     "import sys; sys.path.insert(0, sys.argv[1]); "
                     "assert callable(__import__(sys.argv[2]).handler)", str(path), name],
                    check=True, cwd=folder, env={},
                )

    def test_isolated_pin_reader_contains_no_controller_or_worker(self):
        from fixtures import ROOT
        from provider.package import PINS, build

        self.assertEqual(source_pins.OPERATIONS, set(job.OPERATIONS))
        self.assertEqual(set(PINS), {
            "source_pins.py", "operations.py", "source_records.py", "costs.py", "journal.py"
        })
        with TemporaryDirectory() as folder:
            path = Path(folder, "pins.zip")
            path.write_bytes(build(ROOT, PINS)[0])
            subprocess.run(
                [sys.executable, "-IBS", "-c",
                 "import sys; sys.path.insert(0, sys.argv[1]); import source_pins",
                 str(path)],
                check=True, cwd=folder, env={},
            )

    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW))
        self.review = PARAMETER.replace("jobs/", "reviews/tea")
        self.rows = {}
        self.ssm = Mock(spec=["get_parameter"])
        self.ssm.get_parameter.side_effect = self.read
        self.scope = dict(service="tea", revision=REVISION, configuration=digest(CONFIG))
        self.approval = dict(**self.scope, expires=NOW + 600, sources={})
        for _, op, _, _, path in source_pins.targets():
            record = dict(
                **self.scope, operation=op, observed=NOW - 30, expires=NOW + 600,
                data=reviewed() if op == "reviewed" else {"private": "do-not-export"},
            )
            self.save(path, record)

    def save(self, op, record):
        value = json.dumps(record)
        self.rows[PARAMETER + op] = value
        self.approval["sources"][op] = dict(
            version=2, sha256=sha256(value.encode()).hexdigest()
        )

    def read(self, Name, WithDecryption):
        self.assertIs(WithDecryption, True)
        value = json.dumps(self.approval) if Name == self.review else self.rows[Name]
        return dict(Parameter=dict(
            ARN=Name, Type="SecureString", Version=2, Value=value,
            LastModifiedDate=datetime.fromtimestamp(NOW - 10, timezone.utc),
        ))

    def refresh(self):
        return source_pins.refresh(
            self.ssm, ACCOUNT, **self.scope, after=NOW - 60, through=NOW + 300
        )

    def test_exact_job_environment_for_each_controller(self):
        output = self.refresh()
        self.assertNotIn("do-not-export", json.dumps(output))
        prepare = output["targets"]["tea-prepare"]
        admission = output["targets"]["tea-admission"]
        self.assertEqual(set(prepare) | set(admission), set(job.OPERATIONS))
        self.assertEqual(set(prepare) - set(admission), {
            "backup", "empty", "verify_backup", "provision", "migrate", "private_start"
        })
        self.assertEqual(set(admission) - set(prepare), {"authority", "compatible", "smoke"})
        for side, ops in (("p", prepare), ("a", admission)):
            for name, env in ops.items():
                self.assertEqual(env["TEA_JOB_SOURCE_ARN"], PARAMETER + side + "/" + name)
                self.assertEqual(job.approved_record(self.ssm, env)["operation"], name)

    def test_conflicting_shared_sources_cannot_be_pinned(self):
        for op in ("reviewed", "ready", "recovery"):
            with self.subTest(op=op):
                path = "a/" + op
                original = json.loads(self.rows[PARAMETER + path])
                self.save(path, original | {"observed": NOW - 29})
                with self.assertRaises(ValueError):
                    self.refresh()
                self.save(path, original)

    def test_source_cannot_extend_or_substitute_the_review(self):
        for changes in (
            {"revision": "b" * 40}, {"configuration": "0" * 64},
            {"service": "other"}, {"expires": NOW + 100}, {"observed": NOW - 61},
            {"operation": "authority"}, {"observed": NOW + 1},
        ):
            with self.subTest(changes=changes):
                row = dict(
                    **self.scope, operation="backup", data={}, observed=NOW - 30,
                    expires=NOW + 600,
                )
                self.save("p/backup", row | changes)
                with self.assertRaises(ValueError):
                    self.refresh()

    def test_reject_forged_source_and_drift_after_refresh(self):
        env = self.refresh()["targets"]["tea-admission"]["smoke"]
        self.rows[env["TEA_JOB_SOURCE_ARN"]] += " "
        with self.assertRaises(ValueError):
            job.approved_record(self.ssm, env)
        with self.assertRaises(ValueError):
            self.refresh()

    def test_no_role_or_target_supplied_by_source(self):
        self.approval["sources"]["p/backup"]["controller"] = "tea-admission"
        with self.assertRaises(ValueError):
            self.refresh()

    def test_partial_refresh_and_expired_review_fail_closed(self):
        with patch.dict(self.approval, expires=NOW + 299):
            with self.assertRaises(ValueError):
                self.refresh()
        del self.approval["sources"]["a/ready"]
        with self.assertRaises(ValueError):
            self.refresh()

    def test_no_partial_output_on_failure_or_review_rotation(self):
        def rotate(Name, WithDecryption):
            row = self.read(Name, WithDecryption)
            if Name == self.review and self.ssm.get_parameter.call_count > 1:
                row["Parameter"]["Version"] += 1
            return row

        self.ssm.get_parameter.side_effect = rotate
        with self.assertRaises(ValueError):
            self.refresh()
        self.ssm.get_parameter.side_effect = PermissionError
        with self.assertRaises(PermissionError):
            self.refresh()
