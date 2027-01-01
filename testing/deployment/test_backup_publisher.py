"""Exercise the independent publisher against real relay and recovery readers."""

from datetime import datetime, timedelta, timezone
import unittest
from unittest.mock import Mock, patch

from test_controller import Ledger
import test_recovery_jobs as cases
from test_recovery_jobs import NOW, ACCOUNT, BUCKET, DATABASE, DECISION
from provider import backup_publisher, recovery_jobs, relay
from release_store import Lease, Store


class Publisher(unittest.TestCase):
    def setUp(self):
        self.fixture = cases.Jobs()
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        self.f = self.fixture
        self.ledger = Ledger()
        self.store = Store(self.ledger.s3, "tea-private", "tea")
        self.store.initialize()
        self.lease = Lease(
            self.store,
            dict(
                run=DECISION,
                actor="7629380",
                candidate="",
                revision="a" * 40,
                action="prepare",
                issued=NOW.isoformat(),
            ),
        )
        self.lease.consume()
        self.enterContext(self.lease.hold())
        self.gate = dict(
            host="www.teawheel.com", deployment="f" * 64, mode="closed", version=1
        )
        self.edge = Mock()
        self.edge.describe_key_value_store.return_value = {"ETag": "1"}
        self.edge.get_key.side_effect = lambda **kw: dict(
            Value=__import__("json").dumps(self.gate)
        )
        self.s3 = Mock()
        self.s3.get_object.side_effect = lambda **kw: (
            self.ledger.s3 if kw["Bucket"] == "tea-private" else self.f.s3
        ).get_object(**kw)
        self.s3.put_object.side_effect = self.put
        for method in (
            "head_object",
            "get_paginator",
            "get_bucket_versioning",
            "get_public_access_block",
            "get_bucket_encryption",
            "get_bucket_lifecycle_configuration",
            "list_objects_v2",
        ):
            getattr(self.s3, method).side_effect = getattr(self.f.s3, method)
        self.clients = {
            "s3": self.s3,
            "cloudfront-keyvaluestore": self.edge,
            "cloudwatch": self.f.cw,
        }.__getitem__
        self.backup = dict(
            service="tea",
            revision="a" * 40,
            configuration="c" * 64,
            operation="backup",
            observed=int(NOW.timestamp()) - 100,
            expires=int(NOW.timestamp()) + 200,
            data=dict(
                database=DATABASE,
                mode="snapshot",
                bucket=BUCKET,
                relay=dict(
                    bucket="tea-private",
                    edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
                ),
            ),
        )
        self.record = dict(
            self.f.record,
            operation="verify_backup",
            data=dict(database=DATABASE, bucket=BUCKET),
        )
        args = [DECISION, relay.digest((self.gate, "1")), DATABASE, DECISION]
        relay.relay(self.backup, ["submit", *args], self.clients, ACCOUNT)
        relay.consume(
            self.backup,
            DECISION,
            self.clients,
            ACCOUNT,
            lambda *args: dict(self.f.backup, decision=DECISION),
        )
        key = f"release-verification/tea/verify_backup/{DECISION}.json"
        del self.f.objects[key]
        del self.f.modified[key]

    def put(self, Bucket, Key, Body, **kwargs):
        if Bucket == "tea-private":
            return self.ledger.s3.put_object(
                Bucket=Bucket, Key=Key, Body=Body, **kwargs
            )
        self.assertEqual(kwargs["IfNoneMatch"], "*")
        if Key in self.f.objects:
            raise ValueError("conflict")
        import json

        self.f.objects[Key] = json.loads(Body)
        self.f.modified[Key] = NOW
        return dict(
            VersionId="proof-v3",
            ETag="proof",
            ServerSideEncryption="AES256",
            ChecksumSHA256=kwargs["ChecksumSHA256"],
        )

    def publish(self):
        return backup_publisher.publish(
            self.record, self.backup, DECISION, self.clients, ACCOUNT, lambda: True
        )

    def test_published_object_passes_existing_reader_and_is_single_use(self):
        self.assertEqual(self.publish(), "proof-v3")
        self.assertIs(
            recovery_jobs.verify_backup(
                self.record,
                [dict(self.f.backup, decision=DECISION)],
                self.clients,
                ACCOUNT,
            ),
            True,
        )
        with self.assertRaisesRegex(ValueError, "Backup evidence unavailable"):
            self.publish()

    def test_drift_and_untrusted_inputs_do_not_publish(self):
        for change in (
            dict(revision="f" * 40),
            dict(configuration="e" * 64),
            dict(expires=int(NOW.timestamp())),
        ):
            with (
                self.subTest(change=change),
                patch.dict(self.record, change),
                self.assertRaises(ValueError),
            ):
                self.publish()
        self.gate["mode"] = "open"
        with self.assertRaises(ValueError):
            self.publish()
        self.gate["mode"] = "closed"
        self.f.head["ChecksumSHA256"] = "wrong"
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/verify_backup/{DECISION}.json", self.f.objects
        )

    def test_delivery_failure_and_inventory_drift_fail_closed(self):
        with (
            patch.object(self.s3, "put_object", side_effect=PermissionError("private")),
            self.assertRaisesRegex(ValueError, "Backup evidence unavailable"),
        ):
            self.publish()
        self.f.versions.append(
            dict(self.f.current, VersionId="noncurrent", IsLatest=False)
        )
        with self.assertRaises(ValueError):
            self.publish()

    def test_worker_result_tampering_and_source_expiry_are_rejected(self):
        key = f"maintenance/tea/{DECISION}/backup/result.json"
        row = self.ledger.rows[key]
        import json

        body = json.loads(row["Body"])
        body["result"]["checksum"] = "forged"
        row["Body"] = json.dumps(body).encode()
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/verify_backup/{DECISION}.json", self.f.objects
        )

    def test_event_cannot_supply_a_verdict_or_select_sources(self):
        for event in (
            {"run": DECISION, "success": True},
            {"run": DECISION, "source": "forged"},
            {},
            {"run": True},
        ):
            with (
                self.subTest(event=event),
                self.assertRaisesRegex(ValueError, "Backup evidence unavailable"),
            ):
                backup_publisher.handler(event, Mock())

    def test_handler_uses_only_numbered_lambda_and_pinned_sources(self):
        import hashlib
        import json
        import os
        import sys
        import types

        root = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/jobs/p/"
        rows = {}
        for source in (self.record, self.backup):
            value = json.dumps(source, sort_keys=True)
            arn = root + source["operation"]
            rows[arn] = dict(
                ARN=arn,
                Type="SecureString",
                Version=3,
                Value=value,
                LastModifiedDate=NOW,
            )
        pin = lambda operation: hashlib.sha256(
            rows[root + operation]["Value"].encode()
        ).hexdigest()
        arn = f"arn:aws:lambda:eu-central-1:{ACCOUNT}:function:tea-evidence:2"
        env = dict(
            TEA_PUBLISHER_VERSION_ARN=arn,
            TEA_JOB_OPERATION="verify_backup",
            TEA_SERVICE="tea",
            TEA_REVISION="a" * 40,
            TEA_CONFIGURATION_SHA256="c" * 64,
            TEA_JOB_SOURCE_ARN=root + "verify_backup",
            TEA_JOB_SOURCE_VERSION="3",
            TEA_JOB_SOURCE_SHA256=pin("verify_backup"),
            TEA_BACKUP_SOURCE_VERSION="3",
            TEA_BACKUP_SOURCE_SHA256=pin("backup"),
        )
        ssm, sts = Mock(), Mock()
        ssm.get_parameter.side_effect = lambda Name, **kwargs: {"Parameter": rows[Name]}
        sts.get_caller_identity.return_value = {"Account": ACCOUNT}
        boto = types.ModuleType("boto3")
        boto.client = lambda name, **kwargs: {"ssm": ssm, "sts": sts}[name]
        botocore = types.ModuleType("botocore")
        config = types.ModuleType("botocore.config")
        config.Config = lambda **kwargs: kwargs
        with (
            patch.dict(os.environ, env, clear=True),
            patch.dict(
                sys.modules,
                {"boto3": boto, "botocore": botocore, "botocore.config": config},
            ),
            patch.object(backup_publisher, "publish", return_value="v1") as publish,
        ):
            self.assertEqual(
                backup_publisher.handler(
                    {"run": DECISION}, Mock(invoked_function_arn=arn)
                ),
                {"published": True, "version": "v1"},
            )
            publish.assert_called_once()
            rows[root + "backup"]["Version"] = 4
            with self.assertRaises(ValueError):
                backup_publisher.handler(
                    {"run": DECISION}, Mock(invoked_function_arn=arn)
                )
            with self.assertRaises(ValueError):
                backup_publisher.handler(
                    {"run": DECISION},
                    Mock(invoked_function_arn=arn.rsplit(":", 1)[0] + ":$LATEST"),
                )
            self.assertEqual(publish.call_count, 1)

    def test_pins_are_rechecked_before_writing(self):
        with self.assertRaises(ValueError):
            backup_publisher.publish(
                self.record, self.backup, DECISION, self.clients, ACCOUNT, lambda: False
            )
        self.assertNotIn(
            f"release-verification/tea/verify_backup/{DECISION}.json", self.f.objects
        )
