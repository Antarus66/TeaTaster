"""One disposable Nano with a synthetic HTTPS replacement and explicit reversal."""

import argparse
from datetime import datetime, timedelta, timezone
from http.client import HTTPException, HTTPSConnection
import json
import re
import signal
import sys
import time
from uuid import uuid4

REGION = "eu-central-1"
IMAGE = "nginx@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8"
LIMIT = 1200
CLEANUP = 300
NAME = r"tea-probe-[0-9a-f]{16}"


def require(ok):
    if not ok:
        raise ValueError("Synthetic service verification failed")


def deployment(name, version):
    require(re.fullmatch(NAME, name) and version in (1, 2))
    config = (
        "events {} http { access_log off; server { listen 8080; "
        "default_type text/plain; add_header Cache-Control no-store; "
        f"return 200 {name}-v{version};"
        " } }"
    )
    command = f"echo '{config}' >/tmp/probe.conf; exec nginx -c /tmp/probe.conf -g 'daemon off;'"
    return dict(
        containers={
            "probe": dict(
                image=IMAGE,
                command=["/bin/sh", "-ec", command],
                ports={"8080": "HTTP"},
            )
        },
        publicEndpoint=dict(
            containerName="probe",
            containerPort=8080,
            healthCheck=dict(
                path="/",
                successCodes="200",
                timeoutSeconds=2,
                intervalSeconds=5,
                healthyThreshold=2,
                unhealthyThreshold=2,
            ),
        ),
    )


def sample(name, url):
    require(re.fullmatch(NAME, name))
    match = re.fullmatch(
        rf"https://({name}\.[a-z0-9-]+\.eu-central-1\.cs\.amazonlightsail\.com)/?",
        url,
    )
    require(match)
    connection = HTTPSConnection(match[1], timeout=3)
    try:
        connection.request(
            "GET", "/?probe=" + uuid4().hex, headers={"Cache-Control": "no-cache"}
        )
        response = connection.getresponse()
        if response.status != 200:
            return 0
        body = response.read(64)
        for version in (1, 2):
            if body == f"{name}-v{version}".encode():
                return version
        raise ValueError("Unexpected successful response")
    except (OSError, HTTPException):
        return 0
    finally:
        connection.close()


def report(**info):
    print(json.dumps(info, sort_keys=True), flush=True)


class Rehearsal:
    def __init__(self, client, account):
        require(re.fullmatch(r"[0-9]{12}", account))
        require(client("sts").get_caller_identity()["Account"] == account)
        self.api = client("lightsail")
        self.name = "tea-probe-" + uuid4().hex[:16]
        self.owner = dict(key="tea-rehearsal", value=uuid4().hex)
        self.prefix = f"arn:aws:lightsail:{REGION}:{account}:"
        self.arn = None
        self.url = None

    def lookup(self):
        try:
            rows = self.api.get_container_services(serviceName=self.name)[
                "containerServices"
            ]
        except self.api.exceptions.NotFoundException:
            return None
        if not rows:
            return None
        (row,) = rows
        require(
            row["containerServiceName"] == self.name
            and self.owner in row["tags"]
            and row["arn"].startswith(self.prefix)
            and self.arn in (None, row["arn"])
        )
        self.arn = row["arn"]
        return row

    def active(self, number, spec):
        row = self.lookup()
        if row is None:
            require(self.arn is None)
            return False
        require(
            row["power"] == "nano"
            and row["scale"] == 1
            and row["isDisabled"] is False
            and not row.get("publicDomainNames")
        )
        current = row.get("currentDeployment") or {}
        if (
            row["state"] != "RUNNING"
            or row.get("nextDeployment")
            or current.get("version", 0) < number
        ):
            return False
        require(
            current["version"] == number
            and current["state"] == "ACTIVE"
            and current["publicEndpoint"] == spec["publicEndpoint"]
            and set(current["containers"]) == {"probe"}
            and self.url in (None, row["url"])
        )
        observed = current["containers"]["probe"]
        require(not observed.get("environment"))
        require(all(observed[k] == v for k, v in spec["containers"]["probe"].items()))
        self.url = row["url"]
        return True

    def stage(self, number, version, deadline):
        spec = deployment(self.name, version)
        before = None
        if number > 1:
            before = 3 - version
            require(self.active(number - 1, deployment(self.name, before)))
            require(sample(self.name, self.url) == before)
        start = time.monotonic()
        require(start < deadline)
        report(starting_deployment=number, expected_marker=version)
        if before:
            self.api.create_container_service_deployment(serviceName=self.name, **spec)
        else:
            expires = datetime.now(timezone.utc) + timedelta(seconds=LIMIT + CLEANUP)
            self.api.create_container_service(
                serviceName=self.name,
                power="nano",
                scale=1,
                deployment=spec,
                tags=[
                    self.owner,
                    dict(key="expires-utc", value=expires.strftime("%Y%m%dT%H%M%SZ")),
                ],
            )
        readings = []
        largest_gap = 0.0
        last = 0.0
        outage = None
        downtime = 0.0
        consecutive = 0
        poll = start
        active = False
        while time.monotonic() < deadline:
            if time.monotonic() >= poll:
                active = self.active(number, spec)
                poll = time.monotonic() + 5
            if self.url:
                result = sample(self.name, self.url)
                elapsed = time.monotonic() - start
                largest_gap = max(largest_gap, elapsed - last)
                last = elapsed
                readings.append([round(elapsed, 3), result])
                if result == 0 and outage is None:
                    outage = elapsed
                elif result and outage is not None:
                    downtime += elapsed - outage
                    outage = None
                consecutive = consecutive + 1 if active and result == version else 0
                if consecutive >= 3 and self.active(number, spec):
                    report(
                        deployment=number,
                        marker=version,
                        elapsed=round(time.monotonic() - start, 3),
                        sampled_outage=round(downtime, 3) if before else None,
                        max_sample_gap=round(largest_gap, 3) if before else None,
                        readings=readings,
                    )
                    return
            time.sleep(1 if self.url else 5)
        report(deployment=number, incomplete=True, readings=readings)
        raise TimeoutError("Deployment or HTTPS confirmation timed out")

    def cleanup(self):
        deadline = time.monotonic() + CLEANUP
        absent = 0
        requested = False
        while time.monotonic() < deadline:
            try:
                row = self.lookup()
                if row is None:
                    absent += 1
                    if absent >= (2 if self.arn else 10):
                        report(service=self.name, absent=True)
                        return
                else:
                    absent = 0
                    if row["state"] != "DELETING" and not requested:
                        self.api.delete_container_service(serviceName=self.name)
                        requested = True
            except ValueError:
                raise
            except Exception:
                # The service may still be busy or a delete reply may have been lost.
                absent = 0
            time.sleep(3)
        raise TimeoutError("Reconcile cleanup for the printed service")

    def run(self):
        (tier,) = [
            p
            for p in self.api.get_container_service_powers()["powers"]
            if p["name"] == "nano" and p["isActive"]
        ]
        require(0 < tier["price"] <= 7)
        require(self.lookup() is None)
        report(
            service=self.name,
            region=REGION,
            monthly_usd=tier["price"],
            image=IMAGE,
            owner=self.owner["value"],
            started_utc=datetime.now(timezone.utc).isoformat(),
        )
        start = time.monotonic()
        try:
            for number, version in enumerate((1, 2, 1), 1):
                self.stage(number, version, start + LIMIT)
            report(reversal_verified=True, elapsed=round(time.monotonic() - start, 3))
        finally:
            self.cleanup()
            report(total_seconds=round(time.monotonic() - start, 3))


def interrupted(signum, frame):
    # Avoid accidental suppression by network error handling.
    raise KeyboardInterrupt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--account", required=True)
    parser.add_argument("--create-and-remove", action="store_true", required=True)
    args = parser.parse_args()
    import boto3
    from botocore.config import Config

    config = Config(
        connect_timeout=3,
        read_timeout=10,
        ignore_configured_endpoint_urls=True,
        retries={"total_max_attempts": 1},
    )
    for sig in (signal.SIGTERM, signal.SIGHUP):
        signal.signal(sig, interrupted)
    try:
        lab = Rehearsal(
            lambda service: boto3.client(service, region_name=REGION, config=config),
            args.account,
        )
        lab.run()
    except (Exception, KeyboardInterrupt) as error:
        print(
            "Probe incomplete. Verify cleanup of the printed service.",
            type(error).__name__,
            getattr(error, "response", {}).get("Error", {}).get("Code", ""),
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
