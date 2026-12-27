"""Offline rehearsal with three production images in one loopback namespace."""

import argparse
import json
from pathlib import Path
import re
import subprocess
from uuid import uuid4

from test_edge_cloud import CLOSED, DEPLOYMENT, ENDPOINT, HOST, evaluate

HERE = Path(__file__).resolve().parent
GATEWAY = {
    "PUBLIC_HOST": HOST,
    "STAFF_HOST": "staff.example.test",
    "LIGHTSAIL_ORIGIN": ENDPOINT,
    "TEA_DEPLOYMENT": DEPLOYMENT,
    "TEA_EDGE_KEY": "b" * 64,
    "CSP_MODE": "enforce",
    **{name + "_RATE": "30" for name in ("LOGIN", "CALLBACK", "SHARE", "DATA")},
    **{name + "_BURST": "2" for name in ("LOGIN", "CALLBACK", "SHARE", "DATA")},
}


def docker(*command, data=None, fail=False):
    """Report a bounded operation name. Never include Docker args or daemon output."""
    result = subprocess.run(
        ["docker", *command], capture_output=True, input=data, timeout=90
    )
    if bool(result.returncode) != fail:
        raise RuntimeError("Unexpected result from isolated Docker " + command[0])
    return result.stdout + result.stderr


def environment(values):
    return [arg for key, value in values.items() for arg in ("-e", key + "=" + value)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("api", "web", "gateway"):
        parser.add_argument("--" + name, default="ttedge27-" + name)
    images = parser.parse_args()
    for image in vars(images).values():
        if not re.fullmatch(r"[a-z0-9][a-z0-9:._/-]+", image):
            raise ValueError("Invalid local image reference")
        docker("image", "inspect", "-f", "{{.Id}}", image)
    synthetic = evaluate({**CLOSED, "mode": "open"})
    assert synthetic["headers"]["x-tea-deployment"]["value"] == DEPLOYMENT
    assert synthetic["headers"]["x-tea-viewer"]["value"] == "192.0.2.10"
    for patch in (
        {"TEA_EDGE_KEY": ""}, {"TEA_EDGE_KEY": "wrong"}, {"TEA_DEPLOYMENT": ""},
        {"LIGHTSAIL_ORIGIN": HOST}, {"STAFF_HOST": ""}, {"DATA_RATE": "0"},
    ):
        docker("run", "--pull=never", "--network", "none", "--rm",
               *environment({**GATEWAY, **patch}), images.gateway, "nginx", "-t", fail=True)

    names = []
    prefix = "ttedge27-" + uuid4().hex[:12]
    network = "container:" + prefix + "-gateway"

    def start(name, cpu, memory, *args):
        container = prefix + "-" + name
        docker("run", "-d", "--pull=never", "--name", container,
               "--network", "none" if name == "gateway" else network,
               "--cpus", cpu, "--memory", memory, "--memory-swap", memory, *args)
        names.append(container)

    def verify(mode):
        script = HERE.joinpath("cloud_probe.py").read_bytes()
        try:
            docker("run", "--rm", "-i", "--network", network, "--pull=never",
                   images.api, "python", "-", mode, data=script)
        except RuntimeError:
            raise RuntimeError("Local gateway check failed at " + mode) from None

    try:
        # Keep a single 0.5 CPU / 1 GiB application envelope. No public socket.
        start("gateway", "0.10", "192m", *environment(GATEWAY), images.gateway)
        verify("offline")
        start("web", "0.20", "512m", "-e", "HOSTNAME=127.0.0.1", images.web)
        # Exercise the production API image and liveness wrapper with an in-memory
        # application. The production database and HTTPS paths run in rehearse.py.
        start("api", "0.20", "320m", images.api, "python", "-c",
              HERE.joinpath("cloud_upstream.py").read_text())
        verify("active")
        docker("stop", "-t", "1", prefix + "-api")
        verify("offline")
        docker("start", prefix + "-api")
        verify("recovered")
        logs = docker("logs", prefix + "-gateway")
        for sensitive in (
            b"fixture-private", b"/share/", b"tea_staff", b"sessionid", b"192.0.2.",
            b"fixture-token", GATEWAY["TEA_EDGE_KEY"].encode(), DEPLOYMENT.encode(),
        ):
            assert sensitive not in logs, "Sensitive gateway output"
        events = [json.loads(row) for row in logs.splitlines() if row.startswith(b"{")]
        assert events and all(set(row) == {"class", "status", "event", "request_id"}
                              for row in events)
        assert {e["class"] for e in events if e["event"] == "throttled"} == {
            "data", "share", "login", "callback"
        }
        print("Isolated cloud gateway, viewer, protocol, limits, logging and recovery passed.")
    finally:
        if names:
            docker("rm", "-f", *reversed(names))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without Python optimization")
    main()
