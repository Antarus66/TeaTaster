"""Run an independent watchdog and launcher against a single virtual clock."""

from io import BytesIO
import unittest
from unittest.mock import Mock

from test_maintenance_worker import ACCOUNT, BUCKET, RUN, REGION, relay
from provider import worker_lifecycle as worker


def client(service):
    sdk = Mock()
    sdk.meta.region_name = REGION
    sdk.meta.endpoint_url = f"https://{service}.{REGION}.amazonaws.com"
    cfg = sdk.meta.config
    cfg.ignore_configured_endpoint_urls = True
    cfg.retries = {"total_max_attempts": 1}
    cfg.connect_timeout = 2
    cfg.read_timeout = 3
    return sdk


def identity(role):
    sts = client("sts")
    sts.get_caller_identity.return_value = dict(
        Account=ACCOUNT,
        Arn=f"arn:aws:sts::{ACCOUNT}:assumed-role/tea-worker-{role}/session",
    )
    return sts


class Lifecycle(unittest.TestCase):
    def setUp(self):
        self.now = 2
        self.s3 = client("s3")
        self.s3.put_object.side_effect = self.put
        self.s3.get_object.side_effect = self.get
        self.ec2 = client("ec2")
        self.ec2.describe_instances.side_effect = self.describe
        self.ec2.run_instances.side_effect = self.run_one
        self.ec2.terminate_instances.side_effect = self.terminate
        self.instance = None
        self.lose = set()
        self.start("backup")

    def start(self, operation):
        self.template = dict(
            ImageId="ami-" + "d" * 17,
            MetadataOptions=dict(HttpTokens="required"),
            InstanceInitiatedShutdownBehavior="terminate",
            NetworkInterfaces=[
                dict(
                    AssociatePublicIpAddress=False,
                    DeleteOnTermination=True,
                    SubnetId="subnet-01",
                    Groups=["sg-01"],
                )
            ],
            BlockDeviceMappings=[
                dict(Ebs=dict(Encrypted=True, DeleteOnTermination=True))
            ],
            IamInstanceProfile=dict(
                Arn=f"arn:aws:iam::{ACCOUNT}:instance-profile/tea-worker-{operation}-{'a' * 32}"
            ),
        )
        self.plan = dict(
            account=ACCOUNT,
            service="tea",
            run=RUN,
            operation=operation,
            token="a" * 32,
            template="lt-" + "a" * 17,
            version="1",
            issued=1,
            expires=100,
            revision="b" * 40,
            template_sha256=relay.digest(self.template),
            lock_version="lock",
            decision_version="decision",
        )
        self.ec2.describe_launch_template_versions.return_value = dict(
            LaunchTemplateVersions=[
                dict(
                    LaunchTemplateId=self.plan["template"],
                    VersionNumber=1,
                    LaunchTemplateData=self.template,
                )
            ]
        )
        self.prefix = f"workers/tea/{RUN}/{operation}/"
        self.key = self.prefix + "plan.json"
        self.state = "releases/tea/state.json"
        self.store = {
            self.key: (self.plan, "pin"),
            self.state: (dict(mode="locked", run=RUN), "lock"),
            f"releases/tea/decisions/{RUN}.json": (
                dict(
                    action="prepare",
                    revision=self.plan["revision"],
                    owner="7629380",
                    run=RUN,
                ),
                "decision",
            ),
        }
        self.args = dict(
            s3=self.s3,
            ec2=self.ec2,
            account=ACCOUNT,
            bucket=BUCKET,
            plan_pin=(self.key, "pin", relay.digest(self.plan)),
            clock=lambda: self.now,
            readback=Mock(return_value=True),
        )

    def put(
        self,
        Bucket,
        ExpectedBucketOwner,
        Key,
        Body,
        ChecksumSHA256,
        ServerSideEncryption,
        IfNoneMatch,
    ):
        self.assertEqual(
            (
                Bucket,
                ExpectedBucketOwner,
                ServerSideEncryption,
                IfNoneMatch,
                ChecksumSHA256,
            ),
            (BUCKET, ACCOUNT, "AES256", "*", relay.checksum(Body)),
        )
        if Key in self.store:
            raise FileExistsError
        import json

        self.store[Key] = (json.loads(Body), "new")
        if "ready" in self.lose and Key.endswith("ready.json"):
            raise TimeoutError
        return dict(
            VersionId="new",
            ServerSideEncryption="AES256",
            ETag="tag",
            ChecksumSHA256=ChecksumSHA256,
        )

    def get(self, Bucket, ExpectedBucketOwner, Key, ChecksumMode):
        self.assertEqual(
            (Bucket, ExpectedBucketOwner, ChecksumMode), (BUCKET, ACCOUNT, "ENABLED")
        )
        value, version = self.store[Key]
        raw = relay.encode(value)
        return dict(
            Body=BytesIO(raw),
            ContentLength=len(raw),
            ChecksumSHA256=relay.checksum(raw),
            VersionId=version,
            ServerSideEncryption="AES256",
            ETag="tag",
        )

    def describe(self, Filters):
        self.assertEqual(
            Filters, [{"Name": "client-token", "Values": [self.plan["token"]]}]
        )
        return dict(
            Reservations=[]
            if not self.instance
            else [dict(OwnerId=ACCOUNT, Instances=[self.instance])]
        )

    def run_one(
        self, LaunchTemplate, MinCount, MaxCount, ClientToken, TagSpecifications
    ):
        self.assertEqual((MinCount, MaxCount), (1, 1))
        tags = TagSpecifications[0]["Tags"] + [
            dict(
                Key="aws:ec2launchtemplate:id", Value=LaunchTemplate["LaunchTemplateId"]
            ),
            dict(Key="aws:ec2launchtemplate:version", Value=LaunchTemplate["Version"]),
        ]
        self.instance = dict(
            InstanceId="i-" + "1" * 17,
            ClientToken=ClientToken,
            Tags=tags,
            MetadataOptions=dict(HttpTokens="required"),
            State=dict(Name="running"),
        )
        if "launch" in self.lose:
            raise TimeoutError
        return dict(OwnerId=ACCOUNT, Instances=[self.instance])

    def terminate(self, InstanceIds):
        self.assertEqual(InstanceIds, [self.instance["InstanceId"]])
        if "stuck" not in self.lose:
            self.instance["State"]["Name"] = "terminated"
        if "termination" in self.lose:
            raise TimeoutError

    def launch(self, role="supervisor"):
        return worker.launch(
            sts=identity(role), policy_check=lambda plan: plan["expires"], **self.args
        )

    def test_denied_or_changed_policy_never_launches(self):
        for answers, claimed in (
            ([PermissionError()], False),
            ([101], False),
            ([True], False),
            ([100, 101], True),
        ):
            with self.subTest(answers=answers):
                self.start("registration")
                self.ready()
                with self.assertRaises(worker.Unconfirmed):
                    worker.launch(
                        sts=identity("supervisor"),
                        policy_check=Mock(side_effect=answers),
                        **self.args,
                    )
                self.assertEqual(self.prefix + "claim.json" in self.store, claimed)
                self.ec2.run_instances.assert_not_called()

    def watch(self, action, role="watchdog"):
        def wait(seconds):
            if self.now == 2:
                action()
            self.now += seconds

        return worker.watchdog(
            sts=identity(role),
            remaining=lambda: 300000 - self.now * 1000,
            wait=wait,
            **self.args,
        )

    def ready(self):
        self.store[self.prefix + "ready.json"] = (
            {"plan": relay.digest(self.plan)},
            "ready",
        )

    def test_completed_and_independent_cleanup(self):
        for op in ("registration", "backup", "empty", "provision", "migrate"):
            with self.subTest(operation=op):
                self.now = 2
                self.instance = None
                self.start(op)
                receipt = self.watch(self.launch)
                self.assertEqual(self.instance["State"]["Name"], "terminated")
                self.assertEqual(self.store[self.state][0]["mode"], "locked")
                args = dict(receipt=receipt["receipt"], plan=self.plan, ec2=self.ec2)
                self.assertTrue(
                    worker.confirm_cleanup(**args, check_resources=lambda *_: True)
                )
                with self.assertRaises(worker.Unconfirmed):
                    worker.confirm_cleanup(**args, check_resources=lambda *_: False)

    def test_ambiguous_responses_never_repeat_launch_or_prevent_reaping(self):
        self.lose = {"ready", "launch", "termination"}

        def action():
            with self.assertRaises(worker.Unconfirmed):
                self.launch()
            self.store[self.state][0]["run"] = "changed"

        self.assertEqual(self.watch(action)["receipt"]["state"], "terminated")
        self.ec2.run_instances.assert_called_once()
        self.ec2.terminate_instances.assert_called_once()
        self.assertIn(self.prefix + "claim.json", self.store)

    def test_wrong_role_missing_or_stale_watchdog_and_expiry(self):
        with self.assertRaises(worker.Unconfirmed):
            self.watch(self.launch, "supervisor")
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.ready()
        with self.assertRaises(worker.Unconfirmed):
            self.launch("watchdog")
        self.store[self.prefix + "ready.json"][0]["plan"] = "wrong"
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.ready()
        self.now = 90
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.s3.put_object.assert_not_called()
        self.ec2.run_instances.assert_not_called()

    def test_duplicate_claim_and_template_mismatch(self):
        self.ready()
        self.store[self.prefix + "claim.json"] = ({}, "previous")
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.s3.put_object.assert_called_once()
        self.template["ImageId"] = "ami-" + "2" * 17
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.s3.put_object.assert_called_once()
        self.ec2.run_instances.assert_not_called()

    def test_lock_lost_after_claim(self):
        def readback(*args):
            self.store[self.state] = (self.store[self.state][0], "changed")
            return True

        self.args["readback"] = readback
        self.ready()
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.assertIn(self.prefix + "claim.json", self.store)
        self.ec2.run_instances.assert_not_called()

    def test_timeout_and_wrong_template_never_confirm_teardown(self):
        self.lose = {"stuck"}
        with self.assertRaises(worker.Unconfirmed):
            self.watch(self.launch)
        self.ec2.terminate_instances.assert_called_once()
        self.assertEqual(self.store[self.state][0]["mode"], "locked")
        self.instance["Tags"][-1]["Value"] = "2"
        with self.assertRaises(ValueError):
            worker._instances(self.ec2, self.plan)

    def runtime(self, operation):
        from datetime import datetime, timezone
        from hashlib import sha256
        from unittest.mock import patch
        from test_private_jobs import PARAMETER, NOW, REVISION, reviewed
        from provider import worker_runtime

        self.start(operation)
        self.enterContext(patch("time.time", return_value=NOW))
        self.now = NOW
        self.plan.update(revision=REVISION, issued=NOW - 1, expires=NOW + 95)
        self.args["plan_pin"] = (self.key, "pin", relay.digest(self.plan))
        for slot in ("release", "backup", "drill"):
            self.store[f"coordination/tea/{slot}.json"] = (
                dict(
                    slot=slot, run=RUN if slot == "release" else "", generation="a" * 32
                ),
                "coord",
            )
        host = "www.teawheel.com"
        edge = f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/test"
        deployment = "e" * 64
        service = Mock()
        ssm = Mock()
        clients = {
            "s3": self.s3,
            "ssm": ssm,
            "cloudfront-keyvaluestore": service,
        }.__getitem__
        service.describe_key_value_store.return_value = dict(
            KvsARN=edge, Status="READY", ItemCount=1, ETag="tag"
        )
        service.get_key.return_value = dict(
            Key="admission",
            Value=relay.encode(
                dict(
                    version=1,
                    host=host,
                    mode="open" if operation == "registration" else "closed",
                    deployment=deployment,
                )
            ).decode(),
        )
        decision = self.store[f"releases/tea/decisions/{RUN}.json"][0]
        decision["revision"] = REVISION
        decision["issued"] = datetime.fromtimestamp(NOW - 5, timezone.utc).isoformat()
        identity = dict(project="tea", host=host, deployment=deployment)
        candidate = relay.digest(identity)
        self.store[self.state][0]["previous"] = dict(mode="public", candidate=candidate)
        self.store[f"releases/tea/candidates/{candidate}.json"] = (
            dict(identity=identity),
            "candidate",
        )
        manifest = reviewed() | dict(host=host)
        op = "reviewed" if operation == "registration" else operation
        arn = PARAMETER + "p/" + op
        record = dict(
            operation=op,
            service="tea",
            revision=REVISION,
            observed=NOW - 15,
            expires=NOW + 600,
            configuration=manifest["configuration"],
            data=manifest
            if op == "reviewed"
            else dict(database="c" * 64, relay=dict(bucket=BUCKET, edge=edge)),
        )
        raw = relay.encode(record)
        ssm.get_parameter.return_value = dict(
            Parameter=dict(
                ARN=arn,
                Version=2,
                Type="SecureString",
                Value=raw.decode(),
                LastModifiedDate=datetime.fromtimestamp(NOW - 12, timezone.utc),
            )
        )
        if op == "backup":
            ctx = relay.current(record, RUN, clients, ACCOUNT)
            self.store[f"maintenance/tea/{RUN}/{op}/request.json"] = (
                dict(
                    source=relay.digest(record),
                    args=[RUN],
                    context=ctx,
                    issued=NOW - 1,
                    run=RUN,
                ),
                "request",
            )
        env = dict(
            TEA_PLAN_SHA256=relay.digest(self.plan),
            TEA_RELEASE_BUCKET=BUCKET,
            TEA_SERVICE="tea",
            TEA_REVISION=REVISION,
            TEA_JOB_OPERATION=op,
            TEA_JOB_SOURCE_ARN=arn,
            TEA_JOB_SOURCE_VERSION="2",
            TEA_JOB_SOURCE_SHA256=sha256(raw).hexdigest(),
            TEA_CONFIGURATION_SHA256=record["configuration"],
            TEA_EDGE_ARN=edge,
            TEA_REQUEST_VERSION="request",
        )
        self.args["readback"] = lambda plan, digest: worker_runtime.readback(
            clients, env, plan, digest
        )
        self.ready()
        return env

    def test_registration_reads_serving_candidate_before_launch(self):
        self.runtime("registration")
        self.store[self.state][0]["previous"]["mode"] = "closed"
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.s3.put_object.assert_not_called()
        self.store[self.state][0]["previous"]["mode"] = "public"
        self.assertEqual(self.launch(), self.instance["InstanceId"])

    def test_maintenance_matches_request_and_requires_exclusive_lock(self):
        env = self.runtime("backup")
        env["TEA_REQUEST_VERSION"] = "stale"
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        env["TEA_REQUEST_VERSION"] = "request"
        coord = self.store["coordination/tea/drill.json"][0]
        coord["run"] = "123"
        with self.assertRaises(worker.Unconfirmed):
            self.launch()
        self.s3.put_object.assert_not_called()
        coord["run"] = ""
        self.assertEqual(self.launch(), self.instance["InstanceId"])

    def test_untrusted_event_and_unqualified_handler_never_acquire_clients(self):
        from provider import worker_runtime
        from unittest.mock import patch

        arn = f"arn:aws:lambda:{REGION}:{ACCOUNT}:function:tea-worker-supervisor"
        context = Mock(invoked_function_arn=arn, function_version="1")
        with patch.dict("os.environ", {"TEA_RUNTIME_VERSION_ARN": arn}, clear=True):
            for event in ({}, {"plan": "override"}):
                with self.assertRaises(worker.Unconfirmed):
                    worker_runtime.handler(event, context)

    def test_inventory_and_policy_checked_before_and_after_termination(self):
        from provider import worker_cleanup
        from test_worker_cleanup import Missing

        iam = Mock()
        name = worker_cleanup.profile(self.plan)
        prefix = f"arn:aws:iam::{ACCOUNT}:"
        instance_profile = prefix + "instance-profile/" + name
        role = dict(
            Arn=prefix + "role/" + name,
            AssumeRolePolicyDocument=dict(
                Version="2012-10-17",
                Statement=[
                    dict(
                        Effect="Allow",
                        Principal=dict(Service="ec2.amazonaws.com"),
                        Action="sts:AssumeRole",
                    )
                ],
            ),
        )
        iam.get_instance_profile.return_value = dict(
            InstanceProfile=dict(Arn=instance_profile, Roles=[role])
        )
        iam.list_role_policies.return_value = dict(
            IsTruncated=False, PolicyNames=["SingleRun"]
        )
        iam.list_attached_role_policies.return_value = dict(
            IsTruncated=False, AttachedPolicies=[]
        )
        policy = dict(
            Version="2012-10-17",
            Statement=[
                dict(Effect="Deny", Action=["ec2:*", "iam:*", "sts:*"], Resource="*"),
                dict(
                    Effect="Deny",
                    Action="*",
                    Resource="*",
                    Condition=dict(
                        DateGreaterThanEquals={
                            "aws:CurrentTime": "1970-01-01T00:01:40Z"
                        }
                    ),
                ),
            ],
        )
        iam.get_role_policy.return_value = dict(PolicyDocument=policy)
        expected = relay.digest(policy)

        def policy_check(plan):
            return worker_cleanup.deadline(iam, plan, expected)

        proof = {}

        def begin():
            self.launch()
            self.instance.update(
                IamInstanceProfile=dict(Arn=instance_profile),
                BlockDeviceMappings=[
                    dict(
                        Ebs=dict(
                            VolumeId="vol-" + "1" * 17,
                            Status="attached",
                            DeleteOnTermination=True,
                        )
                    )
                ],
                NetworkInterfaces=[
                    dict(
                        NetworkInterfaceId="eni-" + "2" * 17,
                        Attachment=dict(
                            DeviceIndex=0, Status="attached", DeleteOnTermination=True
                        ),
                    )
                ],
            )
            proof.update(
                worker_cleanup.capture(
                    sts=identity("inventory"), policy_check=policy_check, **self.args
                )
            )

        receipt = self.watch(begin)
        args = dict(
            self.args,
            sts=identity("cleanup"),
            policy_check=policy_check,
            inventory_pin=(
                self.prefix + "inventory.json",
                proof["version"],
                proof["sha256"],
            ),
            receipt_pin=(
                self.prefix + "termination.json",
                receipt["version"],
                receipt["sha256"],
            ),
        )
        self.ec2.describe_volumes.side_effect = Missing("InvalidVolume.NotFound")
        self.ec2.describe_network_interfaces.side_effect = Missing(
            "InvalidNetworkInterfaceID.NotFound"
        )
        self.assertEqual(worker_cleanup.verify(**args)["cleanup"], "verified")
        self.assertEqual(iam.get_role_policy.call_count, 2)
        policy["Statement"].pop()
        with self.assertRaises(worker.Unconfirmed):
            worker_cleanup.verify(**args)
        with self.assertRaises(ValueError):
            worker_cleanup.deadline(iam, self.plan, relay.digest(policy))
