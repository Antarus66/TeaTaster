"""Private job entrypoint and controller wire checks using only synthetic inputs."""

from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
import json
import os
import subprocess
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch
from zipfile import ZipFile

from fixtures import ROOT
from journal_fixture import journal_inputs

sys.path.insert(0, str(ROOT / "deployment"))
from cloud import API_KEYS
from costs import LINES, METERS
from provider import job
from provider.package import JOB, build
from provider.tea_host.site import Site
from release import digest
from test_provider_layer import ACCOUNT, FUNCTION, REGION, job_targets


NOW = 1_800_000_000
REVISION = "a" * 40
CONTROLLER = FUNCTION + "tea-prepare:3"
CONFIG = dict(
    service="tea",
    host="tea.example.test",
    region=REGION,
    credential_access_review="8" * 64,
)
PARAMETER = f"arn:aws:ssm:{REGION}:{ACCOUNT}:parameter/teawheel/jobs/"


def reference(name):
    return {"arn": PARAMETER.replace("jobs/", "secrets/") + name, "version": 1}


REFS = {
    "origin": reference("origin"),
    "api": {key: reference(key) for key in API_KEYS},
    "journal": {key: reference(key) for key in journal_inputs()},
}


def reviewed():
    return dict(
        reviewed=True,
        preview=False,
        charges_approved=True,
        operation="publish",
        revision=REVISION,
        service="tea",
        configuration=digest(CONFIG),
        host=CONFIG["host"],
        expires=NOW + 600,
        policy="policy-v1",
        credential_version="rotation-2",
        cases=123,
        retired=120,
        prices=dict.fromkeys(LINES, 0) | {"hosting": 1500},
        **{
            k: "a" * 64
            for k in (
                "database",
                "documents",
                "input",
                "source",
                "deployment",
                "rollback",
                "csp_policy_version",
            )
        },
    )


class PrivateJobChecks(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("time.time", return_value=NOW))
        self.clients = {
            name: Mock()
            for name in (
                "ssm",
                "s3",
                "sns",
                "lambda",
                "lightsail",
                "cloudfront-keyvaluestore",
            )
        }
        self.sdk = Mock()
        self.sdk.client.side_effect = lambda name, **opts: self.clients[name]
        self.enterContext(
            patch.dict(
                sys.modules,
                {"boto3": self.sdk, "botocore.config": SimpleNamespace(Config=Mock())},
            )
        )
        self.markers = set()
        self.storage = self.clients["s3"].put_object
        self.storage.side_effect = self.create_marker
        self.read = self.clients["ssm"].get_parameter
        self.env = self.enterContext(patch.dict(os.environ, {}, clear=True))
        self.bind("reviewed", reviewed())

    def bind(self, operation, data, controller=CONTROLLER):
        jobs = job_targets(controller.split(":")[6])
        target = jobs[operation]
        self.context = SimpleNamespace(
            invoked_function_arn=target, function_version="5"
        )
        self.env.update(
            TEA_JOB_VERSION_ARN=target,
            AWS_LAMBDA_FUNCTION_VERSION="5",
            AWS_REGION=REGION,
            TEA_CONTROLLER_VERSION_ARN=controller,
            TEA_JOB_OPERATION=operation,
            TEA_SERVICE="tea",
            TEA_RELEASE_BUCKET="tea-evidence",
            TEA_REVISION=REVISION,
            TEA_CONFIGURATION_SHA256=digest(CONFIG),
            TEA_JOB_SOURCE_ARN=PARAMETER + operation,
            TEA_JOB_SOURCE_VERSION="4",
        )
        self.event = dict(
            service="tea",
            controller=controller,
            operation=operation,
            args={
                "reviewed": [REVISION],
                "allowances": [],
                "verify_backup": [dict(decision="14", database="d" * 64)],
                "migrate": [
                    "submit",
                    "14",
                    "0" * 64,
                    "d" * 64,
                    "1" * 32,
                    ":tea.api.1",
                    "sha256:" + "2" * 64,
                    "14",
                ],
                "authority": ["12", "publish", "a" * 64, "b" * 64],
                "alert": [digest({"compute": "70%"})],
                "credentials": ["rotation-2", digest(REFS)],
            }[operation],
            nonce="4" * 32,
            issued=NOW,
        )
        if operation != "reviewed":
            self.event["args"].extend([REVISION, digest(CONFIG)])
        self.record = dict(
            service="tea",
            operation=operation,
            revision=REVISION,
            configuration=digest(CONFIG),
            observed=NOW - 60,
            expires=NOW + 600,
            data=data,
        )
        self.publish()
        profile = dict(
            controller=controller,
            jobs=jobs,
            service="tea",
            config=CONFIG,
            credential_version="rotation-2",
            secrets=REFS,
            edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
        )
        self.site = Site(profile, self.clients.__getitem__, Mock())
        if operation != "reviewed":
            self.site.manifest = reviewed()
        self.clients["lambda"].invoke.side_effect = self.invoke

    def publish(self, raw=None):
        value = raw or json.dumps(self.record)
        self.env["TEA_JOB_SOURCE_SHA256"] = sha256(value.encode()).hexdigest()
        self.read.return_value = {
            "Parameter": dict(
                ARN=self.env["TEA_JOB_SOURCE_ARN"],
                Version=4,
                Type="SecureString",
                LastModifiedDate=datetime.fromtimestamp(NOW - 1, timezone.utc),
                Value=value,
            )
        }

    def create_marker(self, **args):
        self.assertEqual(args["Bucket"], "tea-evidence")
        self.assertEqual(args["ExpectedBucketOwner"], ACCOUNT)
        self.assertEqual(args["IfNoneMatch"], "*")
        self.assertEqual(args["ServerSideEncryption"], "AES256")
        self.assertTrue(args["Key"].startswith("job-nonces/tea/"))
        if args["Key"] in self.markers:
            raise RuntimeError("conditional write refused")
        self.markers.add(args["Key"])
        return dict(
            ChecksumSHA256=args["ChecksumSHA256"],
            VersionId="5",
            ETag="etag",
            ServerSideEncryption="AES256",
        )

    def invoke(self, FunctionName, InvocationType, Payload):
        self.assertEqual(FunctionName, self.context.invoked_function_arn)
        self.assertEqual(InvocationType, "RequestResponse")
        request = json.loads(Payload)
        reply = job.handler(request, self.context)
        if reply != {"blocked": True}:
            self.assertEqual(reply["request"], digest(request))
            self.assertEqual(reply["observed"], NOW)
        raw = json.dumps(reply).encode()
        self.assertLessEqual(len(raw), 65536)
        return dict(StatusCode=200, ExecutedVersion="5", Payload=BytesIO(raw))

    def test_admission_rechecks_live_dispatch_and_protection_with_pinned_reader(self):
        from test_controller import OWNER, REPO
        from dispatch import dispatch
        from github_reader import WORKFLOWS

        data = dict(
            github=reference("github"),
            workflow_pins=dict.fromkeys(WORKFLOWS, "a" * 64),
            reviewers_unavailable=True,
        )
        self.bind("authority", data, FUNCTION + "tea-admission:7")
        source = self.read.return_value
        token = dict(
            ARN=data["github"]["arn"], Type="SecureString", Version=1, Value="marker"
        )
        self.read.side_effect = (
            lambda Name, WithDecryption: source
            if Name == self.env["TEA_JOB_SOURCE_ARN"]
            else dict(Parameter=token)
        )
        identity = dict(revision=REVISION)
        candidate = digest(identity)
        hint = dict(
            owner="7629380",
            candidate=candidate,
            run="12",
            action="publish",
            revision=REVISION,
        )
        now = datetime.fromtimestamp(NOW, timezone.utc)
        with patch.object(job, "GitHub") as github:
            reader = github.return_value
            reader.main.return_value = dict(sha=REVISION, protected=True)
            reader.trusted_workflows.return_value = True
            run = dict(
                repository=REPO,
                head_repository=REPO,
                run_attempt=1,
                head_branch="main",
                head_sha=REVISION,
                event="workflow_dispatch",
                actor=OWNER,
                triggering_actor=OWNER,
                path=".github/workflows/deploy.yml",
                id=12,
                status="in_progress",
                created_at=now.isoformat(),
                display_title=f"tea publish {REVISION} {candidate}",
            )
            reader.run.return_value = run
            event = dispatch(reader, hint, "tea-admission", now)
            self.assertTrue(self.site.authority_current(event, identity))
            reader.trusted_workflows.assert_called_with(REVISION, "tea-admission")
            for drift in (
                dict(status="cancelled"),
                dict(run_attempt=2),
                dict(display_title="changed"),
                dict(actor=OWNER | {"id": 123}),
            ):
                reader.run.return_value = run | drift
                with self.assertRaises(ValueError):
                    self.site.authority_current(event, identity)
            reader.run.return_value = run
            with self.assertRaises(ValueError):
                self.site.authority_current(event | {"main": "f" * 40}, identity)
            token["Version"] = 2
            with self.assertRaises(ValueError):
                self.site.authority_current(event, identity)
            self.assertFalse(
                self.site.authority_current(event, identity | {"changed": True})
            )

    def test_prepare_cannot_invoke_admission_even_with_pinned_operation(self):
        self.bind("authority", {}, FUNCTION + "tea-admission:7")
        self.env["TEA_CONTROLLER_VERSION_ARN"] = CONTROLLER
        self.event["controller"] = CONTROLLER
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.sdk.client.assert_not_called()

    def test_proof_wait_is_limited_to_absence_of_exact_keys(self):
        s3 = Mock()
        for op, args, path in [
            ("observe", ["schema", "a" * 64, 3], "a" * 64 + "/3/schema"),
            ("setup_receipt", ["provision", "a" * 64], "provision/" + "a" * 64),
            ("ready", ["a" * 64], "a" * 64),
            ("recovery", ["a" * 64, {"mode": "standard"}], "a" * 64),
            ("verify_backup", [{"decision": "14"}], "14"),
        ]:
            prefix = (
                "release-verification"
                if op in ("verify_backup", "recovery")
                else "inspections"
            )
            key = f"{prefix}/tea/{op}/{path}.json"
            record = dict(
                service="tea", operation=op, data=dict(bucket="private-bucket")
            )

            def wait():
                return job.awaiting_proof(record, args, lambda service: s3, ACCOUNT)

            s3.list_objects_v2.return_value = dict(KeyCount=0, IsTruncated=False)
            self.assertTrue(wait())
            s3.list_objects_v2.assert_called_with(
                Bucket="private-bucket",
                ExpectedBucketOwner=ACCOUNT,
                Prefix=key,
                MaxKeys=1,
            )
            s3.list_objects_v2.return_value = dict(
                KeyCount=1, IsTruncated=False, Contents=[{"Key": key}]
            )
            self.assertFalse(wait())
            s3.list_objects_v2.return_value = dict(
                KeyCount=1, IsTruncated=False, Contents=[{"Key": key + ".other"}]
            )
            with self.assertRaises(ValueError):
                wait()
            s3.list_objects_v2.side_effect = PermissionError
            with self.assertRaises(PermissionError):
                wait()
            s3.list_objects_v2.side_effect = None

    def test_setup_wire_requires_the_drain_challenge(self):
        self.bind("migrate", {})
        self.assertEqual(
            job.validate(self.event, self.context, self.env), (ACCOUNT, job.relay.relay)
        )
        del self.event["args"][4]
        with self.assertRaises(ValueError):
            job.validate(self.event, self.context, self.env)

    def test_verifier_receipt_only_after_checked_backup(self):
        self.bind("verify_backup", dict(bucket="backup-bucket", database="d" * 64))
        listing = self.clients["s3"].list_objects_v2
        listing.return_value = dict(KeyCount=0, IsTruncated=False)
        read = Mock(return_value=True)
        with (
            patch.dict(job.OPERATIONS, verify_backup=((dict,), read)),
            patch.object(job.relay, "verified_backup") as marker,
        ):
            self.assertEqual(job.handler(self.event, self.context)["result"], "pending")
            read.assert_not_called()
            marker.assert_not_called()
            listing.return_value = dict(
                KeyCount=1,
                IsTruncated=False,
                Contents=[{"Key": "release-verification/tea/verify_backup/14.json"}],
            )
            self.event["nonce"] = "5" * 32
            read.side_effect = ValueError
            self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
            marker.assert_not_called()
            self.event["nonce"] = "6" * 32
            read.side_effect = None
            self.assertIs(job.handler(self.event, self.context)["result"], True)
            marker.assert_called_once()
            record, receipt, client, account, bucket = marker.call_args.args
            self.assertEqual(
                (record, receipt, account, bucket),
                (self.record, self.event["args"][0], ACCOUNT, "tea-evidence"),
            )

    def test_controller_to_job_round_trip(self):
        self.assertEqual(self.site.reviewed(REVISION), reviewed())
        self.read.assert_called_once_with(
            Name=PARAMETER + "reviewed", WithDecryption=True
        )
        for controller in (CONTROLLER, FUNCTION + "tea-admission:7"):
            meters = {name: dict(used=1, projected=2, limit=3) for name in METERS}
            self.bind("allowances", meters, controller)
            self.assertEqual(self.site.allowances(), meters)
            self.bind(
                "credentials",
                dict(credential_version="rotation-2", references=REFS),
                controller,
            )
            self.site.manifest = reviewed()
            live = self.clients["ssm"].get_parameters
            live.side_effect = lambda Names, WithDecryption: dict(
                Parameters=[
                    dict(ARN=arn, Type="SecureString", Version=1) for arn in Names
                ]
            )
            self.site.read.side_effect = lambda ref: journal_inputs().get(
                ref["arn"].split("/")[-1], "synthetic-marker"
            )
            self.site.secrets()
            self.assertIs(live.call_args.kwargs["WithDecryption"], False)
            self.assertEqual(
                self.site.read.call_count, len(API_KEYS) + len(REFS["journal"]) + 1
            )
        self.assertEqual(len(self.markers), 5)

    def test_mail_reference_needs_current_version_before_any_secret_read(self):
        smtp_ref = reference("SMTP_PASSWORD") | {"version": 2}
        refs = REFS | {"api": REFS["api"] | {"SMTP_PASSWORD": smtp_ref}}
        data = dict(credential_version="rotation-2", references=refs)
        self.bind("credentials", data)
        self.site.profile["config"] = CONFIG | {
            "password_auth": {"mode": "account-mail", "username": "sample-smtp-user"}
        }
        configuration = digest(self.site.profile["config"])
        self.site.manifest = reviewed() | {"configuration": configuration}
        self.record["configuration"] = configuration
        self.env["TEA_CONFIGURATION_SHA256"] = configuration
        self.publish()
        live = self.clients["ssm"].get_parameters

        def metadata(Names, WithDecryption):
            self.assertFalse(WithDecryption)
            return dict(
                Parameters=[
                    dict(ARN=arn, Type="SecureString", Version=2 if arn in current else 1)
                    for arn in Names
                ]
            )

        current = set()
        live.side_effect = metadata
        journal_mail = refs | {
            "journal": refs["journal"] | {"SMTP_PASSWORD": smtp_ref}
        }
        for unreviewed in (REFS, journal_mail):
            with self.assertRaisesRegex(ValueError, "Invalid secret recipients"):
                self.site.profile["secrets"] = unreviewed
                self.site.secrets()
        live.assert_not_called()
        self.site.read.assert_not_called()

        self.site.profile["secrets"] = refs
        with self.assertRaises(ValueError):
            self.site.secrets()
        live.assert_called()
        self.site.read.assert_not_called()

        current.add(smtp_ref["arn"])
        marker = "synthetic-mail-secret-f71b"
        self.site.read.side_effect = lambda ref: journal_inputs().get(
            ref["arn"].split("/")[-1], marker if ref == smtp_ref else "other-marker"
        )
        self.assertEqual(self.site.secrets()["api"]["SMTP_PASSWORD"], marker)
        self.assertIn(smtp_ref, [call.args[0] for call in self.site.read.call_args_list])
        self.assertNotIn(marker, repr(self.clients["lambda"].invoke.call_args_list))

    def test_alert_is_derived_from_reviewed_meters_only(self):
        topic = f"arn:aws:sns:{REGION}:{ACCOUNT}:tea-alerts"
        meters = {name: dict(used=0, projected=1, limit=10) for name in METERS}
        meters["compute"].update(used=7, projected=8)
        self.bind("alert", dict(topic=topic, meters=meters))
        send = self.clients["sns"].publish
        send.return_value = {"MessageId": "test"}
        self.assertTrue(self.site.alert({"compute": "70%"}))
        send.assert_called_once_with(
            TopicArn=topic,
            Message="Tea Wheel quota warning. compute 70%. Check usage before release.",
        )
        for invalid in ({"compute": "90%"}, {"compute": "user text"}, {}):
            with self.assertRaises(ValueError):
                self.site.alert(invalid)
        self.record["data"]["topic"] = topic.replace(ACCOUNT, "000000000000")
        self.publish()
        with self.assertRaises(ValueError):
            self.site.alert({"compute": "70%"})
        self.assertEqual(send.call_count, 1)

    def test_alert_rejects_replay_and_missing_confirmation(self):
        meters = {name: dict(used=0, projected=1, limit=10) for name in METERS}
        meters["compute"].update(used=7, projected=8)
        self.bind(
            "alert", dict(topic=f"arn:aws:sns:{REGION}:{ACCOUNT}:tea", meters=meters)
        )
        send = self.clients["sns"].publish
        send.return_value = {}
        for _ in range(2):
            self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        send.assert_called_once()

    def test_reused_journal_parameter_cannot_reach_another_recipient(self):
        refs = REFS | {"origin": REFS["journal"]["TEA_JOURNAL_PRIVATE_KEY"]}
        source = {"data": dict(credential_version="v", references=refs)}
        with self.assertRaises(ValueError):
            job.credentials(
                source, ["v", digest(refs)], self.clients.__getitem__, ACCOUNT
            )
        self.clients["ssm"].get_parameters.assert_not_called()

    def test_metadata_batches_respect_the_ten_name_limit(self):
        refs = REFS | {"api": {f"key{i}": reference(f"key{i}") for i in range(11)}}
        source = {"data": dict(credential_version="v", references=refs)}
        live = self.clients["ssm"].get_parameters
        live.side_effect = lambda Names, WithDecryption: dict(
            Parameters=[dict(ARN=arn, Type="SecureString", Version=1) for arn in Names]
        )
        self.assertTrue(
            job.credentials(
                source, ["v", digest(refs)], self.clients.__getitem__, ACCOUNT
            )
        )
        self.assertEqual([len(c.kwargs["Names"]) for c in live.call_args_list], [10, 8])
        self.assertTrue(
            all(c.kwargs["WithDecryption"] is False for c in live.call_args_list)
        )

    def test_records_pinned_to_another_release_cannot_authorize_this_one(self):
        for op in ("allowances", "credentials", "alert"):
            self.bind(op, {})
            for var, name, changed in (
                ("TEA_REVISION", "revision", "b" * 40),
                ("TEA_CONFIGURATION_SHA256", "configuration", "f" * 64),
            ):
                with (
                    patch.dict(self.env, {var: changed}),
                    patch.dict(self.record, {name: changed}),
                ):
                    self.publish()
                    self.assertEqual(
                        job.handler(self.event, self.context), {"blocked": True}
                    )
        self.assertFalse(self.markers)
        self.sdk.client.assert_not_called()

    def test_replay_denied_before_a_second_read(self):
        self.assertEqual(job.handler(self.event, self.context)["result"], reviewed())
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.assertEqual(self.read.call_count, 1)
        self.assertEqual(self.storage.call_count, 2)

    def test_reject_misdirected_or_stale_requests_before_provider_access(self):
        for drift in (
            dict(extra=True),
            dict(issued=NOW + 1),
            dict(issued=NOW - 30),
            dict(issued=True),
            dict(nonce="a" * 31),
            dict(service="other"),
            dict(controller=FUNCTION + "tea-admission:3"),
            dict(operation="migrate"),
            dict(args=["1" * 40]),
            dict(args=[REVISION, "extra"]),
        ):
            with self.subTest(drift=drift):
                self.assertEqual(
                    job.handler(self.event | drift, self.context), {"blocked": True}
                )
        for drift in (
            dict(TEA_JOB_VERSION_ARN=FUNCTION + "tea-job-reviewed:6"),
            dict(AWS_REGION="us-east-1"),
            dict(AWS_LAMBDA_FUNCTION_VERSION="6"),
            dict(
                TEA_JOB_SOURCE_ARN=PARAMETER.replace(ACCOUNT, "111111111111")
                + "reviewed"
            ),
            dict(TEA_JOB_SOURCE_VERSION="0"),
            dict(TEA_JOB_SOURCE_SHA256="bad"),
        ):
            with self.subTest(env=drift), patch.dict(self.env, drift):
                self.assertEqual(
                    job.handler(self.event, self.context), {"blocked": True}
                )
        self.context.invoked_function_arn = FUNCTION + "tea-job-reviewed:$LATEST"
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.sdk.client.assert_not_called()
        self.assertFalse(self.markers)

    def test_invalid_source_fails_after_claim_and_never_echoes_values(self):
        original = self.read.return_value["Parameter"]
        for drift in (
            dict(ARN=PARAMETER + "other"),
            dict(Version=5),
            dict(Type="String"),
            dict(Value="do-not-echo"),
            dict(LastModifiedDate=datetime.fromtimestamp(NOW + 1, timezone.utc)),
        ):
            with self.subTest(drift=drift):
                self.read.return_value = {"Parameter": original | drift}
                self.event["nonce"] = f"{len(self.markers):032x}"
                self.assertEqual(
                    job.handler(self.event, self.context), {"blocked": True}
                )
        self.read.side_effect = RuntimeError("do-not-echo")
        self.event["nonce"] = "9" * 32
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.assertEqual(len(self.markers), 6)

    def test_stale_mismatched_and_unapproved_records(self):
        baseline = self.record
        for changes in (
            dict(revision="f" * 40),
            dict(operation="credentials"),
            dict(observed=NOW + 1),
            dict(expires=NOW),
            dict(configuration="b" * 64),
            dict(service="wrong"),
            dict(data=reviewed() | dict(charges_approved=False)),
            dict(data=reviewed() | dict(preview=True)),
            dict(data=reviewed() | dict(expires=NOW)),
            dict(data=reviewed() | dict(secret="marker")),
            dict(data=reviewed() | dict(host="x" * 65536)),
            dict(data=reviewed() | dict(prices=dict.fromkeys(LINES, 3000))),
        ):
            with self.subTest(keys=changes.keys()):
                self.event["nonce"] = f"{len(self.markers):032x}"
                self.record = baseline | changes
                self.publish()
                self.assertEqual(
                    job.handler(self.event, self.context), {"blocked": True}
                )

    def test_malformed_meters_and_credential_mismatch(self):
        for operation, record in (
            ("credentials", dict(credential_version="rotation-1", references=REFS)),
            (
                "credentials",
                dict(
                    credential_version="rotation-2",
                    references=REFS | {"origin": reference("other")},
                ),
            ),
            ("allowances", dict(storage=dict(used=1, projected=2, limit=3))),
            (
                "allowances",
                {
                    k: dict(used=1, projected=2, limit=3, secret="marker")
                    for k in METERS
                },
            ),
        ):
            with self.subTest(operation=operation):
                self.bind(operation, record)
                self.event["nonce"] = f"{len(self.markers):032x}"
                self.assertEqual(
                    job.handler(self.event, self.context), {"blocked": True}
                )

    def test_rotated_or_incomplete_live_metadata_blocks_secret_reads(self):
        self.bind("credentials", dict(credential_version="rotation-2", references=REFS))
        self.site.manifest = reviewed()
        metadata = self.clients["ssm"].get_parameters

        def current(Names, WithDecryption):
            return [dict(ARN=arn, Type="SecureString", Version=1) for arn in Names]

        for change in (
            lambda rows: rows[1:],
            lambda rows: rows + [rows[0]],
            lambda rows: [rows[0] | {"Version": 2}, *rows[1:]],
            lambda rows: [rows[0] | {"Type": "String"}, *rows[1:]],
            lambda rows: [rows[0] | {"ARN": "other"}, *rows[1:]],
        ):
            metadata.side_effect = lambda **kwargs: dict(
                Parameters=change(current(**kwargs))
            )
            # The real wire reports a redacted denial instead of an approval.
            with self.assertRaises(ValueError):
                self.site.secrets()
            self.assertIs(metadata.call_args.kwargs["WithDecryption"], False)
            self.site.read.assert_not_called()
        self.assertEqual(metadata.call_count, 5)

    def test_invalid_operation_cannot_dispatch_even_when_pinned(self):
        for target in ("backup", "migrate", "smoke", "unknown"):
            self.env["TEA_JOB_OPERATION"] = target
            self.assertEqual(
                job.handler(self.event | {"operation": target}, self.context),
                {"blocked": True},
            )
        self.assertFalse(self.markers)
        self.sdk.client.assert_not_called()

    def test_duplicate_fields_and_stale_or_oversized_results_are_withheld(self):
        self.publish('{"service":"tea",' + json.dumps(self.record)[1:])
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.publish()
        for result, end in (
            ("x" * 65536, NOW),
            (reviewed(), NOW + 30),
            (reviewed(), NOW - 1),
        ):
            self.event["nonce"] = f"{len(self.markers):032x}"

            def read(*args):
                job.time.time.return_value = end
                return result

            with patch.dict(job.OPERATIONS, reviewed=((r"[a-z0-9]{40}",), read)):
                self.assertEqual(
                    job.handler(self.event, self.context), {"blocked": True}
                )
            job.time.time.return_value = NOW

    def test_missing_replay_proof_denies_the_read(self):
        self.storage.side_effect = None
        self.storage.return_value = {"VersionId": "null"}
        self.assertEqual(job.handler(self.event, self.context), {"blocked": True})
        self.read.assert_not_called()

    def test_job_package_is_independent(self):
        binary, proof = build(ROOT, JOB)
        self.assertEqual((binary, proof), build(ROOT, JOB))
        self.assertEqual(sha256(binary).hexdigest(), proof["sha256"])
        with ZipFile(BytesIO(binary)) as archive:
            self.assertEqual(
                set(archive.namelist()),
                {
                    "job.py",
                    "costs.py",
                    "journal.py",
                    "authority_checks.py",
                    "authority.py",
                    "relay.py",
                    "edge_jobs.py",
                    "recovery_jobs.py",
                    "monitor.py",
                    "storage.py",
                    "dispatch.py",
                    "inspection.py",
                    "github_reader.py",
                },
            )
            script = "import sys; sys.path.insert(0, '.'); import job; assert job.handler({}, None) == {'blocked': True}"
            from tempfile import TemporaryDirectory

            with TemporaryDirectory(dir=ROOT) as folder:
                archive.extractall(folder)
                subprocess.run(
                    [sys.executable, "-IBS", "-c", script],
                    check=True,
                    cwd=folder,
                    env={},
                )
