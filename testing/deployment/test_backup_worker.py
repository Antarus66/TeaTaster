"""Exercise the isolated pre-change worker with no database or provider sessions."""

from datetime import UTC, datetime
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock, call, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider.backup_worker import execute
import recovery
from snapshot import Capture

ACCOUNT = "123456789012"
HOST = "ep-synthetic-d27.eu-central-1.aws.neon.tech"
DATABASE = recovery.source(HOST)
BUCKET = "tea-test-backups"
NOW = 1_800_000_000
RUN = "123456"
ARN = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/tea/backup"
MARKER = "synthetic-only-" * 3


class BackupWorker(unittest.TestCase):
    def setUp(self):
        self.clock = self.enterContext(patch("time.time", return_value=NOW))
        self.ssm, self.s3 = Mock(), Mock()
        self.client = Mock(side_effect={"ssm": self.ssm, "s3": self.s3}.__getitem__)
        self.pin = dict(arn=ARN, version=2)
        self.parameter = dict(ARN=ARN, Version=2, Type="SecureString", Value=MARKER)
        self.ssm.get_parameter.return_value = {"Parameter": self.parameter}
        self.s3.get_bucket_versioning.return_value = {"Status": "Enabled"}
        self.s3.get_public_access_block.return_value = {
            "PublicAccessBlockConfiguration": dict.fromkeys(
                (
                    "BlockPublicAcls",
                    "IgnorePublicAcls",
                    "BlockPublicPolicy",
                    "RestrictPublicBuckets",
                ),
                True,
            )
        }
        self.s3.put_object.side_effect = lambda **kw: dict(
            VersionId="sample-version",
            ServerSideEncryption="AES256",
            ChecksumSHA256=recovery.checksum(kw["Body"]),
        )
        self.paths = []
        self.checked = self.enterContext(
            patch("recovery.checked", side_effect=self.runner)
        )
        self.capture = self.enterContext(
            patch(
                "recovery.capture",
                return_value=Capture(
                    b"private-snapshot", "a" * 64, ["0016_terms_receipt"]
                ),
            )
        )
        self.source = dict(
            service="tea",
            revision="a" * 40,
            configuration="b" * 64,
            observed=NOW - 60,
            expires=NOW + 600,
        )
        self.data = dict(host=HOST, database=DATABASE, parameter=self.pin)

    def runner(self, command, data=None, **kwargs):
        self.assertNotIn(MARKER, repr(command))
        self.assertIn(recovery.POSTGRES, command)
        if "pg_restore" in command:
            self.assertIn("none", command)
            if "--list" in command:
                return "".join(
                    f"1; 0 42 TABLE DATA public {table} role\n"
                    for table in recovery.REQUIRED
                ).encode()
            return b""
        self.assertIn("PGDATABASE=tea", command)
        self.assertIn("PGUSER=tea_backup", command)
        self.assertIn("PGSSLMODE=verify-full", command)
        self.assertIn("PGSSLROOTCERT=/etc/ssl/certs/ca-certificates.crt", command)
        self.assertIn("PGHOST=" + HOST, command)
        mount = command[command.index("-v") + 1]
        self.assertTrue(mount.endswith(":/pgpass:ro"))
        path = Path(mount.removesuffix(":/pgpass:ro"))
        self.paths.append(path)
        self.assertEqual(path.stat().st_mode & 0o777, 0o600)
        self.assertEqual(path.read_text(), f"{HOST}:5432:tea:tea_backup:{MARKER}\n")
        return b"t\n"

    def invoke(self, operation="backup", mode="snapshot", args=None, **overrides):
        data = dict(self.data, mode=mode)
        if mode == "snapshot":
            data.update(bucket=BUCKET)
        data.update(overrides)
        if args is None:
            args = [RUN if operation == "backup" else DATABASE]
        return execute(
            dict(self.source, data=data, operation=operation),
            args,
            self.client,
            ACCOUNT,
        )

    def rejected(self, *args, **kwargs):
        with self.assertRaisesRegex(
            ValueError, "^Unverified backup operation$"
        ) as caught:
            self.invoke(*args, **kwargs)
        self.assertTrue(caught.exception.__suppress_context__)

    def tearDown(self):
        self.assertFalse(any(path.exists() for path in self.paths))

    def test_native_receipt_and_private_owner_bound_writes(self):
        result = self.invoke()
        self.assertEqual(result["database"], DATABASE)
        self.assertEqual(result["decision"], RUN)
        self.assertEqual(
            result["created"], datetime.fromtimestamp(NOW, UTC).isoformat()
        )
        self.assertEqual(
            self.ssm.get_parameter.call_args, call(Name=ARN, WithDecryption=True)
        )
        self.assertEqual(result["version"], "sample-version")
        self.assertNotIn(MARKER, repr(result))
        self.assertNotIn("private-snapshot", repr(result))
        self.capture.assert_called_once()
        for command in self.capture.call_args.args:
            self.assertIn("PGSSLMODE=verify-full", command)
            self.assertIn("PGUSER=tea_backup", command)
            self.assertNotIn(MARKER, repr(command))
        for method, args, kwargs in self.s3.mock_calls:
            self.assertIn(
                method,
                ("get_bucket_versioning", "get_public_access_block", "put_object"),
            )
            self.assertEqual(kwargs["ExpectedBucketOwner"], ACCOUNT)
            self.assertEqual(kwargs["Bucket"], BUCKET)
        archive, receipt = (item.kwargs for item in self.s3.put_object.call_args_list)
        self.assertEqual(archive["Key"], result["key"])
        self.assertEqual(receipt["Key"], f"receipts/{result['run']}.json")
        self.assertEqual(json.loads(receipt["Body"]) | {"decision": RUN}, result)
        self.assertNotIn("decision", json.loads(receipt["Body"]))
        for write in (archive, receipt):
            self.assertEqual(write["IfNoneMatch"], "*")
            self.assertEqual(write["ServerSideEncryption"], "AES256")
            self.assertEqual(write["ChecksumSHA256"], recovery.checksum(write["Body"]))

    def test_initial_and_independent_empty_both_probe_the_database(self):
        self.assertEqual(self.invoke("backup", "initial"), {"empty": True})
        self.assertIs(self.invoke("empty", "initial"), True)
        self.assertEqual(self.checked.call_count, 2)
        self.assertEqual(len(set(self.paths)), 2)
        for invocation in self.checked.call_args_list:
            command, sql = invocation.args
            self.assertIn("--pull=never", command)
            self.assertIn("ON_ERROR_STOP=1", command)
            for check in (
                b"READ ONLY",
                b"tea_backup",
                b"current_database()",
                b"pg_class",
                b"pg_largeobject_metadata",
                b"pg_auth_members",
                b"rolbypassrls",
                b"default_transaction_read_only",
                b"server_version_num",
            ):
                self.assertIn(check, sql)
        self.capture.assert_not_called()
        self.assertFalse(self.s3.mock_calls)

    def test_no_fallback_to_initial_or_trust_of_caller_values(self):
        for operation, mode, args in (
            ("other", "snapshot", [RUN]),
            ("empty", "snapshot", [DATABASE]),
            ("empty", "initial", ["a" * 64]),
            ("backup", "initial", [True]),
            ("backup", "snapshot", ["001"]),
            ("backup", "snapshot", [RUN, "initial"]),
            ("backup", "snapshot", []),
            ("backup", "unknown", [RUN]),
        ):
            self.rejected(operation, mode, args)
        self.rejected(mode="initial", bucket=BUCKET)
        self.rejected(empty=True)
        self.rejected(SMTP_PASSWORD="synthetic-mail-marker")
        self.rejected(bucket="../tea")
        self.rejected(host="ep-other.eu-central-1.aws.neon.tech")
        for host in (
            "ep-synthetic-pooler.eu-central-1.aws.neon.tech",
            "ep-other.eu-west-1.aws.neon.tech",
            "localhost",
        ):
            self.rejected(
                host=host,
                database="a" * 64
                if host != "ep-other.eu-west-1.aws.neon.tech"
                else recovery.source(host),
            )
        for pin in (
            {"arn": ARN.replace(ACCOUNT, "987654321012"), "version": 2},
            {"arn": ARN.replace("central", "west"), "version": 2},
            {"arn": ARN, "version": True},
            {"arn": ARN, "version": 2, "password": "bad"},
        ):
            self.rejected(parameter=pin)
        for invalid in (
            dict(observed=NOW + 1),
            dict(expires=NOW),
            dict(revision="main"),
            dict(configuration=None),
        ):
            with patch.dict(self.source, invalid):
                self.rejected()
        self.client.assert_not_called()

    def test_secret_denial_and_rotation(self):
        for changes in (
            dict(ARN=ARN + "-other"),
            dict(Type="String"),
            dict(Version=1),
            dict(Value="bad\n" * 11),
            dict(Value="a" * 129),
        ):
            with patch.dict(self.parameter, changes):
                self.rejected()
        self.ssm.get_parameter.side_effect = PermissionError(MARKER)
        self.rejected()
        self.checked.assert_not_called()
        self.s3.put_object.assert_not_called()

    def test_failed_or_ambiguous_probe_never_authorizes_setup(self):
        for response in (b"f\n", b"t\nt\n", b"", PermissionError(MARKER)):
            self.checked.side_effect = [response] * 3
            self.rejected("backup", "initial")
            self.rejected("empty", "initial")
            self.rejected()
        self.capture.assert_not_called()
        self.s3.put_object.assert_not_called()

    def test_rotation_during_probe_or_capture_blocks_success(self):
        for operation, mode in (
            ("backup", "snapshot"),
            ("backup", "initial"),
            ("empty", "initial"),
        ):
            self.ssm.get_parameter.side_effect = [
                {"Parameter": self.parameter},
                {"Parameter": dict(self.parameter, Version=3)},
            ]
            self.rejected(operation, mode)
        self.s3.put_object.assert_not_called()

    def test_no_success_receipt_after_expiry_during_archive_upload(self):
        upload = self.s3.put_object.side_effect

        def expire(**kwargs):
            self.clock.return_value = NOW + 600
            return upload(**kwargs)

        self.s3.put_object.side_effect = expire
        self.rejected()
        self.s3.put_object.assert_called_once()
        self.assertTrue(
            self.s3.put_object.call_args.kwargs["Key"].startswith("archives/")
        )

    def test_failure_after_capture_and_during_write(self):
        self.s3.get_bucket_versioning.return_value = {"Status": "Suspended"}
        self.rejected()
        self.s3.put_object.assert_not_called()
        self.s3.get_bucket_versioning.return_value = {"Status": "Enabled"}
        self.s3.put_object.side_effect = PermissionError(MARKER)
        self.rejected()
        self.s3.put_object.side_effect = None
        self.s3.put_object.return_value = {"VersionId": "null"}
        self.rejected()

    def test_expired_after_snapshot_cannot_write(self):
        def expire(*args):
            self.clock.return_value = NOW + 600
            return self.capture.return_value

        self.capture.side_effect = expire
        self.rejected()
        self.s3.put_object.assert_not_called()
