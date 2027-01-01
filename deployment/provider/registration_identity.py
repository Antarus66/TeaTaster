"""Issue a single-use worker identity inside the independent setup authority."""

from base64 import b64encode
from hashlib import sha256
from ipaddress import IPv4Address, IPv4Network
import re
import secrets
import ssl
import subprocess
import time


def require(ok):
    if not ok:
        raise ValueError("Unconfirmed registration identity")


def issue(client, account, host, through):
    """Create only. The caller must own the serialized setup slot and reconcile failures."""
    require(re.fullmatch(r"[0-9]{12}", account))
    require(str(IPv4Address(host)) == host)
    require(
        any(
            IPv4Address(host) in IPv4Network(cidr)
            for cidr in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")
        )
    )
    require(type(through) is int and time.time() < through < time.time() + 23 * 3600)
    ssm, sts = client("ssm"), client("sts")
    require(ssm.meta.region_name == "eu-central-1")
    require(ssm.meta.endpoint_url == "https://ssm.eu-central-1.amazonaws.com")
    require(ssm.meta.config.ignore_configured_endpoint_urls is True)
    require(ssm.meta.config.retries.get("total_max_attempts") == 1)
    require(sts.meta.endpoint_url == "https://sts.eu-central-1.amazonaws.com")
    require(sts.meta.config.ignore_configured_endpoint_urls is True)
    require(sts.get_caller_identity()["Account"] == account)

    # Keep the generated key off disk and out of arguments and logs.
    process = subprocess.run(
        [
            "openssl",
            "req",
            "-new",
            "-x509",
            "-nodes",
            "-days",
            "1",
            "-newkey",
            "ec",
            "-pkeyopt",
            "ec_paramgen_curve:prime256v1",
            "-subj",
            "/CN=" + host,
            "-addext",
            "subjectAltName=IP:" + host,
            "-addext",
            "basicConstraints=critical,CA:FALSE",
            "-addext",
            "extendedKeyUsage=serverAuth",
            "-keyout",
            "-",
            "-out",
            "-",
        ],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        timeout=10,
        check=False,
    )
    require(process.returncode == 0)
    key, header, rest = process.stdout.partition(b"-----BEGIN CERTIFICATE-----")
    require(header and b"PRIVATE" not in rest)
    pem = (header + rest).decode("ascii")

    # Check the two public keys before committing either credential.
    def public_key(args, data):
        result = subprocess.run(
            ["openssl", *args],
            input=data,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=5,
            check=False,
        )
        require(
            result.returncode == 0
            and result.stdout.startswith(b"-----BEGIN PUBLIC KEY-----")
        )
        return result.stdout

    require(
        public_key(["pkey", "-pubout", "-passin", "pass:"], key)
        == public_key(["x509", "-pubkey", "-noout"], pem.encode("ascii"))
    )
    der = ssl.PEM_cert_to_DER_cert(pem)
    require(ssl.DER_cert_to_PEM_cert(der) == pem)
    ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT).load_verify_locations(cadata=der)
    for name, value in (
        ("registration-tls", pem + key.decode("ascii")),
        ("ticket", secrets.token_hex(32)),
    ):
        require(time.time() < through)
        row = ssm.put_parameter(
            Name="/teawheel/worker/" + name,
            Value=value,
            Type="SecureString",
            Tier="Standard",
            Overwrite=False,
        )
        require(row["Version"] == 1 and row["Tier"] == "Standard")
    require(time.time() < through)
    return dict(
        certificate_der=b64encode(der).decode(),
        certificate_sha256=sha256(der).hexdigest(),
    )
