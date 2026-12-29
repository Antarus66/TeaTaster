"""Protected backups, alert delivery and independent source verification."""

from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock, patch
from uuid import uuid4

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import attest
import monitor
from recovery_setup import render
import test_recovery as fixture


class RecoverySetup(unittest.TestCase):
    def setUp(self):
        self.target = dict(
            bucket="tea-store",
            journal="tea-events",
            parameter="arn:aws:ssm:eu-central-1:123456789012:parameter/tea/backup",
            alert="arn:aws:sns:eu-central-1:123456789012:tea",
            database=fixture.DATABASE,
        )
        self.assets = render(**self.target)
        self.copy = fixture.Copies()
        self.copy.setUp()

    def test_interrupt_removes_temporary_credentials(self):
        import recovery
        from contextlib import ExitStack

        paths = []

        def check(command):
            path = Path(command[command.index("-v") + 1].split(":")[0])
            self.assertTrue(path.is_file())
            self.assertEqual(path.stat().st_mode & 0o777, 0o600)
            self.assertNotIn("sensitive-test-password", str(command))
            paths.append(path)
            return b"t"

        with ExitStack() as stack:
            stack.enter_context(patch("recovery.checked", side_effect=check))
            stack.enter_context(patch("recovery.capture", side_effect=InterruptedError))
            with self.assertRaises(InterruptedError):
                recovery.dump(
                    "ep-test.eu-central-1.aws.neon.tech",
                    "sensitive-test-password" + "a" * 32,
                )
        self.assertFalse(paths[0].parent.exists())

    def test_isolated_roles(self):
        for env in ("tea-backup", "tea-drill"):
            role = self.assets[env]
            claims = role["trust"]["Statement"][0]["Condition"]["StringEquals"]
            self.assertEqual(
                claims["token.actions.githubusercontent.com:environment"], env
            )
            self.assertIn(
                "protected-recovery.yml@",
                claims["token.actions.githubusercontent.com:job_workflow_ref"],
            )
            rules = role["permissions"]["Statement"]
            allowed = {
                k for rule in rules if rule["Effect"] == "Allow" for k in rule["Action"]
            }
            denied = {
                k for rule in rules if rule["Effect"] == "Deny" for k in rule["Action"]
            }
            self.assertTrue(
                {"s3:DeleteObject*", "lightsail:*", "lambda:InvokeFunction"} <= denied
            )
            self.assertEqual("ssm:GetParameter" in allowed, env == "tea-backup")
            self.assertEqual("s3:GetObjectVersion" in allowed, env == "tea-drill")
            self.assertEqual("s3:GetObject" in allowed, env == "tea-drill")
            (put,) = [r for r in rules if "s3:PutObject" in r["Action"]]
            self.assertEqual(put["Condition"]["StringEquals"]["s3:if-none-match"], "*")
            prefixes = ["archives", "receipts"] if env == "tea-backup" else ["drills"]
            self.assertEqual(
                put["Resource"],
                ["arn:aws:s3:::tea-store/" + p + "/*" for p in prefixes],
            )
        for bad in (
            dict(bucket="tea-events"),
            dict(parameter="*"),
            dict(alert=""),
            dict(database="unknown"),
        ):
            with self.assertRaises(ValueError):
                render(**(self.target | bad))

    def test_installation_does_not_schedule_monitoring(self):
        monitor = self.assets["monitor"]
        state = monitor["Parameters"]["HourlyState"]
        self.assertEqual(state["Type"], "String")
        self.assertEqual(state["Default"], "DISABLED")
        self.assertEqual(set(state["AllowedValues"]), {"DISABLED", "ENABLED"})
        hourly = monitor["Resources"]["Hourly"]["Properties"]
        self.assertEqual(hourly["State"], {"Ref": "HourlyState"})

    def test_monitor_template_and_alert(self):
        resources = self.assets["monitor"]["Resources"]
        self.assertEqual(
            resources["Hourly"]["Properties"]["ScheduleExpression"], "rate(1 hour)"
        )
        properties = resources["Monitor"]["Properties"]
        self.assertEqual(
            properties["Code"]["ZipFile"], (ROOT / "deployment/monitor.py").read_text()
        )
        self.assertNotIn("s3:PutObject", json.dumps(resources["MonitorRole"]))
        aws = Mock()
        cw, sns = Mock(), Mock()
        s3 = self.copy.s3
        aws.client.side_effect = {"cloudwatch": cw, "sns": sns, "s3": s3}.__getitem__
        with (
            patch.dict(sys.modules, boto3=aws),
            patch.dict(os.environ, properties["Environment"]["Variables"]),
        ):
            monitor.handler({}, None)
            self.assertIn("unavailable", sns.publish.call_args.kwargs["Message"])
            with patch("recovery.inspect", return_value=sorted(fixture.REQUIRED)):
                receipt = fixture.backup(
                    s3,
                    "tea-store",
                    fixture.DATABASE,
                    fixture.sample(b"copy"),
                    fixture.NOW,
                )
            monitor.handler({}, None)
            alert = sns.publish.call_args.kwargs["Message"]
            self.assertIn(receipt["run"], alert)
            self.assertIn("minutes", alert)
            self.assertNotIn("tea-store", alert)
            with (
                patch("monitor.fresh", return_value=True),
                patch("monitor.check_versions", return_value=True),
            ):
                monitor.handler({}, None)
        self.assertEqual(sns.publish.call_count, 2)
        self.assertEqual(
            [
                x.kwargs["MetricData"][0]["Value"]
                for x in cw.put_metric_data.call_args_list
            ],
            [0, 0, 1],
        )

    def test_older_version_behind_current_generation(self):
        s3 = Mock()
        current = {"VersionId": "current", "LastModified": fixture.NOW}
        pages = [{"Versions": [current]}]
        s3.get_paginator.return_value.paginate.return_value = pages
        self.assertTrue(monitor.check_versions(s3, "bucket", fixture.NOW))
        pages.append(
            {
                "Versions": [
                    {
                        "VersionId": "old",
                        "IsLatest": False,
                        "LastModified": fixture.NOW - timedelta(days=29),
                    }
                ]
            }
        )
        self.assertFalse(monitor.check_versions(s3, "bucket", fixture.NOW))

    def test_independent_attestation(self):
        stamp = datetime.now(timezone.utc)
        self.copy.modified = stamp
        identifier = uuid4()
        event = json.dumps([1, "account", str(identifier), stamp.isoformat()]).encode()
        key = "removals/00000000000000000001.json"
        self.copy.items[key] = event
        cursor = Mock()
        cursor.fetchone.return_value = ("on",)
        cursor.fetchall.return_value = [(1, 1, 1)]
        cursor.__iter__ = Mock(
            side_effect=lambda: iter([(1, "account", identifier, stamp)])
        )

        def publish(fence):
            return attest.publish(
                self.copy.s3,
                "tea-events",
                fixture.DATABASE,
                cursor,
                fence,
                stamp,
                previous_etag=None,
            )

        with self.assertRaises(ValueError):
            publish(lambda db: False)
        cursor.fetchall.return_value = [(1, 2, 1)]
        with self.assertRaises(ValueError):
            publish(lambda db: True)
        cursor.fetchall.return_value = [(1, 1, 1)]
        self.copy.items[key] = event.replace(b"account", b"grant")
        with self.assertRaises(ValueError):
            publish(lambda db: True)
        self.copy.s3.put_object.assert_not_called()
        self.copy.items[key] = event
        head = publish(lambda db: True)
        self.assertEqual(head.watermark, 1)
        with self.assertRaises(ValueError):
            publish(lambda db: True)
