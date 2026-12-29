"""Simulate current service and versioned inspection records. No cloud clients."""

from datetime import datetime, timezone
from io import BytesIO
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from monitor import checksum
from provider import inspection
from test_private_jobs import ACCOUNT, NOW, REVISION


class InspectionChecks(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW))
        self.aws = Mock()
        self.client = Mock(return_value=self.aws)
        self.subject = "b" * 64
        self.record = dict(
            service="tea",
            revision=REVISION,
            configuration="d" * 64,
            operation="ready",
            observed=NOW - 30,
            data=dict(bucket="tea-evidence", database="a" * 64),
        )
        self.row = dict(
            scope="host",
            key=self.subject,
            evidence="e" * 64,
            observed=NOW - 10,
            expires=NOW + 200,
            data=dict(
                probe="config.probe",
                exit_code=0,
                database="a" * 64,
                pending_migrations=[],
            ),
        )
        self.aws.get_object.side_effect = self.read
        self.aws.head_object.return_value = dict(ETag="tag", VersionId="rev")
        self.overrides = {}

    def read(self, **kw):
        self.assertEqual(kw["ExpectedBucketOwner"], ACCOUNT)
        row = {
            key: self.record[key]
            for key in ("service", "revision", "configuration", "operation")
        } | self.row
        raw = json.dumps(row).encode()
        return (
            dict(
                Body=BytesIO(raw),
                ETag="tag",
                VersionId="rev",
                LastModified=datetime.fromtimestamp(NOW - 1, timezone.utc),
                ChecksumSHA256=checksum(raw),
                ServerSideEncryption="AES256",
                ContentLength=len(raw),
            )
            | self.overrides
        )

    def call(self, operation, *args):
        self.record["operation"] = operation
        return getattr(inspection, operation)(
            self.record, list(args), self.client, ACCOUNT
        )

    def test_independent_probe_and_record_identity(self):
        self.assertTrue(self.call("ready", self.subject))
        self.assertEqual(
            self.aws.get_object.call_args.kwargs["Key"],
            f"inspections/tea/ready/{self.subject}.json",
        )
        for drift in (
            dict(scope="fixture"),
            dict(key="f" * 64),
            dict(configuration="a" * 64),
            dict(operation="other"),
            dict(revision="e" * 40),
            dict(observed=NOW - 1000),
            dict(expires=NOW),
            dict(expires=NOW + 500),
            dict(evidence=""),
            dict(service="other"),
        ):
            with patch.dict(self.row, drift), self.assertRaises(ValueError):
                self.call("ready", self.subject)
        for drift in (
            dict(pending_migrations=["0004_pending"]),
            dict(exit_code=False),
            dict(exit_code=1),
            dict(database="f" * 64),
            dict(probe="healthz"),
        ):
            with patch.dict(self.row["data"], drift), self.assertRaises(ValueError):
                self.call("ready", self.subject)
        for drift in (
            dict(VersionId="null"),
            dict(ServerSideEncryption="other"),
            dict(ChecksumSHA256="other"),
            dict(ContentLength=1),
        ):
            with patch.dict(self.overrides, drift), self.assertRaises(ValueError):
                self.call("ready", self.subject)
        self.aws.head_object.return_value["VersionId"] = "new"
        with self.assertRaises(ValueError):
            self.call("ready", self.subject)

    def test_setup_receipts_never_manufactured_from_images(self):
        self.record["data"] = dict(bucket="tea-evidence")
        for job in ("provision", "migrate"):
            self.row["key"] = f"{job}/{self.subject}"
            receipt = dict(
                job=job,
                deployment=self.subject,
                revision=REVISION,
                image="sha256:" + "a" * 64,
                status="succeeded",
            )
            self.row["data"] = receipt
            self.assertEqual(self.call("setup_receipt", job, self.subject), receipt)
            for drift in (
                dict(status="failed"),
                dict(job="other"),
                dict(image="unknown"),
                dict(revision="c" * 40),
                dict(deployment="c" * 64),
            ):
                with patch.dict(receipt, drift), self.assertRaises(ValueError):
                    self.call("setup_receipt", job, self.subject)

    def test_live_observations_and_rollback(self):
        self.record["data"] = dict(
            bucket="tea-evidence",
            manifest=self.subject,
            expected=dict.fromkeys(inspection.OBSERVATIONS, "c" * 64),
        )
        for name in inspection.OBSERVATIONS:
            self.row.update(
                key=f"{self.subject}/2/{name}",
                data=dict(inspection=name, readback="c" * 64),
            )
            self.assertTrue(self.call("observe", name, self.subject, 2))
            with self.assertRaises(ValueError):
                self.call("observe", name, self.subject, 3)
            self.row["data"]["readback"] = "b" * 64
            with self.assertRaises(ValueError):
                self.call("observe", name, self.subject, 2)
        reference = dict(rollback="a" * 64, schema="d" * 64, action="rollback")
        self.record["data"] = reference | dict(bucket="tea-evidence")
        self.row.update(
            key=self.subject, data=reference | dict(rehearsal="passed", unreconciled=[])
        )
        self.assertTrue(self.call("compatible", self.subject, "rollback"))
        with self.assertRaises(ValueError):
            self.call("compatible", self.subject, "publish")
        self.row["data"]["unreconciled"] = ["record"]
        with self.assertRaises(ValueError):
            self.call("compatible", self.subject, "rollback")

    def test_activation_readback_never_reissues_deployment(self):
        self.record["data"] = dict(host="tea.example.test", deployment=self.subject)
        gateway = dict(
            environment=dict(
                TEA_DEPLOYMENT=self.subject, PUBLIC_HOST="tea.example.test"
            )
        )
        deployment = dict(
            containers=dict(api={}, gateway=gateway, web={}),
            version=2,
            state="ACTIVATING",
        )
        service = dict(
            arn=f"arn:aws:lightsail:eu-central-1:{ACCOUNT}:ContainerService/abc",
            containerServiceName="tea",
            power="small",
            scale=1,
            isDisabled=False,
            state="DEPLOYING",
            nextDeployment=deployment,
        )
        self.aws.get_container_services.return_value = dict(containerServices=[service])
        self.assertEqual(self.call("private_start", self.subject), "pending")
        deployment["state"] = "FAILED"
        with self.assertRaises(ValueError):
            self.call("private_start", self.subject)
        deployment["state"] = "ACTIVE"
        service.update(state="RUNNING", currentDeployment=service.pop("nextDeployment"))
        self.assertTrue(self.call("private_start", self.subject))
        for drift in (
            dict(isDisabled=True),
            dict(power="large"),
            dict(scale=2),
            dict(arn="wrong"),
        ):
            with patch.dict(service, drift), self.assertRaises(ValueError):
                self.call("private_start", self.subject)
        gateway["environment"]["TEA_DEPLOYMENT"] = "c" * 64
        with self.assertRaises(ValueError):
            self.call("private_start", self.subject)
        self.aws.create_container_service_deployment.assert_not_called()
