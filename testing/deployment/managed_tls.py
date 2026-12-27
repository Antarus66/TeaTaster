"""Exercise the managed TLS settings on loopback with no external network."""

from pathlib import Path
import subprocess
import sys
import tempfile
from uuid import uuid4

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from recovery import POSTGRES, checked, remove_container

HOST = "ep-synthetic-d27.eu-central-1.aws.neon.tech"
START = """
initdb -A trust -D /tmp/pg >/dev/null
cd /tmp/pg
umask 077
cat >server.key
"""
PROBE = """
from pathlib import Path
import sys

import psycopg

from config.managed import connection_options

host = sys.argv[1]
ca = Path("/tmp/fixture.crt")
ca.write_bytes(sys.stdin.buffer.read())
config = connection_options(dict(TEA_DATABASE="neon", TEA_NEON_HOST=host))

def connect(**overrides):
    # hostaddr confines the socket to loopback. libpq still checks the DNS name.
    return psycopg.connect(
        user="postgres", dbname="postgres", hostaddr="127.0.0.1",
        **(config | overrides),
    )

with connect(sslrootcert=str(ca)) as database:
    assert database.execute(
        "SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()"
    ).fetchone() == (True,)

for options, expected in (
    ({}, "certificate verify failed"),
    ({"host": "other." + host, "sslrootcert": str(ca)}, "does not match"),
):
    try:
        connect(**options).close()
    except psycopg.OperationalError as error:
        if expected not in str(error):
            raise
    else:
        raise AssertionError("Invalid database certificate accepted")
"""


def verify(image):
    server = "tea-tls-" + uuid4().hex
    with tempfile.TemporaryDirectory() as folder:
        cert = Path(folder) / "server.crt"
        key = Path(folder) / "server.key"
        checked(
            [
                "openssl",
                "req",
                "-x509",
                "-nodes",
                "-days",
                "1",
                "-newkey",
                "rsa:2048",
                "-subj",
                "/CN=" + HOST,
                "-addext",
                "subjectAltName=DNS:" + HOST,
                "-keyout",
                str(key),
                "-out",
                str(cert),
            ]
        )
        try:
            checked(
                [
                    "docker",
                    "run",
                    "--pull=never",
                    "--network=none",
                    "--log-driver=none",
                    "-d",
                    "--name",
                    server,
                    "-u",
                    "postgres",
                    "--entrypoint",
                    "sleep",
                    POSTGRES,
                    "180",
                ]
            )
            run = ["docker", "exec", "-i", "-u", "postgres", server, "sh", "-ec"]
            checked(run + [START], key.read_bytes())
            checked(
                run
                + [
                    "cd /tmp/pg; cat >server.crt; "
                    "pg_ctl -D . -l /tmp/pg.log -o '-c ssl=on -h 127.0.0.1 -k /tmp' -w start"
                ],
                cert.read_bytes(),
            )
            checked(
                [
                    "docker",
                    "run",
                    "--rm",
                    "-i",
                    "--pull=never",
                    "--read-only",
                    "--tmpfs",
                    "/tmp",
                    "--network=container:" + server,
                    image,
                    "python",
                    "-c",
                    PROBE,
                    HOST,
                ],
                cert.read_bytes(),
                timeout=45,
            )
        finally:
            remove_container(server)


if __name__ == "__main__":
    try:
        verify(sys.argv[1])
    except subprocess.CalledProcessError as error:
        raise SystemExit(error.stderr.decode()[-800:]) from None
    print("Verified TLS, rejected an untrusted CA and rejected a different host")
