"""Issue renewable, certificate-bound sessions for removal delivery."""

import json
import os
import subprocess
from base64 import b64decode
from datetime import UTC, datetime, timedelta
from functools import cache
from tempfile import TemporaryFile

from botocore.config import Config
from botocore.credentials import DeferredRefreshableCredentials
from botocore.session import Session
from cryptography import x509
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec

from .deployment import validate_journal_identity

SESSION_SECONDS = 900
RENEW_SECONDS = 90
CLOCK_SKEW_SECONDS = 5


class UnexpectedAwsEnvironmentError(ValueError):
    """Reject unexpected AWS configuration without exposing values."""


def _now():
    return datetime.now(UTC)


def _common_name(name):
    (attribute,) = name.get_attributes_for_oid(x509.NameOID.COMMON_NAME)
    return attribute.value


def _check_environment(values):
    allowed = {"AWS_DEFAULT_REGION"}
    if values.get("TEA_SECRET_SOURCE") == "lightsail":
        allowed.update({"AWS_REGION", "AWS_EXECUTION_ENV"})
        if values.get("AWS_REGION", values.get("AWS_DEFAULT_REGION")) != values.get(
            "AWS_DEFAULT_REGION"
        ):
            raise UnexpectedAwsEnvironmentError
    if any(k.startswith("AWS_") and k not in allowed for k in values):
        raise UnexpectedAwsEnvironmentError
    validate_journal_identity(values)


def _identity(values):
    _check_environment(values)
    cert = x509.load_pem_x509_certificate(
        b64decode(values["TEA_JOURNAL_CERTIFICATE"], validate=True)
    )
    key = serialization.load_pem_private_key(
        b64decode(values["TEA_JOURNAL_PRIVATE_KEY"], validate=True), password=None
    )
    extensions = cert.extensions
    if (
        _common_name(cert.subject) != values["TEA_JOURNAL_CLIENT"]
        or _common_name(cert.issuer) != "tea-journal-ca"
        or not isinstance(key, ec.EllipticCurvePrivateKey)
        or not isinstance(key.curve, ec.SECP256R1)
        or cert.public_key() != key.public_key()
        or extensions.get_extension_for_class(x509.BasicConstraints).value.ca
        or not extensions.get_extension_for_class(x509.KeyUsage).value.digital_signature
        or not cert.not_valid_before_utc <= _now() < cert.not_valid_after_utc
    ):
        raise ValueError
    return cert, key


def validate_client(values):
    """Check local startup inputs without fetching credentials."""
    try:
        _identity(values)
    except UnexpectedAwsEnvironmentError:
        raise UnexpectedAwsEnvironmentError(
            "Journal configuration unavailable"
        ) from None
    except Exception:
        raise ValueError("Journal configuration unavailable") from None


def _issue(values, cert, key):
    # Hand the helper only open descriptors. No named key survives
    # a failed process or a container restart.
    with TemporaryFile(dir="/dev/shm") as leaf, TemporaryFile(dir="/dev/shm") as signer:
        leaf.write(cert.public_bytes(serialization.Encoding.PEM))
        signer.write(
            key.private_bytes(
                serialization.Encoding.PEM,
                serialization.PrivateFormat.PKCS8,
                serialization.NoEncryption(),
            )
        )
        leaf.seek(0)
        signer.seek(0)
        command = [
            "/usr/local/bin/aws_signing_helper",
            "credential-process",
            "--certificate",
            f"/proc/self/fd/{leaf.fileno()}",
            "--private-key",
            f"/proc/self/fd/{signer.fileno()}",
            "--region",
            values["AWS_DEFAULT_REGION"],
            "--trust-anchor-arn",
            values["TEA_JOURNAL_TRUST_ANCHOR_ARN"],
            "--profile-arn",
            values["TEA_JOURNAL_PROFILE_ARN"],
            "--role-arn",
            values["TEA_JOURNAL_ROLE_ARN"],
            "--session-duration",
            str(SESSION_SECONDS),
        ]
        result = subprocess.run(
            command,
            env={},
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            pass_fds=(leaf.fileno(), signer.fileno()),
            timeout=10,
            check=True,
        )
        return json.loads(result.stdout)


def _renew():
    try:
        cert, key = _identity(os.environ)
        result = _issue(os.environ, cert, key)
        fields = ("AccessKeyId", "SecretAccessKey", "SessionToken")
        now = _now()
        issued_until = datetime.fromisoformat(result["Expiration"])
        limit = now + timedelta(seconds=SESSION_SECONDS)
        deadline = min(issued_until, limit, cert.not_valid_after_utc)
        if (
            result["Version"] != 1
            or not all(isinstance(result[k], str) and result[k].strip() for k in fields)
            or issued_until > limit + timedelta(seconds=CLOCK_SKEW_SECONDS)
            or (deadline - now).total_seconds() <= RENEW_SECONDS
        ):
            raise ValueError
        return {
            "access_key": result["AccessKeyId"],
            "secret_key": result["SecretAccessKey"],
            "token": result["SessionToken"],
            "expiry_time": deadline.isoformat(),
        }
    except Exception:
        # Botocore includes refresh failures in diagnostics.
        raise RuntimeError("Journal session unavailable") from None


class _JournalCredentials(DeferredRefreshableCredentials):
    # The SDK default refresh window spans a full 15-minute session.
    # Require renewal on first use and in the final 90 seconds.
    _advisory_refresh_timeout = _mandatory_refresh_timeout = RENEW_SECONDS


class _JournalProvider:
    def load_credentials(self):
        return _JournalCredentials(_renew, method="roles-anywhere", time_fetcher=_now)


@cache
def journal_client():
    """Only request credentials when the post-commit write starts."""
    _check_environment(os.environ)
    session = Session()
    session.set_config_variable("config_file", os.devnull)
    session.set_config_variable("credentials_file", os.devnull)
    session.register_component("credential_provider", _JournalProvider())
    return session.create_client(
        "s3",
        region_name="eu-central-1",
        endpoint_url="https://s3.eu-central-1.amazonaws.com",
        config=Config(
            signature_version="s3v4",
            ignore_configured_endpoint_urls=True,
            proxies={},
            connect_timeout=3,
            read_timeout=5,
            retries={"mode": "standard", "total_max_attempts": 2},
        ),
    )
