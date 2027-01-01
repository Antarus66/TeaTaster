"""Trusted site readbacks and calls to separately authorized jobs."""

import json
import re
import secrets
import time
from types import MappingProxyType

from cloud import (
    edge_transition,
    validate_credential_access_review,
    validate_journal_identity,
    validate_secret_names,
)
from journal import unique
from release import digest
from .authority_checks import require

# The controller SDK client has one 3s connection and one 20s read.
REQUEST_SECONDS = 23
MAINTENANCE_SECONDS = 180


def next_delay(seconds):
    # Every poll validates the live gate. Reduce polls during long waits.
    return min(seconds * 2, 12)


# Both controllers must be able to close and drain after a failed change.
COMMON_JOBS = {
    "reviewed",
    "allowances",
    "alert",
    "credentials",
    "observe",
    "fenced",
    "drain",
    "setup_receipt",
    "ready",
    "recovery",
}
CONTROLLER_JOBS = {
    "tea-prepare": {
        "backup",
        "empty",
        "verify_backup",
        "provision",
        "migrate",
        "private_start",
    },
    "tea-admission": {"compatible", "authority", "smoke"},
}


def job_targets(jobs, account, controller):
    """Validate the entire operation map before any release side effect."""
    require(controller in CONTROLLER_JOBS)
    require(
        isinstance(jobs, dict)
        and jobs.keys() == COMMON_JOBS | CONTROLLER_JOBS[controller]
    )
    target = re.compile(
        f"arn:aws:lambda:eu-central-1:{account}:function:tea-job-[a-z-]+:[1-9][0-9]*"
    )
    for arn in jobs.values():
        require(isinstance(arn, str) and target.fullmatch(arn) is not None)
    return MappingProxyType(jobs.copy())


class Site:
    def __init__(self, profile, client, read):
        self.profile, self.read, self.client = profile, read, client
        self.service = profile["service"]
        self.arn = profile["edge"]
        self.controller = profile["controller"]
        parts = self.controller.split(":")
        self.account = parts[4]
        self.prepare = parts[6] == "tea-prepare"
        self.jobs = job_targets(profile.get("jobs"), self.account, parts[6])
        require(
            self.arn.startswith(f"arn:aws:cloudfront::{self.account}:key-value-store/")
        )
        self.edge = client("cloudfront-keyvaluestore")
        self.lightsail = client("lightsail")
        self.manifest = None
        self._worker = None
        self._drained = None
        self._pending = False
        self._challenge = None
        self._inspection_gate = None
        self._inspection_deadline = None
        self.run = None
        self._deadline = None

    def set_deadline(self, check):
        """Bind the controller's remaining time before starting a release."""
        require(callable(check) and self._deadline is None and self._worker is None)
        self._deadline = check

    def _check(self, seconds=0):
        if self._deadline is None:
            return float("inf")
        return self._deadline(seconds)

    def _read_secret(self, ref):
        self._check(REQUEST_SECONDS)
        return self.read(ref)

    def _wait(self, seconds):
        # Leave time for the request after a polling delay.
        self._check(seconds + REQUEST_SECONDS)
        time.sleep(seconds)

    @property
    def worker(self):
        from .worker import Worker

        require(self.prepare)
        if self._worker is None:
            self._worker = Worker(
                self.service, self.profile["worker"], self._read_secret, self._check
            )
        return self._worker

    def job(self, operation, *args):
        # Targets come solely from protected settings. Never send process secrets.
        require(operation in self.jobs)
        arn = self.jobs[operation]
        request = dict(
            service=self.service,
            operation=operation,
            controller=self.controller,
            args=args,
            nonce=secrets.token_hex(16),
            issued=int(time.time()),
        )
        client = self.client("lambda")
        self._check(REQUEST_SECONDS)
        response = client.invoke(
            FunctionName=arn,
            InvocationType="RequestResponse",
            Payload=json.dumps(request, allow_nan=False).encode(),
        )
        with response["Payload"] as stream:
            require(response["StatusCode"] == 200 and "FunctionError" not in response)
            require(response["ExecutedVersion"] == arn.split(":")[-1])
            data = stream.read(65537)
        self._check()
        require(len(data) <= 65536)
        row = json.loads(data, object_pairs_hook=unique)
        require(set(row) == {"request", "observed", "result"})
        require(row["request"] == digest(request))
        require(
            type(row["observed"]) is int
            and request["issued"] <= row["observed"] <= time.time()
        )
        require(time.time() - row["observed"] < 30)
        return row["result"]

    def reviewed(self, revision):
        row = self.job("reviewed", revision)
        require(row["revision"] == revision and row["service"] == self.service)
        require(row["credential_version"] == self.profile["credential_version"])
        require(row["configuration"] == digest(self.config()))
        require(row["reviewed"] is True and row["preview"] is False)
        require(
            row["charges_approved"] is True
            and type(row["expires"]) is int
            and time.time() < row["expires"]
        )
        if self.manifest is not None:
            require(row == self.manifest)
        self.manifest = row
        return row

    def config(self):
        config = self.profile["config"]
        require(
            config["service"] == self.service and config["region"] == "eu-central-1"
        )
        validate_credential_access_review(config)
        return config

    def _reviewed_job(self, operation, *args):
        require(self.manifest is not None and time.time() < self.manifest["expires"])
        return self.job(
            operation, *args, self.manifest["revision"], self.manifest["configuration"]
        )

    def secrets(self):
        require(self.manifest is not None and time.time() < self.manifest["expires"])
        refs = self.profile.get("secrets")
        require(isinstance(refs, dict) and set(refs) == {"origin", "api", "journal"})
        validate_secret_names(refs)
        require(
            self._reviewed_job(
                "credentials", self.manifest["credential_version"], digest(refs)
            )
            is True
        )
        result = {"origin": self._read_secret(refs["origin"])}
        for group in ("api", "journal"):
            result[group] = {
                name: self._read_secret(ref) for name, ref in refs[group].items()
            }
        validate_journal_identity(
            dict(
                result["journal"], AWS_DEFAULT_REGION=self.profile["config"]["region"]
            ),
            account=self.account,
        )
        return result

    def allowances(self):
        return self._reviewed_job("allowances")

    def alert(self, alerts):
        return self._reviewed_job("alert", digest(alerts)) is True

    def gate(self):
        def version():
            self._check(REQUEST_SECONDS)
            return self.edge.describe_key_value_store(KvsARN=self.arn)["ETag"]

        etag = version()
        self._check(REQUEST_SECONDS)
        row = self.edge.get_key(KvsARN=self.arn, Key="admission")
        state = json.loads(row["Value"], object_pairs_hook=unique)
        require(bool(etag) and etag == version())
        require(
            type(state["version"]) is int
            and state["version"] == 1
            and state["host"] == self.profile["config"]["host"]
            and re.fullmatch("[a-f0-9]{64}", state["deployment"]) is not None
        )
        require(state["mode"] in ("closed", "test", "opening", "open"))
        return state, etag

    def emergency_close(self, deployment):
        current, etag = self.gate()
        require(current["deployment"] == deployment)
        self._close(current, etag)
        return True

    def _close(self, current, etag):
        deployment = current["deployment"]
        if current["mode"] != "closed":
            self._check(REQUEST_SECONDS)
            expected = edge_transition(
                self.edge,
                self.arn,
                etag,
                current,
                deployment,
                "closed",
                admission=False,
            )
            state, actual = self.gate()
            require(
                expected == actual
                and state["mode"] == "closed"
                and state["deployment"] == deployment
            )
            return state, actual
        return current, etag

    def bind_decision(self, event):
        require(self.run is None and self.manifest is not None)
        require(event["revision"] == self.manifest["revision"])
        require(
            event["action"]
            == ("prepare" if self.prepare else self.manifest["operation"])
        )
        require(re.fullmatch("[1-9][0-9]*", event["run"]) is not None)
        self.run = event["run"]

    def _maintenance(self, operation, *args):
        require(self.run is not None and self.prepare)
        require(not self._pending)
        self._require_drain()
        self._check(MAINTENANCE_SECONDS)
        # Even a failed submit may have reached durable storage. Keep the
        # lease locked unless the claimed operation verifiably completed.
        self._pending = True
        result = self._exchange(operation, self._drained, MAINTENANCE_SECONDS, *args)
        self._require_drain()
        self._pending = False
        return result

    def _exchange(self, operation, gate, seconds, *args):
        deadline = time.monotonic() + seconds
        params = self.run, digest(gate), self.manifest["database"], *args
        require(self._reviewed_job(operation, "submit", *params) == "pending")
        delay = 3
        while time.monotonic() < deadline:
            self._wait(delay)
            delay = next_delay(delay)
            require(self.gate() == gate and time.monotonic() < deadline)
            result = self._reviewed_job(operation, "poll", *params)
            if result != "pending":
                require(time.monotonic() < deadline and self.gate() == gate)
                return result
        raise ValueError("Private operation timed out")

    def close_and_drain(self, service, *, expected_gate=None):
        require(service == self.service)
        self._drained = None
        self._challenge = None
        self._inspection_gate = None
        self._inspection_deadline = None
        challenge = secrets.token_hex(16)
        current, version = self.gate()
        if expected_gate is not None:
            require((current, version) == expected_gate)
        closed, etag = self._close(current, version)
        require(
            closed
            == dict(
                version=1,
                host=current["host"],
                deployment=current["deployment"],
                mode="closed",
            )
        )
        if (
            self._pending
            or self.run is None
            or self._exchange("drain", (closed, etag), 60, challenge) is not True
            or not self.fenced()
        ):
            return False
        require(self.gate() == (closed, etag))
        self._challenge = challenge
        self._drained = (closed, etag)
        return True

    def fenced(self):
        state, _ = self.gate()
        return (
            state["mode"] == "closed"
            and self._reviewed_job("fenced", state["deployment"]) is True
        )

    def _require_drain(self):
        require(self.prepare and self._drained is not None)
        require(self.gate() == self._drained and self.fenced())
        require(self.gate() == self._drained)

    def backup(self, run):
        require(run == self.run)
        return self._maintenance("backup", run)

    def verify_empty(self, database):
        return self.prepare and self._maintenance("empty", database) is True

    def verify_backup(self, receipt):
        return self.prepare and self._proof("verify_backup", receipt) is True

    def setup(self, job, image, image_digest, run):
        require(job in ("provision", "migrate"))
        require(run == self.run)
        return self._maintenance(job, self._challenge, image, image_digest, run) is True

    def start_private(self, desired):
        require(
            self.prepare and desired["serviceName"] == self.service and self.fenced()
        )
        require(self.manifest is not None and time.time() < self.manifest["expires"])
        candidate = self.manifest["deployment"]
        gateway = desired["containers"]["gateway"]["environment"]
        require(
            re.fullmatch("[a-f0-9]{64}", candidate) is not None
            and gateway["TEA_DEPLOYMENT"] == candidate == self.config()["deployment"]
            and gateway["PUBLIC_HOST"] == self.manifest["host"] == self.config()["host"]
        )
        # Consume the exact closed version that survived the writer drain.
        closed, etag = self.gate()
        require(self._drained == (closed, etag))
        self._check(MAINTENANCE_SECONDS)
        self._drained = None
        replacement = closed | {"deployment": candidate}
        if replacement != closed:
            updated = self.edge.put_key(
                KvsARN=self.arn,
                Key="admission",
                IfMatch=etag,
                Value=json.dumps(replacement, separators=(",", ":")),
            )["ETag"]
            require(bool(updated) and updated != etag)
            etag = updated
        require(self.gate() == (replacement, etag))
        require(self.fenced() and self.gate() == (replacement, etag))
        require(time.time() < self.manifest["expires"])
        self._check(MAINTENANCE_SECONDS)
        response = self.lightsail.create_container_service_deployment(**desired)
        require(response["containerService"]["containerServiceName"] == self.service)
        # Do not retry the create request. Poll only an independently confirmed
        # activation of this exact candidate while its gate stays closed.
        deadline = time.monotonic() + MAINTENANCE_SECONDS
        delay = 5
        while time.monotonic() < deadline:
            require(self.gate() == (replacement, etag))
            status = self._reviewed_job("private_start", candidate)
            if status is True:
                require(
                    time.monotonic() < deadline and self.gate() == (replacement, etag)
                )
                self._inspection_gate = (replacement, etag)
                self._inspection_deadline = time.monotonic() + 180
                return True
            require(status == "pending")
            self._wait(delay)
            delay = next_delay(delay)
        raise ValueError("Private startup timed out")

    def _proof(self, operation, *args):
        # Admission never waits for new evidence after an owner decision.
        if not self.prepare:
            result = self._reviewed_job(operation, *args)
            require(result != "pending")
            return result
        gate, deadline = self._inspection_gate, self._inspection_deadline
        if operation == "verify_backup":
            gate, deadline = self._drained, time.monotonic() + 60
        if gate is None:
            return False
        delay = 3
        while time.monotonic() < deadline:
            require(self.gate() == gate)
            result = self._reviewed_job(operation, *args)
            require(self.gate() == gate and time.monotonic() < deadline)
            if result != "pending":
                return result
            self._wait(delay)
            delay = next_delay(delay)
        raise ValueError("Missing protected observation")

    def observe(self, observation, manifest, version):
        require(manifest == self.manifest and type(version) is int and version > 0)
        return self._proof("observe", observation, digest(manifest), version) is True

    def setup_receipt(self, job, identity):
        return self._proof("setup_receipt", job, digest(identity))

    def private_readiness(self, identity):
        return self._proof("ready", digest(identity)) is True

    def recovery_monitor_ready(self, database):
        require(self.prepare and database == self.manifest["database"])
        return self._reviewed_job("recovery", database, {"mode": "monitor"}) == {
            "monitor": database
        }

    def verify_recovery(self, identity, window=None):
        require(window is None or not self.prepare)
        return (
            self._proof(
                "recovery",
                digest(identity),
                {"mode": "standard"} if window is None else window,
            )
            is True
        )

    def compatible(self, identity, action):
        return self._reviewed_job("compatible", digest(identity), action) is True

    def authority_current(self, event, identity):
        return (
            not self.prepare
            and event.get("candidate") == digest(identity)
            and self._reviewed_job(
                "authority",
                event["run"],
                event["action"],
                event["candidate"],
                digest(event),
            )
            is True
        )

    def smoke(self, key):
        require(not self.prepare)
        state, _ = self.gate()
        require(state["mode"] == "opening" and time.time() < state["expires"])
        return self._reviewed_job("smoke", key) is True
