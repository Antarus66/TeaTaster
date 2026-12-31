"""Exercise the SDK signer with local certificates and transport."""

import json
import os
import subprocess
from base64 import b64encode
from datetime import UTC, datetime, timedelta
from io import BytesIO
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

from botocore.awsrequest import AWSResponse
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from django.test import TestCase

from config import database as database_job
from config import journal_identity
from tea.features.retention.models import RecoveryPosition
from tea.features.retention.services import (
    RecoveryGapError,
    deliver_pending,
    record_account_erasure,
)
from tea.features.retention.services.journal import configured_journal

CLIENT = "tea-journal-1234567890abcdef"
START = datetime(2026, 1, 1, tzinfo=UTC)


def _name(value):
    return x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, value)])


def _inputs(*, issuer="tea-journal-ca", ca=False, signing=True, curve=ec.SECP256R1):
    authority = ec.generate_private_key(ec.SECP256R1())
    private = ec.generate_private_key(curve())
    certificate = (
        x509.CertificateBuilder()
        .subject_name(_name(CLIENT))
        .issuer_name(_name(issuer))
        .public_key(private.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(START)
        .not_valid_after(START + timedelta(days=1))
        .add_extension(x509.BasicConstraints(ca=ca, path_length=None), True)
        .add_extension(
            x509.KeyUsage(signing, False, False, False, False, ca, False, None, None),
            True,
        )
        .sign(authority, hashes.SHA256())
    )
    pem = serialization.Encoding.PEM
    key_bytes = private.private_bytes(
        pem, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
    )
    prefix = "arn:aws:rolesanywhere:eu-central-1:123456789012:"
    return {
        "TEA_DATABASE": "neon",
        "TEA_REMOVAL_BUCKET": "example-journal",
        "AWS_DEFAULT_REGION": "eu-central-1",
        "TEA_JOURNAL_CLIENT": CLIENT,
        "TEA_JOURNAL_CERTIFICATE": b64encode(certificate.public_bytes(pem)).decode(),
        "TEA_JOURNAL_PRIVATE_KEY": b64encode(key_bytes).decode(),
        "TEA_JOURNAL_ROLE_ARN": "arn:aws:iam::123456789012:role/tea-journal",
        "TEA_JOURNAL_PROFILE_ARN": f"{prefix}profile/{uuid4()}",
        "TEA_JOURNAL_TRUST_ANCHOR_ARN": f"{prefix}trust-anchor/{uuid4()}",
    }


class _Body(BytesIO):
    def stream(self):
        yield self.read()


class JournalIdentityTests(TestCase):
    def setUp(self):
        self.now = START
        self.enterContext(patch.dict(os.environ, _inputs(), clear=True))
        self.enterContext(self.settings(SETTINGS_MODULE="config.production"))
        self.enterContext(patch.object(journal_identity, "_now", lambda: self.now))
        self.helper = self.enterContext(patch.object(subprocess, "run"))
        self.addCleanup(journal_identity.journal_client.cache_clear)

    def issue(self, command, **options):
        self.assertEqual(
            command[:2], ["/usr/local/bin/aws_signing_helper", "credential-process"]
        )
        arguments = dict(zip(command[2::2], command[3::2], strict=True))
        self.assertEqual(arguments["--session-duration"], "900")
        self.assertEqual(arguments["--region"], "eu-central-1")
        for flag, fd in zip(
            ("--certificate", "--private-key"), options["pass_fds"], strict=True
        ):
            self.assertEqual(arguments[flag], f"/proc/self/fd/{fd}")
            self.assertEqual(os.fstat(fd).st_mode & 0o777, 0o600)
            self.assertEqual(os.fstat(fd).st_nlink, 0)
            key = "TEA_JOURNAL_" + flag[2:].upper().replace("-", "_")
            data = Path(arguments[flag]).read_bytes()
            self.assertEqual(b64encode(data).decode(), os.environ[key])
        self.assertEqual(options["env"], {})
        self.assertEqual(options["stderr"], subprocess.DEVNULL)
        self.assertEqual(options["stdin"], subprocess.DEVNULL)
        return subprocess.CompletedProcess(
            command, 0, stdout=json.dumps(self.response())
        )

    def response(self):
        return {
            "Version": 1,
            "AccessKeyId": f"test{self.helper.call_count}",
            "SecretAccessKey": "synthetic",
            "SessionToken": "token",
            "Expiration": (self.now + timedelta(seconds=900)).isoformat(),
        }

    def test_expiry_retry_and_lost_receipt(self):
        journal = configured_journal()
        self.assertFalse(self.helper.called)
        self.helper.side_effect = self.issue
        writes = []
        signatures = []

        def capture(params, **kwargs):
            writes.append(params["Body"])

        journal.client.meta.events.register(
            "before-parameter-build.s3.PutObject", capture
        )

        def send(transport, request):
            self.assertIn(
                "https://s3.eu-central-1.amazonaws.com/example-journal/removals/",
                request.url,
            )
            signatures.append(request.headers["Authorization"])
            if request.method == "PUT":
                self.assertEqual(request.headers["If-None-Match"], b"*")
                if len(writes) > 1:
                    error = b"<Error><Code>PreconditionFailed</Code></Error>"
                    return AWSResponse(request.url, 412, {}, _Body(error))
                # The first session expires before the readback.
                self.now += timedelta(seconds=901)
                self.helper.side_effect = ValueError("private diagnostic")
                return AWSResponse(request.url, 200, {}, _Body())
            return AWSResponse(request.url, 200, {}, _Body(writes[0]))

        self.enterContext(patch("botocore.httpsession.URLLib3Session.send", send))
        with self.assertLogs("botocore.credentials", "WARNING") as logs:
            with self.assertRaises(RecoveryGapError):
                with self.captureOnCommitCallbacks(execute=True):
                    record_account_erasure(uuid4())
        self.assertNotIn("private diagnostic", str(logs.output))
        self.assertEqual(RecoveryPosition.objects.get().delivered, 0)
        self.assertEqual(self.helper.call_count, 2)
        self.helper.side_effect = self.issue
        self.assertEqual(deliver_pending(journal), 1)
        self.assertEqual(RecoveryPosition.objects.get().delivered, 1)
        self.assertEqual(writes, [writes[0], writes[0]])
        self.assertEqual(self.helper.call_count, 3)
        self.assertIn(b"Credential=test1/", signatures[0])
        self.assertIn(b"Credential=test3/", signatures[-1])
        self.now += timedelta(seconds=811)
        self.assertEqual(deliver_pending(journal), 1)
        self.assertEqual(self.helper.call_count, 4)
        self.assertIn(b"Credential=test4/", signatures[-1])

    def test_startup_checks_local_inputs_only(self):
        values = dict(os.environ)
        self.assertIsNone(journal_identity.validate_client(values))
        for change in (
            {"TEA_JOURNAL_PRIVATE_KEY": "private diagnostic"},
            {"AWS_ENDPOINT_URL": "other"},
            {"AWS_PROFILE": "other"},
        ):
            with self.assertRaisesRegex(
                ValueError, "^Journal configuration unavailable$"
            ):
                journal_identity.validate_client(values | change)
        self.helper.assert_not_called()

    def test_unexpected_aws_environment_has_safe_distinct_error(self):
        values = dict(os.environ) | {"AWS_PROFILE": "private diagnostic"}
        with self.assertRaises(journal_identity.UnexpectedAwsEnvironmentError) as error:
            journal_identity.validate_client(values)
        self.assertNotIn("private diagnostic", str(error.exception))
        self.helper.assert_not_called()

    def test_lightsail_metadata_and_credential_provider_isolation(self):
        values = dict(os.environ) | {
            "TEA_SECRET_SOURCE": "lightsail",
            "TEA_JOB": "api",
            "AWS_REGION": "eu-central-1",
            "AWS_EXECUTION_ENV": "container",
            "AWS_CONTAINER_CREDENTIALS_RELATIVE_URI": "/synthetic",
        }
        with (
            patch.dict(os.environ, values, clear=True),
            patch.object(database_job.sys, "argv", ["database", "serve"]),
            patch.object(database_job, "verify_runtime") as verify,
            patch.object(database_job.os, "execvp") as execute,
        ):
            database_job.main()
            self.assertNotIn("AWS_CONTAINER_CREDENTIALS_RELATIVE_URI", os.environ)
            journal_identity.validate_client(os.environ)
            verify.assert_called_once()
            execute.assert_called_once()
            for name in ("AWS_ACCESS_KEY_ID", "AWS_CONTAINER_CREDENTIALS_FULL_URI"):
                with patch.dict(os.environ, {name: "synthetic"}):
                    with self.assertRaises(
                        journal_identity.UnexpectedAwsEnvironmentError
                    ):
                        journal_identity.validate_client(os.environ)
            with patch.dict(os.environ, {"AWS_REGION": "us-east-1"}):
                with self.assertRaises(journal_identity.UnexpectedAwsEnvironmentError):
                    journal_identity.validate_client(os.environ)

    def test_rejects_untrusted_inputs_without_calling_helper(self):
        for change in (
            _inputs(ca=True),
            _inputs(curve=ec.SECP384R1),
            _inputs(signing=False),
            _inputs(issuer="other"),
            {"TEA_JOURNAL_PRIVATE_KEY": _inputs()["TEA_JOURNAL_PRIVATE_KEY"]},
            {"TEA_JOURNAL_CERTIFICATE": "invalid"},
            {"TEA_JOURNAL_CLIENT": "tea-journal-0000000000000000"},
            {"TEA_JOURNAL_ROLE_ARN": "arn:aws:iam::123456789013:role/tea-journal"},
        ):
            with patch.dict(os.environ, change), self.assertRaises(RuntimeError):
                journal_identity._renew()
        for self.now in (START - timedelta(seconds=1), START + timedelta(days=1)):
            with self.assertRaises(RuntimeError):
                journal_identity._renew()
        self.helper.assert_not_called()

    def test_rejects_ambient_credentials_and_endpoints(self):
        for key in ("AWS_ACCESS_KEY_ID", "AWS_ENDPOINT_URL", "AWS_PROFILE"):
            with patch.dict(os.environ, {key: "invalid"}):
                with self.assertRaises(RecoveryGapError):
                    configured_journal()
        self.helper.assert_not_called()

    def test_session_stops_at_certificate_expiry_and_files_close(self):
        self.now = START + timedelta(days=1, minutes=-5)
        self.helper.side_effect = self.issue
        credentials = journal_identity._renew()
        self.assertEqual(
            datetime.fromisoformat(credentials["expiry_time"]),
            START + timedelta(days=1),
        )
        for fd in self.helper.call_args.kwargs["pass_fds"]:
            with self.assertRaises(OSError):
                os.fstat(fd)

    def test_clock_skew_never_extends_access_or_hides_an_overlong_session(self):
        result = self.response()
        result["Expiration"] = (self.now + timedelta(seconds=903)).isoformat()
        self.helper.return_value.stdout = json.dumps(result)
        credentials = journal_identity._renew()
        self.assertEqual(
            datetime.fromisoformat(credentials["expiry_time"]),
            self.now + timedelta(seconds=900),
        )
        self.now = START + timedelta(days=1, minutes=-5)
        result["Expiration"] = (self.now + timedelta(seconds=906)).isoformat()
        self.helper.return_value.stdout = json.dumps(result)
        with self.assertRaises(RuntimeError):
            journal_identity._renew()

    def test_invalid_helper_output_and_timeout(self):
        result = self.response()
        for change in (
            {"Version": 2},
            {"Expiration": START.isoformat()},
            {"Expiration": (START + timedelta(days=1)).isoformat()},
            {"SessionToken": ""},
        ):
            self.helper.return_value.stdout = json.dumps(result | change)
            with self.assertRaisesRegex(RuntimeError, "^Journal session unavailable$"):
                journal_identity._renew()
        self.helper.side_effect = subprocess.TimeoutExpired("private", 10)
        with self.assertRaisesRegex(RuntimeError, "^Journal session unavailable$"):
            journal_identity._renew()

    def test_compose_uses_the_local_directory(self):
        with patch.dict(os.environ, TEA_DATABASE="compose"):
            with patch("tea.features.retention.services.journal.FileJournal") as local:
                self.assertIs(configured_journal(), local.return_value)
                local.assert_called_once_with("/var/lib/tea-removals")
        self.helper.assert_not_called()
