"""Exercise candidate recovery evidence from independent synthetic sources."""

from datetime import timedelta
import json
import unittest
from unittest.mock import Mock, patch

import test_recovery_jobs as cases
from test_recovery_jobs import ACCOUNT, ALARM, BUCKET, DATABASE, DECISION, NOW, TOPIC
from test_controller import Ledger
from provider import recovery_jobs, recovery_publisher, relay
from release_store import Lease, Store


class CandidatePublisher(unittest.TestCase):
    def setUp(self):
        self.f = cases.Jobs()
        self.f.setUp()
        self.addCleanup(self.f.doCleanups)
        self.ledger = Ledger()
        store = Store(self.ledger.s3, "tea-release", "tea")
        store.initialize()
        lease = Lease(
            store,
            dict(
                run=DECISION,
                actor="7629380",
                candidate="",
                revision="a" * 40,
                action="prepare",
                issued=NOW.isoformat(),
            ),
        )
        lease.consume()
        self.enterContext(lease.hold())
        images = {
            key: "sha256:" + char * 64
            for key, char in (("api", "1"), ("web", "2"), ("gateway", "3"))
        }
        self.identity = dict(
            revision="a" * 40,
            images=images | dict(provision=images["api"], migrate=images["api"]),
            configuration="c" * 64,
            deployment="f" * 64,
            service_version=7,
            policy="v1",
            credential_version="v1",
            csp_mode="enforce",
            csp_policy_version="0" * 64,
            project="tea",
            host="www.teawheel.com",
            documents="1" * 64,
            rollback="2" * 64,
            source="3" * 64,
            input_digest="4" * 64,
            build={"run": "1"},
        )
        serving = dict(self.identity, images=images)
        self.request = dict(
            revision=self.identity["revision"],
            deployment=self.identity["deployment"],
            manifest="a" * 64,
            version=7,
            serving=relay.digest(serving),
            candidate=relay.digest(self.identity),
            issued=(NOW - timedelta(seconds=5)).isoformat(),
        )
        target = dict(Bucket="tea-release", ExpectedBucketOwner=ACCOUNT)
        request_version = relay.create(
            self.ledger.s3,
            target,
            f"releases/tea/inspection-requests/{DECISION}.json",
            self.request,
        )
        self.inspector_key = f"inspections/tea/recovery_identity/{DECISION}.json"
        self.inspector = dict(
            scope="host",
            service="tea",
            revision="a" * 40,
            configuration="c" * 64,
            run=DECISION,
            request_version=request_version,
            manifest="a" * 64,
            identity=self.identity,
            restore_image=self.f.drill["image"],
            observed=int(NOW.timestamp()) - 1,
            expires=int(NOW.timestamp()) + 100,
        )
        self.f.objects[self.inspector_key] = self.inspector
        self.f.modified[self.inspector_key] = NOW
        self.s3 = Mock()
        self.s3.get_object.side_effect = lambda **kw: (
            self.ledger.s3 if kw["Bucket"] == "tea-release" else self.f.s3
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
        self.edge = Mock()
        self.gate = dict(
            host="www.teawheel.com", deployment="f" * 64, mode="closed", version=1
        )
        self.edge.describe_key_value_store.return_value = {"ETag": "1"}
        self.edge.get_key.side_effect = lambda **kw: dict(Value=json.dumps(self.gate))
        self.lightsail = Mock()
        self.service = dict(
            arn=f"arn:aws:lightsail:eu-central-1:{ACCOUNT}:ContainerService/id",
            containerServiceName="tea",
            power="small",
            scale=1,
            state="RUNNING",
            currentDeployment=dict(
                state="ACTIVE",
                version=7,
                containers={
                    name: dict(
                        image=f":tea.{name}.1",
                        environment={"TEA_DEPLOYMENT": "f" * 64}
                        if name == "gateway"
                        else {},
                    )
                    for name in images
                },
            ),
        )
        self.lightsail.get_container_services.return_value = dict(
            containerServices=[self.service]
        )
        self.lightsail.get_container_images.return_value = dict(
            containerImages=[
                dict(image=f":tea.{name}.1", digest=value)
                for name, value in images.items()
            ]
        )
        self.clients = {
            "s3": self.s3,
            "cloudfront-keyvaluestore": self.edge,
            "cloudwatch": self.f.cw,
            "lightsail": self.lightsail,
        }.__getitem__
        self.record = dict(
            self.f.record,
            operation="recovery",
            data=dict(database=DATABASE, bucket=BUCKET, alarm=ALARM, topic=TOPIC),
        )
        self.settings = dict(
            release_bucket="tea-release",
            inspection_bucket="tea-inspection",
            edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
            host="www.teawheel.com",
        )

    def put(self, Bucket, Key, Body, **kwargs):
        self.assertEqual(Bucket, BUCKET)
        self.assertEqual(kwargs["IfNoneMatch"], "*")
        if Key in self.f.objects:
            raise ValueError("conflict")
        self.f.objects[Key] = json.loads(Body)
        self.f.modified[Key] = NOW
        return dict(
            VersionId="proof-v3",
            ETag="proof",
            ServerSideEncryption="AES256",
            ChecksumSHA256=kwargs["ChecksumSHA256"],
        )

    def publish(self):
        return recovery_publisher.publish(
            self.record, DECISION, self.clients, ACCOUNT, self.settings, lambda: True
        )

    def test_roundtrip_through_existing_recovery_reader(self):
        self.assertEqual(self.publish(), "proof-v3")
        self.assertIs(
            recovery_jobs.recovery(
                self.record,
                [self.request["candidate"], {"mode": "standard"}],
                self.clients,
                ACCOUNT,
            ),
            True,
        )
        with self.assertRaises(ValueError):
            self.publish()

    def test_no_inspector_no_evidence(self):
        del self.f.objects[self.inspector_key]
        with self.assertRaisesRegex(
            ValueError, "Candidate recovery evidence unavailable"
        ):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/recovery/{self.request['candidate']}.json",
            self.f.objects,
        )

    def test_stale_and_forged_inspector_are_denied(self):
        for change in (
            dict(expires=int(NOW.timestamp())),
            dict(revision="f" * 40),
            dict(request_version="wrong"),
            dict(restore_image="sha256:" + "e" * 64),
        ):
            with (
                self.subTest(change=change),
                patch.dict(self.inspector, change),
                self.assertRaises(ValueError),
            ):
                self.publish()

    def test_live_drift_and_alarm_failure_block_before_delivery(self):
        self.service["currentDeployment"]["version"] = 8
        with self.assertRaises(ValueError):
            self.publish()
        self.service["currentDeployment"]["version"] = 7
        self.f.alarm["StateValue"] = "ALARM"
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/recovery/{self.request['candidate']}.json",
            self.f.objects,
        )

    def test_delivery_failure_and_pins_expiring_are_denied(self):
        with (
            patch.object(self.s3, "put_object", side_effect=PermissionError("private")),
            self.assertRaises(ValueError),
        ):
            self.publish()
        with self.assertRaises(ValueError):
            recovery_publisher.publish(
                self.record,
                DECISION,
                self.clients,
                ACCOUNT,
                self.settings,
                lambda: False,
            )
        self.assertNotIn(
            f"release-verification/tea/recovery/{self.request['candidate']}.json",
            self.f.objects,
        )

    def test_inspector_version_change_blocks_publication(self):
        original = self.f.s3.get_object.side_effect
        calls = 0

        def changed(**kwargs):
            nonlocal calls
            response = original(**kwargs)
            if kwargs["Key"] == self.inspector_key:
                calls += 1
                if calls > 1:
                    response["VersionId"] = "replacement"
            return response

        self.f.s3.get_object.side_effect = changed
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/recovery/{self.request['candidate']}.json",
            self.f.objects,
        )

    def test_caller_cannot_supply_inspection_or_success(self):
        for event in (
            {"run": DECISION, "success": True},
            {"run": DECISION, "identity": self.identity},
            {},
            {"run": True},
        ):
            with (
                self.subTest(event=event),
                self.assertRaisesRegex(
                    ValueError, "Candidate recovery evidence unavailable"
                ),
            ):
                recovery_publisher.handler(event, Mock())

    def test_monitor_missing_and_restore_drift_deny(self):
        self.f.cw.get_metric_statistics.return_value = {"Datapoints": []}
        with self.assertRaises(ValueError):
            self.publish()
        self.f.cw.get_metric_statistics.return_value = {"Datapoints": [self.f.point]}
        self.f.drill["snapshot_verified"] = False
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"release-verification/tea/recovery/{self.request['candidate']}.json",
            self.f.objects,
        )

    def test_first_install_private_candidate_proof_meets_stricter_window(self):
        store = Store(self.ledger.s3, "tea-release", "tea")
        store.write(
            "candidates/" + self.request["candidate"],
            {"prepared_by": DECISION, "identity": self.identity},
        )
        _, etag, _ = store.read("state")
        store.write(
            "state",
            {"mode": "private", "candidate": self.request["candidate"]},
            etag=etag,
        )
        with patch("time.time", return_value=(NOW + timedelta(seconds=1)).timestamp()):
            self.assertEqual(self.publish(), "proof-v3")
            window = dict(
                prepared=(NOW - timedelta(minutes=11)).isoformat(),
                decision=(NOW + timedelta(seconds=1)).isoformat(),
            )
            self.assertIs(
                recovery_jobs.recovery(
                    self.record,
                    [self.request["candidate"], window],
                    self.clients,
                    ACCOUNT,
                ),
                True,
            )

    def test_handler_binds_account_version_and_recovery_source(self):
        import hashlib
        import os
        import sys
        import types

        arn = f"arn:aws:lambda:eu-central-1:{ACCOUNT}:function:tea-recovery-publisher:2"
        source = (
            f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/jobs/p/recovery"
        )
        value = json.dumps(self.record, sort_keys=True)
        pin = hashlib.sha256(value.encode()).hexdigest()
        env = dict(
            TEA_PUBLISHER_VERSION_ARN=arn,
            TEA_JOB_OPERATION="recovery",
            TEA_SERVICE="tea",
            TEA_REVISION="a" * 40,
            TEA_CONFIGURATION_SHA256="c" * 64,
            TEA_JOB_SOURCE_ARN=source,
            TEA_JOB_SOURCE_VERSION="3",
            TEA_JOB_SOURCE_SHA256=pin,
            TEA_RELEASE_BUCKET="tea-release",
            TEA_INSPECTION_BUCKET="tea-inspection",
            TEA_EDGE_ARN=self.settings["edge"],
            TEA_PUBLIC_HOST="www.teawheel.com",
        )
        ssm, sts = Mock(), Mock()
        ssm.get_parameter.return_value = {
            "Parameter": dict(
                ARN=source,
                Type="SecureString",
                Version=3,
                Value=value,
                LastModifiedDate=NOW,
            )
        }
        sts.get_caller_identity.return_value = {"Account": ACCOUNT}
        boto = types.ModuleType("boto3")
        boto.client = lambda name, **kwargs: {"ssm": ssm, "sts": sts}[name]
        botocore = types.ModuleType("botocore")
        config = types.ModuleType("botocore.config")
        config.Config = lambda **kwargs: kwargs
        modules = {"boto3": boto, "botocore": botocore, "botocore.config": config}
        with (
            patch.dict(os.environ, env, clear=True),
            patch.dict(sys.modules, modules),
            patch.object(recovery_publisher, "publish", return_value="v1") as publish,
        ):
            self.assertEqual(
                recovery_publisher.handler(
                    {"run": DECISION}, Mock(invoked_function_arn=arn)
                ),
                {"published": True, "version": "v1"},
            )
            with self.assertRaises(ValueError):
                recovery_publisher.handler(
                    {"run": DECISION, "success": True}, Mock(invoked_function_arn=arn)
                )
            ssm.get_parameter.return_value["Parameter"]["Version"] = 4
            with self.assertRaises(ValueError):
                recovery_publisher.handler(
                    {"run": DECISION}, Mock(invoked_function_arn=arn)
                )
            with self.assertRaises(ValueError):
                recovery_publisher.handler(
                    {"run": DECISION},
                    Mock(invoked_function_arn=arn.rsplit(":", 1)[0] + ":$LATEST"),
                )
            self.assertEqual(publish.call_count, 1)
