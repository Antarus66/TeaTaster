"""Disposable production-shaped inputs. Never use these credentials for a release."""
import json
from pathlib import Path
import secrets
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))
from config.deployment import API_KEYS, DATABASE_KEYS
from config.social import PRODUCTION_PROVIDERS, PROVIDERS

AUTHENTICATION = {name: name in PRODUCTION_PROVIDERS for name in PROVIDERS}


def inputs(folder):
    config = json.loads((ROOT / "deployment/config.example.json").read_text())
    config.update(PUBLIC_ORIGIN="https://tea.example.test", STAFF_HOST="staff.example.test",
                  HTTP_PORT=18080, HTTPS_PORT=18443)
    (folder / "config.json").write_text(json.dumps(config))
    for name in set(API_KEYS + DATABASE_KEYS):
        (folder / name).write_text(secrets.token_urlsafe(48))
    for prefix, host in [("TLS", "tea.example.test"), ("STAFF", "staff.example.test")]:
        subprocess.run([
            "openssl", "req", "-new", "-x509", "-nodes", "-days", "1",
            "-newkey", "rsa:2048", "-subj", "/CN=" + host,
            "-addext", "subjectAltName=DNS:" + host,
            "-keyout", str(folder / (prefix + "_KEY")),
            "-out", str(folder / ("TLS_CERT" if prefix == "TLS" else "STAFF_CA")),
        ], check=True, stderr=subprocess.DEVNULL)
    return config
