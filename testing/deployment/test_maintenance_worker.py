"""One-shot private relay checks with synthetic AWS responses only."""

from contextlib import redirect_stderr, redirect_stdout
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO, StringIO
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import maintenance_worker as worker, relay
from provider.package import BACKUP, SETUP, STAFF, BROKER, build


ACCOUNT = "123456789012"
RUN = "123456"
REGION = "eu-central-1"
BUCKET = "tea-evidence"
NOW = 1800000000
INSTANT = datetime.fromtimestamp(NOW, timezone.utc)
SECRET = "sensitive-marker"
EDGE = f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/test"
SOURCE = f"arn:aws:ssm:{REGION}:{ACCOUNT}:parameter/teawheel/jobs/backup"


class Maintenance(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW))
        self.enterContext(patch.object(sys, "argv", ["maintenance_worker.py"]))
        self.env = self.enterContext(patch.dict(os.environ, {}, clear=True))
        self.services = {
            name: Mock() for name in ("sts", "ssm", "s3", "cloudfront-keyvaluestore")
        }
        self.sdk = Mock()
        self.sdk.client.side_effect = lambda name, **kw: self.services[name]
        self.config = Mock()
        self.backup = Mock()
        self.setup = Mock()
        self.enterContext(
            patch.dict(
                sys.modules,
                {
                    "boto3": self.sdk,
                    "botocore.config": SimpleNamespace(Config=self.config),
                    "provider.backup_worker": SimpleNamespace(execute=self.backup),
                    "provider.setup_worker": SimpleNamespace(execute=self.setup),
                },
            )
        )
        self.services["sts"].get_caller_identity.return_value = {"Account": ACCOUNT}
        self.ssm = self.services["ssm"].get_parameter
        self.bind("backup")

    def bind(self, operation):
        self.record = dict(
            service="tea",
            revision="a" * 40,
            configuration="b" * 64,
            operation=operation,
            observed=NOW - 90,
            expires=NOW + 90,
            data=dict(relay=dict(bucket=BUCKET, edge=EDGE), database="c" * 64),
        )
        self.env.update(
            AWS_REGION=REGION,
            TEA_SERVICE="tea",
            TEA_WORKER_RUN=RUN,
            TEA_JOB_VERSION_ARN=f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:tea-job-{operation}:12",
            TEA_JOB_OPERATION=operation,
            TEA_JOB_SOURCE_VERSION="3",
            TEA_JOB_SOURCE_ARN=SOURCE,
            TEA_REVISION=self.record["revision"],
            TEA_CONFIGURATION_SHA256=self.record["configuration"],
            TEA_RELEASE_BUCKET=BUCKET,
        )
        self.publish()

    def publish(self):
        text = json.dumps(self.record)
        self.env["TEA_JOB_SOURCE_SHA256"] = sha256(text.encode()).hexdigest()
        self.ssm.return_value = {
            "Parameter": dict(
                Type="SecureString",
                Version=3,
                ARN=SOURCE,
                Value=text,
                LastModifiedDate=INSTANT,
            )
        }

    def invoke(self, success=False):
        with redirect_stdout(StringIO()) as out, redirect_stderr(StringIO()) as err:
            status = worker.main()
        self.assertEqual(status, 0 if success else 1)
        self.assertEqual(out.getvalue(), "")
        self.assertEqual(
            err.getvalue(), "" if success else "Maintenance worker blocked\n"
        )

    def test_only_fixed_operations_dispatch_to_authenticated_relay(self):
        for operation, executor in (
            ("backup", self.backup),
            ("empty", self.backup),
            ("provision", self.setup),
            ("migrate", self.setup),
        ):
            with (
                self.subTest(operation=operation),
                patch.object(relay, "consume", return_value=None) as consume,
            ):
                self.bind(operation)
                self.invoke(success=True)
                consume.assert_called_once()
                record, run, client, account, execute = consume.call_args.args
                self.assertEqual((record, run, account), (self.record, RUN, ACCOUNT))
                self.assertIs(execute, executor)
                self.assertIs(client("s3"), self.services["s3"])
                self.ssm.assert_called_with(Name=SOURCE, WithDecryption=True)
                self.services["sts"].get_caller_identity.assert_called_with()
        self.backup.assert_not_called()
        self.setup.assert_not_called()
        self.config.assert_called_with(
            connect_timeout=2,
            read_timeout=3,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )
        for args, kwargs in self.sdk.client.call_args_list:
            self.assertEqual(
                kwargs, dict(config=self.config.return_value, region_name=REGION)
            )

    def test_bad_pins_and_caller_parameters_never_reach_aws(self):
        for key, value in dict(
            AWS_REGION="us-east-1",
            TEA_JOB_VERSION_ARN=self.env["TEA_JOB_VERSION_ARN"].replace(
                ":12", ":$LATEST"
            ),
            TEA_JOB_OPERATION="drain",
            TEA_JOB_SOURCE_ARN=SOURCE.replace(ACCOUNT, "987654321012"),
            TEA_JOB_SOURCE_VERSION="0",
            TEA_JOB_SOURCE_SHA256="wrong",
            TEA_SERVICE="a/b",
            TEA_WORKER_RUN="012",
            TEA_RELEASE_BUCKET="bad/bucket",
            TEA_CONFIGURATION_SHA256="config",
            TEA_REVISION="main",
        ).items():
            with self.subTest(key=key), patch.dict(self.env, {key: value}):
                self.invoke()
        with patch.object(sys, "argv", ["worker", SECRET]):
            self.invoke()
        self.sdk.client.assert_not_called()

    def test_wrong_caller_or_sts_failure_blocks_parameter_access(self):
        self.services["sts"].get_caller_identity.side_effect = [
            {"Account": "123123123123"},
            PermissionError(SECRET),
        ]
        self.invoke()
        self.invoke()
        self.ssm.assert_not_called()

    def test_source_rotation_expiry_and_target_mismatch(self):
        with patch.object(relay, "consume") as consume:
            for field, value in (("Version", 4), ("Type", "String"), ("Value", SECRET)):
                with patch.dict(self.ssm.return_value["Parameter"], {field: value}):
                    self.invoke()
            for field, value in (
                ("operation", "provision"),
                ("revision", "b" * 40),
                ("expires", NOW),
                ("data", {"relay": {"bucket": "other-bucket", "edge": EDGE}}),
            ):
                with patch.dict(self.record, {field: value}):
                    self.publish()
                    self.invoke()
            consume.assert_not_called()

    def test_failed_claim_or_executor_never_leaks(self):
        with patch.object(relay, "consume", side_effect=RuntimeError(SECRET)):
            self.invoke()

    def test_real_relay_claim_result_and_replay_denial(self):
        edge = self.services["cloudfront-keyvaluestore"]
        edge.describe_key_value_store.return_value = {"ETag": "test-version"}
        edge.get_key.return_value = {
            "Value": json.dumps(
                dict(mode="closed", host="www.teawheel.com", deployment="d" * 64, version=1)
            )
        }
        s3 = self.services["s3"]
        objects = {
            "releases/tea/state.json": dict(mode="locked", run=RUN),
            f"releases/tea/decisions/{RUN}.json": dict(
                run=RUN,
                owner="7629380",
                action="prepare",
                issued=INSTANT.isoformat(),
                revision=self.record["revision"],
            ),
        }

        def get(Key, **kwargs):
            raw = relay.encode(objects[Key])
            return dict(
                Body=BytesIO(raw),
                ContentLength=len(raw),
                ChecksumSHA256=relay.checksum(raw),
                VersionId="v1",
                ETag="tag",
                ServerSideEncryption="AES256",
            )

        def put(Key, Body, **kwargs):
            if Key in objects or kwargs["IfNoneMatch"] != "*":
                raise PermissionError(SECRET)
            objects[Key] = json.loads(Body)
            return get(Key)

        s3.get_object.side_effect = get
        s3.put_object.side_effect = put
        self.backup.return_value = {"empty": True}
        self.record["data"]["mode"] = "initial"
        self.publish()
        gate = relay.digest(
            (json.loads(edge.get_key.return_value["Value"]), "test-version")
        )
        relay.relay(
            self.record,
            ["submit", RUN, gate, "c" * 64, RUN],
            self.services.__getitem__,
            ACCOUNT,
        )
        self.invoke(success=True)
        self.invoke()
        self.backup.assert_called_once()
        record, args, _, account = self.backup.call_args.args
        self.assertEqual(record["data"], {"database": "c" * 64, "mode": "initial"})
        self.assertEqual((args, account), ([RUN], ACCOUNT))
        self.assertEqual(
            objects[f"maintenance/tea/{RUN}/backup/result.json"]["result"],
            {"empty": True},
        )

    def test_other_isolated_packages(self):
        for files, check in [
            (
                SETUP,
                "import maintenance_worker as worker, setup_worker; assert worker.executor('migrate') is setup_worker.execute and 'backup_worker.py' not in names",
            ),
            (
                BROKER,
                "from staff import broker; assert callable(broker.entry) and 'handler.py' not in names",
            ),
            (
                STAFF,
                "import handler; assert all(callable(f) for f in (handler.issue,handler.verify,handler.revoke)) and 'staff/broker.py' not in names",
            ),
        ]:
            with TemporaryDirectory() as folder:
                package = Path(folder, "host.zip")
                package.write_bytes(build(ROOT, files)[0])
                command = (
                    "import sys,zipfile;sys.path.insert(0,sys.argv[1]);names=zipfile.ZipFile(sys.argv[1]).namelist();"
                    + check
                )
                subprocess.run(
                    [sys.executable, "-I", "-B", "-c", command, str(package)],
                    cwd=folder,
                    check=True,
                )

    def test_flat_zip_uses_only_selected_worker(self):
        files = BACKUP
        with TemporaryDirectory() as folder:
            package = Path(folder, "worker.zip")
            package.write_bytes(build(ROOT, files)[0])
            result = subprocess.run(
                [
                    sys.executable,
                    "-I",
                    "-B",
                    "-c",
                    """
import sys
sys.path.insert(0,sys.argv[1])
import maintenance_worker as worker
assert "backup_worker" not in sys.modules and "setup_worker" not in sys.modules
execute=worker.executor("backup")
import backup_worker
assert execute is backup_worker.execute
assert "setup_worker" not in sys.modules
""",
                    str(package),
                ],
                cwd=folder,
                env={},
                timeout=10,
                capture_output=True,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
