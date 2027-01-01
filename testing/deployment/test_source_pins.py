"""Use synthetic SSM records to check the separate installation authority."""

from datetime import datetime, timezone
from hashlib import sha256
import json
import unittest
from unittest.mock import Mock, patch

from test_private_jobs import ACCOUNT, CONFIG, NOW, PARAMETER, REVISION, reviewed
from provider import job, source_pins
from release import digest


class SourcePins(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW))
        self.review = PARAMETER.replace("jobs/", "reviews/tea")
        self.rows = {}
        self.ssm = Mock(spec=["get_parameter"])
        self.ssm.get_parameter.side_effect = self.read
        self.scope = dict(service="tea", revision=REVISION, configuration=digest(CONFIG))
        self.approval = dict(**self.scope, expires=NOW + 600, sources={})
        for op in job.OPERATIONS:
            record = dict(
                **self.scope, operation=op, observed=NOW - 30, expires=NOW + 600,
                data=reviewed() if op == "reviewed" else {"private": "do-not-export"},
            )
            self.save(op, record)

    def save(self, op, record):
        value = json.dumps(record)
        self.rows[PARAMETER + "tea/" + op] = value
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
        for name, env in (prepare | admission).items():
            self.assertEqual(job.approved_record(self.ssm, env)["operation"], name)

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
                self.save("backup", row | changes)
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
        self.approval["sources"]["backup"]["controller"] = "tea-admission"
        with self.assertRaises(ValueError):
            self.refresh()

    def test_partial_refresh_and_expired_review_fail_closed(self):
        with patch.dict(self.approval, expires=NOW + 299):
            with self.assertRaises(ValueError):
                self.refresh()
        del self.approval["sources"]["ready"]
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
