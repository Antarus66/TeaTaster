"""Simulate independent S3 and CloudWatch readbacks. No provider session."""

from datetime import UTC, datetime, timedelta
from io import BytesIO
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from monitor import REQUIRED, checksum
from provider.recovery_jobs import recovery, verify_backup
from storage import version_reference


NOW = datetime(2026, 12, 29, 17, tzinfo=UTC)
ACCOUNT = "123456789012"
BUCKET = "tea-test-backups"
RUN = "1" * 32
DATABASE = "d" * 64
CANDIDATE = "e" * 64
DECISION = "12345"
DRILL = "drills/" + "2" * 32 + ".json"
RECEIPT = f"receipts/{RUN}.json"
ARCHIVE = f"archives/{RUN}.dump"
TOPIC = f"arn:aws:sns:eu-central-1:{ACCOUNT}:tea-alerts"
ALARM = "tea-Fresh"


class Jobs(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW.timestamp()))
        self.s3 = Mock()
        self.cw = Mock()
        self.client = {"s3": self.s3, "cloudwatch": self.cw}.__getitem__
        self.backup = dict(
            database=DATABASE,
            run=RUN,
            created=(NOW - timedelta(minutes=10)).isoformat(),
            key=ARCHIVE,
            version="dump-v1",
            bytes=4,
            checksum=checksum(b"dump"),
            postgres=17,
            counts="c" * 64,
            tables=sorted(REQUIRED),
            migrations=["0016_terms_receipt"],
        )
        self.drill = dict(
            database=DATABASE,
            created=(NOW - timedelta(minutes=4)).isoformat(),
            verified_at=(NOW - timedelta(minutes=5)).isoformat(),
            run=RUN,
            seconds=12.1,
            head_version="head-v2",
            watermark=7,
            journal_sha256="b" * 64,
            image="sha256:" + "a" * 64,
            snapshot_verified=True,
            runtime_verified=True,
            replays=2,
            sessions=0,
        )
        self.record = dict(
            service="tea",
            configuration="c" * 64,
            revision="a" * 40,
            observed=int(NOW.timestamp()) - 1200,
            expires=int(NOW.timestamp()) + 1200,
        )
        self.objects = {RECEIPT: self.backup, DRILL: self.drill}
        self.proofs = {}
        self.modified = {
            RECEIPT: NOW - timedelta(minutes=8),
            DRILL: NOW - timedelta(minutes=3),
        }
        ref = version_reference(BUCKET, ARCHIVE, self.backup["version"])
        for operation, subject in (
            ("verify_backup", DECISION),
            ("recovery", CANDIDATE),
        ):
            key = f"release-verification/tea/{operation}/{subject}.json"
            proof = dict(
                operation=operation,
                subject=subject,
                service="tea",
                revision="a" * 40,
                configuration="c" * 64,
                database=DATABASE,
                run=RUN,
                receipt_version="receipt-v1",
                retained={ref: ["current", self.backup["created"]]},
            )
            if operation == "recovery":
                proof.update(
                    drill_key=DRILL, drill_version="drill-v2", image=self.drill["image"]
                )
            self.objects[key] = self.proofs[operation] = proof
            self.modified[key] = NOW
        self.s3.get_bucket_versioning.return_value = {"Status": "Enabled"}
        self.s3.get_public_access_block.return_value = {
            "PublicAccessBlockConfiguration": dict(
                BlockPublicAcls=True,
                IgnorePublicAcls=True,
                BlockPublicPolicy=True,
                RestrictPublicBuckets=True,
            )
        }
        self.s3.get_bucket_encryption.return_value = {
            "ServerSideEncryptionConfiguration": {
                "Rules": [
                    {"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": "AES256"}}
                ]
            }
        }
        self.s3.get_bucket_lifecycle_configuration.return_value = {
            "Rules": [
                dict(
                    ID="PurgeArchives",
                    Prefix="archives/",
                    Status="Enabled",
                    Expiration={"Days": 27},
                    NoncurrentVersionExpiration={"NoncurrentDays": 1},
                )
            ]
        }
        self.current = dict(
            Key=ARCHIVE,
            IsLatest=True,
            VersionId="dump-v1",
            LastModified=NOW - timedelta(minutes=9),
        )
        self.versions = [self.current]
        self.s3.get_paginator.return_value.paginate.return_value = [
            dict(IsTruncated=False, Versions=self.versions)
        ]
        self.s3.get_object.side_effect = self.read
        self.s3.list_objects_v2.side_effect = lambda Prefix, **kw: dict(
            IsTruncated=False,
            Contents=[
                dict(Key=key, LastModified=modified)
                for key, modified in self.modified.items()
                if key.startswith(Prefix)
            ],
        )
        self.head = dict(
            VersionId="dump-v1",
            ContentLength=4,
            ServerSideEncryption="AES256",
            ChecksumSHA256=checksum(b"dump"),
            LastModified=self.current["LastModified"],
        )
        self.s3.head_object.return_value = self.head
        self.alarm = dict(
            AlarmArn=f"arn:aws:cloudwatch:eu-central-1:{ACCOUNT}:alarm:{ALARM}",
            AlarmName=ALARM,
            StateValue="OK",
            Namespace="TeaTaster/Recovery",
            MetricName="Fresh",
            Dimensions=[],
            Statistic="Minimum",
            Period=7200,
            EvaluationPeriods=1,
            ComparisonOperator="LessThanThreshold",
            Threshold=1.0,
            TreatMissingData="breaching",
            ActionsEnabled=True,
            AlarmActions=[TOPIC],
        )
        self.cw.describe_alarms.return_value = dict(MetricAlarms=[self.alarm])
        self.point = dict(
            Timestamp=NOW - timedelta(minutes=30), Minimum=1.0, Maximum=1.0
        )
        self.cw.get_metric_statistics.return_value = dict(Datapoints=[self.point])

    def read(self, Key, **kwargs):
        data = self.objects[Key]
        raw = data if isinstance(data, bytes) else json.dumps(data).encode()
        return dict(
            Body=BytesIO(raw),
            ContentLength=len(raw),
            LastModified=self.modified[Key],
            ServerSideEncryption="AES256",
            ChecksumSHA256=checksum(raw),
            VersionId={RECEIPT: "receipt-v1", DRILL: "drill-v2"}.get(Key, "proof-v3"),
        )

    def verify(self, operation="recovery", args=None):
        data = dict(database=DATABASE, bucket=BUCKET)
        if operation == "recovery":
            function = recovery
            data.update(alarm=ALARM, topic=TOPIC)
            default = [CANDIDATE, {"mode": "standard"}]
        else:
            function = verify_backup
            default = [dict(self.backup, decision=DECISION)]
        record = dict(self.record, operation=operation, data=data)
        return function(record, default if args is None else args, self.client, ACCOUNT)

    def rejected(self, *args):
        with self.assertRaisesRegex(ValueError, "^Unverified recovery$"):
            self.verify(*args)

    def test_preflight_observes_monitor_without_minting_recovery_proof(self):
        from provider.job import awaiting_proof

        args = [DATABASE, {"mode": "monitor"}]
        self.assertFalse(awaiting_proof({"operation": "recovery"}, args, self.client, ACCOUNT))
        self.assertEqual(self.verify(args=args), {"monitor": DATABASE})
        self.assertFalse(self.s3.mock_calls)
        self.rejected("recovery", [CANDIDATE, {"mode": "monitor"}])
        self.alarm["StateValue"] = "ALARM"
        self.rejected("recovery", args)

    def test_initial_recovery_postdates_preparation_and_predates_approval(self):
        def at(minutes):
            return (NOW - timedelta(minutes=minutes)).isoformat()

        window = dict(prepared=at(11), decision=at(1))
        key = f"release-verification/tea/recovery/{CANDIDATE}.json"
        self.modified[key] = NOW - timedelta(minutes=2)
        self.assertIs(self.verify(args=[CANDIDATE, window]), True)
        for drift in (
            dict(prepared=at(10)),
            dict(decision=at(2)),
            dict(decision=at(-1)),
            dict(other=True),
        ):
            self.rejected("recovery", [CANDIDATE, window | drift])
        self.drill["run"] = "f" * 32
        self.rejected("recovery", [CANDIDATE, window])

    def test_owner_bound_readbacks_only(self):
        self.assertIs(self.verify("verify_backup"), True)
        self.assertFalse(self.cw.mock_calls)
        self.assertIs(self.verify(), True)
        for method, args, kwargs in self.s3.mock_calls:
            if method == "get_paginator":
                self.assertEqual(args, ("list_object_versions",))
                continue
            self.assertEqual(kwargs["ExpectedBucketOwner"], ACCOUNT)
            self.assertEqual(kwargs["Bucket"], BUCKET)
            if method == "get_object":
                self.assertNotEqual(kwargs["Key"], ARCHIVE)
                self.assertEqual(kwargs["ChecksumMode"], "ENABLED")
        self.s3.head_object.assert_called_with(
            Bucket=BUCKET,
            ExpectedBucketOwner=ACCOUNT,
            Key=ARCHIVE,
            VersionId="dump-v1",
            ChecksumMode="ENABLED",
        )
        self.cw.describe_alarms.assert_called_once_with(AlarmNames=[ALARM])
        self.assertEqual(
            self.cw.get_metric_statistics.call_args.kwargs["MetricName"], "Fresh"
        )

    def test_no_caller_verdict_or_substitution(self):
        for args in ([True], [CANDIDATE, True], ["f" * 64], ["../"], []):
            self.rejected("recovery", args)
        for changes in (
            dict(empty=True),
            dict(decision="23"),
            dict(bytes=4.0),
            dict(key="../"),
            dict(checksum=checksum(b"other")),
            dict(counts="f" * 64),
        ):
            self.rejected(
                "verify_backup", [dict(self.backup, decision=DECISION) | changes]
            )
        self.rejected("verify_backup", [True])

    def test_proof_binding_and_age(self):
        for operation, proof in self.proofs.items():
            for field in proof:
                with (
                    self.subTest(operation=operation, field=field),
                    patch.dict(proof, {field: "wrong"}),
                ):
                    self.rejected(operation)
            key = next(key for key, data in self.objects.items() if data is proof)
            for age in (-1, 1700):
                with patch.dict(self.modified, {key: NOW - timedelta(seconds=age)}):
                    self.rejected(operation)
            with patch.dict(
                self.objects, {key: b'{"subject":1,' + json.dumps(proof).encode()[1:]}
            ):
                self.rejected(operation)

    def test_s3_denial_or_integrity_failure(self):
        for method in (
            "get_object",
            "get_bucket_versioning",
            "head_object",
            "list_objects_v2",
            "get_paginator",
        ):
            with patch.object(
                self.s3, method, side_effect=PermissionError("sensitive")
            ):
                for operation in self.proofs:
                    self.rejected(operation)
        for changes in (
            dict(VersionId="null"),
            dict(ChecksumSHA256="bad"),
            dict(ServerSideEncryption=None),
            dict(ContentLength=65537),
        ):
            self.s3.get_object.side_effect = lambda **kw: self.read(**kw) | changes
            for operation in self.proofs:
                self.rejected(operation)

    def test_receipt_replaced_while_checking(self):
        seen = set()

        def replace(Key, **kwargs):
            obj = self.read(Key)
            if Key.startswith("release-verification/"):
                if Key in seen:
                    obj["VersionId"] = "proof-v4"
                seen.add(Key)
            return obj

        self.s3.get_object.side_effect = replace
        for operation in self.proofs:
            self.rejected(operation)

    def test_pre_change_and_daily_backups_have_distinct_cutoffs(self):
        for age in (timedelta(minutes=25), timedelta(hours=26)):
            created = (NOW - age).isoformat()
            self.backup["created"] = created
            for proof in self.proofs.values():
                for entry in proof["retained"].values():
                    entry[1] = created
            self.rejected("verify_backup")
            if age < timedelta(hours=26):
                self.assertIs(self.verify(), True)
            else:
                self.rejected()

    def test_noncurrent_version_alarm_precedes_mandatory_disposal(self):
        old = dict(
            self.current,
            VersionId="old",
            IsLatest=False,
            LastModified=NOW - timedelta(days=29),
        )
        self.versions.append(old)
        ref = version_reference(BUCKET, ARCHIVE, "old")
        for operation, proof in self.proofs.items():
            proof["retained"][ref] = ["noncurrent", old["LastModified"].isoformat()]
            self.rejected(operation)

    def test_archive_version_lifecycle_and_drift(self):
        for changes in (
            dict(VersionId="other"),
            dict(ChecksumSHA256="other"),
            dict(ContentLength=5),
            dict(LastModified=NOW - timedelta(hours=27)),
            dict(ServerSideEncryption=None),
        ):
            with patch.dict(self.head, changes):
                for operation in self.proofs:
                    self.rejected(operation)
        self.versions.append(dict(self.current, VersionId="older", IsLatest=False))
        self.rejected()
        self.versions.pop()
        self.s3.get_bucket_lifecycle_configuration.return_value["Rules"][0][
            "Status"
        ] = "Disabled"
        self.rejected()

    def test_latest_valid_monitor_inputs_required(self):
        for changes in (
            dict(created=(NOW - timedelta(hours=26)).isoformat()),
            dict(database="0" * 64),
            dict(tables=[]),
            dict(migrations=[]),
            dict(postgres=True),
            dict(counts="bad"),
        ):
            with patch.dict(self.backup, changes):
                self.rejected()
                self.rejected("verify_backup")
        for changes in (
            dict(sessions=1),
            dict(replays=1),
            dict(runtime_verified=False),
            dict(created=(NOW - timedelta(days=33)).isoformat()),
        ):
            with patch.dict(self.drill, changes):
                self.rejected()
        for prefix in ("receipts", "drills"):
            with patch.dict(self.modified, {prefix + "/" + "3" * 32 + ".json": NOW}):
                self.rejected()

    def test_alarm_and_metric_are_independent(self):
        for changes in (
            dict(AlarmActions=[]),
            dict(StateValue="ALARM"),
            dict(ActionsEnabled=False),
            dict(TreatMissingData="ignore"),
            dict(Period=86400),
            dict(AlarmArn="other"),
            dict(Dimensions=[{}]),
            dict(Statistic="Average"),
            dict(Unit="Seconds"),
        ):
            with patch.dict(self.alarm, changes):
                self.rejected()
        for points in (
            [],
            [dict(self.point, Minimum=True)],
            [dict(self.point, Minimum=0), self.point],
            [dict(self.point, Timestamp=NOW - timedelta(hours=2))],
        ):
            self.cw.get_metric_statistics.return_value = dict(Datapoints=points)
            self.rejected()
        self.cw.get_metric_statistics.side_effect = PermissionError("sensitive")
        self.rejected()
