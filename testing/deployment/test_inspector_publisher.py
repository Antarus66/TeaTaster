"""Synthetic end-to-end checks for the independent inspector."""

import json
from unittest import TestCase
from unittest.mock import Mock, patch

import test_recovery_publisher as fixtures
from test_recovery_jobs import ACCOUNT, DECISION, NOW
from provider import inspection, inspector_publisher, recovery_publisher, relay
from recovery import source as database_source


class Inspector(TestCase):
    def setUp(self):
        self.base = fixtures.CandidatePublisher()
        self.base.setUp()
        self.addCleanup(self.base.doCleanups)
        self.f = self.base.f
        self.s3 = self.base.s3
        del self.f.objects[self.base.inspector_key]
        del self.f.modified[self.base.inspector_key]
        self.config = dict(
            service="tea",
            region="eu-central-1",
            host="www.teawheel.com",
            deployment="f" * 64,
            database="ep-sample.eu-central-1.aws.neon.tech",
        )
        configuration = relay.digest(self.config)
        self.build = {"run": "1"}
        self.manifest = dict(
            configuration=configuration,
            revision="a" * 40,
            service="tea",
            host=self.config["host"],
            deployment=self.config["deployment"],
            database=database_source(self.config["database"]),
            operation="publish",
            policy="v1",
            credential_version="v1",
            csp_policy_version="0" * 64,
            documents="1" * 64,
            rollback="2" * 64,
            source="3" * 64,
            input="4" * 64,
            expires=int(NOW.timestamp()) + 500,
        )
        self.identity = dict(self.base.identity, configuration=configuration)
        self.images = {
            key: self.identity["images"][key] for key in ("api", "web", "gateway")
        }
        self.ids = {
            key: "sha256:" + char * 64
            for key, char in (("api", "a"), ("web", "b"), ("gateway", "c"))
        }
        self.names = {name: f":tea.{name}.1" for name in self.images}
        self.candidate = relay.digest(self.identity)
        self.serving = dict(self.identity, images=self.images)
        self.request = dict(
            self.base.request,
            manifest=relay.digest(self.manifest),
            serving=relay.digest(self.serving),
            candidate=self.candidate,
        )
        target = {"Bucket": "tea-release", "ExpectedBucketOwner": ACCOUNT}
        key = f"releases/tea/inspection-requests/{DECISION}.json"
        old = self.base.ledger.rows[key]
        payload = relay.encode(self.request)
        self.base.ledger.s3.put_object(
            **target,
            Key=key,
            Body=payload,
            IfMatch=old["ETag"],
            ServerSideEncryption="AES256",
            ChecksumSHA256=relay.checksum(payload),
        )
        self.request_version = self.base.ledger.rows[key]["VersionId"]
        self.record = dict(
            operation="inspector",
            service="tea",
            revision="a" * 40,
            configuration=configuration,
            observed=int(NOW.timestamp()) - 100,
            expires=int(NOW.timestamp()) + 200,
            data=dict(
                config=self.config,
                secrets=dict(
                    origin={"arn": "origin", "version": 1}, api={}, journal={}
                ),
                github={},
                workflow_pins={},
                reviewers_unavailable=True,
                release_bucket="tea-release",
                inspection_bucket="tea-inspection",
                input_bucket="tea-inputs",
                edge=self.base.settings["edge"],
                review={},
            ),
        )
        self.ssm = Mock()
        self.clients = (
            lambda name: self.ssm if name == "ssm" else self.base.clients(name)
        )
        self.github = Mock()
        self.github.trusted_workflows.return_value = True
        self.enterContext(
            patch.object(inspector_publisher, "selected", return_value=self.build)
        )
        self.enterContext(
            patch.object(
                inspector_publisher, "stage_archives", return_value=(self.ids, None)
            )
        )
        self.original_parameter = inspector_publisher.parameter
        self.enterContext(
            patch.object(inspector_publisher, "parameter", return_value="secret")
        )
        desired = {"containers": {"gateway": {"environment": {"CSP_MODE": "enforce"}}}}
        self.enterContext(
            patch.object(inspector_publisher, "deployment", return_value=desired)
        )
        self.live = self.enterContext(
            patch.object(inspector_publisher, "inspect_service", return_value=7)
        )
        self.association = self.put_input(
            "association",
            dict(build=self.build, ids=self.ids, names=self.names, digests=self.images),
        )
        self.probe = self.put_input(
            "probe",
            dict(
                candidate=self.candidate,
                service_version=7,
                image=self.ids["api"],
                database=self.manifest["database"],
                probe="config.probe",
                exit_code=0,
                pending_migrations=[],
            ),
        )
        for job in ("provision", "migrate"):
            serving_digest = relay.digest(self.serving)
            row = self.history(
                "setup_receipt",
                f"{job}/{serving_digest}",
                dict(
                    job=job,
                    deployment=serving_digest,
                    revision="a" * 40,
                    image=self.images["api"],
                    status="succeeded",
                ),
            )
            self.add_object(
                f"inspections/tea/setup_receipt/{job}/{serving_digest}.json", row
            )
        original_get = self.f.s3.get_object.side_effect

        def get(**kwargs):
            row = original_get(**kwargs)
            return row | {"ETag": "proof"}

        self.f.s3.get_object.side_effect = get
        original_head = self.f.s3.head_object
        self.s3.head_object.side_effect = lambda **kwargs: (
            {"VersionId": "proof-v3", "ETag": "proof"}
            if kwargs["Key"].startswith("inspections/")
            else original_head(**kwargs)
        )
        self.s3.put_object.side_effect = self.put

    def history(self, operation, key, data):
        return dict(
            scope="host",
            operation=operation,
            key=key,
            service="tea",
            revision="a" * 40,
            configuration=self.record["configuration"],
            observed=int(NOW.timestamp()) - 1,
            expires=int(NOW.timestamp()) + 100,
            evidence="b" * 64,
            data=data,
        )

    def add_object(self, key, value):
        self.f.objects[key] = value
        self.f.modified[key] = NOW

    def put_input(self, name, data):
        row = dict(
            scope="host",
            service="tea",
            revision="a" * 40,
            configuration=self.record["configuration"],
            run=DECISION,
            request_version=self.request_version,
            observed=int(NOW.timestamp()) - 1,
            expires=int(NOW.timestamp()) + 100,
            data=data,
        )
        self.add_object(f"inspector-inputs/tea/{name}/{DECISION}.json", row)
        return row

    def put(self, Bucket, Key, Body, **kwargs):
        self.assertEqual(Bucket, "tea-inspection")
        self.assertEqual(kwargs["IfNoneMatch"], "*")
        if Key in self.f.objects:
            raise ValueError("conflict")
        self.add_object(Key, json.loads(Body))
        return dict(
            VersionId="proof-v3",
            ETag="proof",
            ServerSideEncryption="AES256",
            ChecksumSHA256=kwargs["ChecksumSHA256"],
        )

    def publish(self, check_pins=lambda: True):
        return inspector_publisher.publish(
            self.record,
            self.manifest,
            DECISION,
            self.clients,
            ACCOUNT,
            self.github,
            check_pins,
            lambda *args: None,
        )

    def test_roundtrip_existing_readiness_and_recovery_inspector_readers(self):
        result = self.publish()
        self.assertEqual(
            result, {"identity_version": "proof-v3", "ready_version": "proof-v3"}
        )
        ready_record = dict(
            self.record,
            operation="ready",
            data={"bucket": "tea-inspection", "database": self.manifest["database"]},
        )
        self.assertIs(
            inspection.ready(ready_record, [self.candidate], self.clients, ACCOUNT),
            True,
        )
        recovery_record = dict(self.record, operation="recovery")
        read = recovery_publisher.inspect(
            recovery_record,
            DECISION,
            self.clients,
            ACCOUNT,
            self.base.settings,
            self.request,
            self.request_version,
            NOW,
        )
        self.assertEqual(read[0]["identity"], self.identity)
        self.assertEqual(read[0]["restore_image"], self.ids["api"])

    def test_missing_stale_and_forged_inputs_never_publish(self):
        for changes in (
            dict(expires=int(NOW.timestamp())),
            dict(request_version="wrong"),
            dict(revision="f" * 40),
        ):
            with (
                self.subTest(changes=changes),
                patch.dict(self.probe, changes),
                self.assertRaises(ValueError),
            ):
                self.publish()
        self.probe["data"]["exit_code"] = 1
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"inspections/tea/recovery_identity/{DECISION}.json", self.f.objects
        )

    def test_ci_image_setup_or_service_drift_blocks(self):
        for mutation in (
            dict(build={"run": "other"}),
            dict(ids=self.ids | {"api": "sha256:" + "e" * 64}),
        ):
            with (
                self.subTest(mutation=mutation),
                patch.dict(self.association["data"], mutation),
                self.assertRaises(ValueError),
            ):
                self.publish()
        self.live.return_value = 8
        with self.assertRaises(ValueError):
            self.publish()
        self.live.return_value = 7
        del self.f.objects[
            f"inspections/tea/setup_receipt/migrate/{relay.digest(self.serving)}.json"
        ]
        with self.assertRaises(ValueError):
            self.publish()

    def test_pins_and_delivery_failure_are_fail_closed(self):
        with self.assertRaises(ValueError):
            self.publish(lambda: False)
        with (
            patch.object(self.s3, "put_object", side_effect=PermissionError("private")),
            self.assertRaises(ValueError),
        ):
            self.publish()
        self.assertNotIn(f"inspections/tea/ready/{self.candidate}.json", self.f.objects)

    def test_input_versions_change_during_inspection(self):
        previous = self.f.s3.get_object.side_effect
        key = f"inspector-inputs/tea/association/{DECISION}.json"
        reads = 0

        def changed(**kwargs):
            nonlocal reads
            row = previous(**kwargs)
            if kwargs["Key"] == key:
                reads += 1
                if reads > 1:
                    row["VersionId"] = "replaced"
            return row

        self.f.s3.get_object.side_effect = changed
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(
            f"inspections/tea/recovery_identity/{DECISION}.json", self.f.objects
        )

    def test_archive_or_permission_failure_does_not_create_evidence(self):
        with (
            patch.object(
                inspector_publisher,
                "stage_archives",
                side_effect=ValueError("checksum"),
            ),
            self.assertRaises(ValueError),
        ):
            self.publish()
        with (
            patch.object(
                self.f.s3, "get_object", side_effect=PermissionError("private")
            ),
            self.assertRaises(ValueError),
        ):
            self.publish()
        self.assertNotIn(
            f"inspections/tea/recovery_identity/{DECISION}.json", self.f.objects
        )

    def test_parameter_requires_latest_exact_version(self):
        ssm = Mock()
        arn = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/secret"
        ssm.get_parameter.return_value = {
            "Parameter": dict(ARN=arn, Type="SecureString", Version=1, Value="secret")
        }
        self.assertEqual(
            self.original_parameter(ssm, {"arn": arn, "version": 1}, ACCOUNT),
            "secret",
        )
        ssm.get_parameter.assert_called_with(Name=arn, WithDecryption=True)
        for update in (dict(Version=2), dict(Type="String"), dict(ARN=arn + "-other")):
            with (
                patch.dict(ssm.get_parameter.return_value["Parameter"], update),
                self.assertRaises(ValueError),
            ):
                self.original_parameter(ssm, {"arn": arn, "version": 1}, ACCOUNT)
        with self.assertRaises(ValueError):
            self.original_parameter(ssm, {"arn": "outside", "version": 1}, ACCOUNT)

    def test_handler_accepts_only_run_and_numbered_pinned_sources(self):
        import os
        import sys
        import types

        arn = f"arn:aws:lambda:eu-central-1:{ACCOUNT}:function:tea-inspector:2"
        root = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/jobs/"
        record = dict(
            self.record,
            data=self.record["data"]
            | {
                "review": {
                    "arn": root + "p/reviewed",
                    "version": 3,
                    "sha256": "a" * 64,
                },
                "github": {"arn": "unused", "version": 1},
            },
        )
        review = dict(operation="reviewed")
        env = dict(
            TEA_PUBLISHER_VERSION_ARN=arn,
            TEA_JOB_OPERATION="inspector",
            TEA_JOB_SOURCE_ARN=root + "inspector",
            TEA_SERVICE="tea",
            TEA_REVISION="a" * 40,
            TEA_CONFIGURATION_SHA256=self.record["configuration"],
        )
        ssm, sts = Mock(), Mock()
        sts.get_caller_identity.return_value = {"Account": ACCOUNT}
        boto = types.ModuleType("boto3")
        boto.client = lambda name, **kwargs: {"ssm": ssm, "sts": sts}[name]
        botocore = types.ModuleType("botocore")
        config = types.ModuleType("botocore.config")
        config.Config = lambda **kwargs: kwargs
        modules = {"boto3": boto, "botocore": botocore, "botocore.config": config}
        github = Mock()

        def sources(ssm, env):
            return record if env["TEA_JOB_OPERATION"] == "inspector" else review

        with (
            patch.dict(os.environ, env, clear=True),
            patch.dict(sys.modules, modules),
            patch.object(
                inspector_publisher.source_records,
                "approved_record",
                side_effect=sources,
            ),
            patch.object(
                inspector_publisher.source_records,
                "reviewed",
                return_value=self.manifest,
            ),
            patch.object(inspector_publisher, "parameter", return_value="secret"),
            patch.object(inspector_publisher, "Authority"),
            patch.object(inspector_publisher, "GitHub", return_value=github),
            patch.object(
                inspector_publisher,
                "publish",
                return_value={"identity_version": "v1", "ready_version": "v2"},
            ) as publish,
        ):
            context = Mock(invoked_function_arn=arn)
            self.assertTrue(
                inspector_publisher.handler({"run": DECISION}, context)["published"]
            )
            for event in (
                {"run": DECISION, "success": True},
                {"run": DECISION, "identity": self.identity},
                {},
            ):
                with self.subTest(event=event), self.assertRaises(ValueError):
                    inspector_publisher.handler(event, context)
            with self.assertRaises(ValueError):
                inspector_publisher.handler(
                    {"run": DECISION},
                    Mock(invoked_function_arn=arn.rsplit(":", 1)[0] + ":$LATEST"),
                )
            self.assertEqual(publish.call_count, 1)
