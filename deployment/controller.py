"""Owner-authorized orchestration. Privileged provider clients are injected by setup."""

from contextlib import closing, contextmanager
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from pathlib import Path
import re
from tempfile import TemporaryDirectory

from builds import dispatch, register, selected, stage_archives
from cloud import deployment, edge_transition, inspect_service, inspected_identity, run
from costs import estimate, pressure
from dispatch import DISPATCH_WINDOW
from performance import verify
from release import decision, digest, launch_identity, template
from release_store import Lease
from recovery import source


def now():
    return datetime.now(timezone.utc)


def require(value):
    if value is not True:
        raise ValueError("Missing protected observation")


class ReleaseClock:
    """Only failure closure may spend the final three minutes of an invocation."""

    RESERVE = 180

    def __init__(self, milliseconds):
        self.milliseconds = milliseconds
        self.expires = None
        self.closing = False

    def limit(self, expiry):
        if self.expires is None or expiry < self.expires:
            self.expires = expiry

    def check(self, seconds=0):
        milliseconds = self.milliseconds()
        if type(milliseconds) is not int or milliseconds <= 0:
            raise TimeoutError("Invalid controller clock")
        left = milliseconds / 1000
        if not self.closing:
            if self.expires is not None:
                left = min(left, self.expires - now().timestamp())
            left -= self.RESERVE
        if left <= seconds:
            raise TimeoutError("Insufficient time to complete release operation")
        return left


def evidence_status(store, event):
    """Read-only readiness signal. Publication independently validates all receipts."""
    key = event["candidate"]
    state, _, _ = store.read("state")
    require(state["mode"] == "private" and state["candidate"] == key)
    row, _, _ = store.read("candidates/" + key)
    require(row["prepared_by"] == event["run"] and row["operation"] == "publish")
    require(
        row["identity"]["revision"] == event["revision"]
        and digest(row["identity"]) == key
    )
    result = dict(action="observe", run=event["run"], candidate=key)
    for kind in ("submitted", "verified", "bursts", "observations"):
        try:
            proof, _, _ = store.read(kind + "/" + key)
        except Exception as error:
            # S3 can report AccessDenied for an absent object without ListBucket.
            # A persistent denial times out closed. Never grant listing to poll.
            code = getattr(error, "response", {}).get("Error", {}).get("Code")
            if code in ("NoSuchKey", "AccessDenied"):
                return result | dict(status="pending")
            raise
        require(proof["candidate"] == key and proof["scope"] == "host")
        require(
            datetime.fromisoformat(row["prepared"])
            <= datetime.fromisoformat(proof["observed"])
            <= now()
            < datetime.fromisoformat(proof["expires"])
        )
    return result | dict(status="ready")


def check_serving_origin(
    client, service_name, identity, registered, check, *, manual=False
):
    """Match the serving version and registry before a conditional gate change."""
    check(23)
    response = client.get_container_services(serviceName=service_name)
    (service,) = response["containerServices"]
    active = service["currentDeployment"]
    containers = active["containers"]
    gateway = containers["gateway"]["environment"]
    require(
        service["containerServiceName"] == service_name
        and service["isDisabled"] is False
        and service["state"] == "RUNNING"
        and service["power"] == "small"
        and type(service["scale"]) is int
        and service["scale"] == 1
        and not service.get("nextDeployment")
        and active["state"] == "ACTIVE"
        and type(active["version"]) is int
        and active["version"] == identity["service_version"]
        and gateway["PUBLIC_HOST"] == identity["host"]
        and gateway["TEA_DEPLOYMENT"] == identity["deployment"]
        and set(containers) == set(registered) == {"api", "web", "gateway"}
    )
    if manual:
        api = containers["api"]["environment"]
        endpoint = active["publicEndpoint"]
        require(
            api["TEA_DATABASE"] == "neon"
            and source(api["TEA_NEON_HOST"]) == identity["database"]
            and api["PUBLIC_ORIGIN"] == "https://" + identity["host"]
            and api["DEBUG"] == "0"
            and endpoint["containerName"] == "gateway"
            and endpoint["containerPort"] == 8080
            and containers["gateway"]["ports"] == {"8080": "HTTP"}
            and not containers["web"].get("ports")
            and not containers["api"].get("ports")
        )
    check(23)
    images = client.get_container_images(serviceName=service_name)
    registry = images["containerImages"]
    for name, image in registered.items():
        require(containers[name]["image"] == image)
        digests = [i["digest"] for i in registry if i["image"] == image]
        require(digests == [identity["images"][name]])


def launch(
    intent, environment, github, store, site, coordination, *, milliseconds,
    binding_expires=None,
):
    """The controller's role sets the environment, never a request parameter."""
    clock = ReleaseClock(milliseconds)
    if binding_expires is not None:
        clock.limit(binding_expires)
    clock.check(30)
    github.set_deadline(clock.check)
    site.set_deadline(clock.check)
    event = dispatch(github, intent, environment, now())
    clock.limit((datetime.fromisoformat(event["issued"]) + DISPATCH_WINDOW).timestamp())
    clock.check(180 if event["action"] == "prepare" else 120)
    if event["action"] == "observe":
        return evidence_status(store, event)
    controls = Controls(intent, environment, github, store, site, event, clock)
    controls.lease.consume()
    with coordination.hold("release", event["run"]):
        return run(event, controls)


class Controls:
    def __init__(self, intent, environment, github, store, site, event, clock):
        self.intent, self.environment, self.github = intent, environment, github
        self.store, self.site, self.event = store, site, event
        self.clock = clock
        self.lease = Lease(store, event)
        self.revision = event["revision"]
        self.issue = datetime.fromisoformat(event["issued"])
        self.changed = False
        self.initial_close_pending = False
        self.opening = False
        self.receipts = {}

    @contextmanager
    def lock_once(self, run_id):
        if run_id != self.event["run"]:
            raise ValueError("Wrong decision")
        try:
            with self.lease.hold():
                try:
                    self.guard()
                    self.manifest = deepcopy(self.site.reviewed(self.revision))
                    if (
                        self.manifest["revision"] != self.revision
                        or self.manifest["service"] != self.store.target
                        or self.manifest["reviewed"] is not True
                        or self.manifest["preview"] is not False
                        or self.manifest["operation"] not in ("publish", "rollback")
                    ):
                        raise ValueError("Unreviewed release")
                    if type(self.manifest.get("expires")) is not int:
                        raise ValueError("Missing review expiry")
                    self.clock.limit(self.manifest["expires"])
                    self.clock.check(180 if self.event["action"] == "prepare" else 120)
                    self.cost = estimate(self.manifest["prices"])
                    if (
                        not self.cost["within_plan"]
                        or self.manifest["charges_approved"] is not True
                    ):
                        raise ValueError("Cost review required")
                    if self.event.get("release"):
                        require(self.manifest["operation"] == "publish")
                    self.site.bind_decision(self.event)
                    self.check_capacity()
                    self.validate_config()
                    yield
                except BaseException:
                    if not self.changed:
                        self.lease.outcome = self.lease.previous
                    raise
        except BaseException:
            # A failed first close cannot grant access. Keep the lock and
            # never retry against a gate that may belong to another release.
            if self.opening or (
                self.changed
                and not self.initial_close_pending
                and self.lease.outcome is None
            ):
                self.clock.closing = True
                self.site.emergency_close(self.manifest["deployment"])
            raise

    def guard(self):
        self.clock.check(23)
        self.lease.verify()
        if (
            hasattr(self, "manifest")
            and self.site.reviewed(self.revision) != self.manifest
        ):
            raise ValueError("Reviewed inputs changed")
        if dispatch(self.github, self.intent, self.environment, now()) != self.event:
            raise ValueError("Release authority changed")
        self.clock.check(23)

    def check_capacity(self):
        self.alerts = pressure(self.site.allowances())
        if self.alerts:
            require(self.site.alert(self.alerts))
        if "exhaustion" in self.alerts.values():
            raise ValueError("Projected quota exhaustion")

    def trusted_push(self, revision):
        self.guard()
        self.proof = selected(self.github, revision, now(), self.intent["ci"])
        return self.proof

    def register_verified_images(self, archive):
        with TemporaryDirectory() as folder:
            ids, images = stage_archives(
                self.github, self.revision, archive, Path(folder), self.manifest, now()
            )
            self.guard()
            self.clock.check(180)
            with closing(self.site.worker) as worker:
                self.names, self.digests = register(
                    worker,
                    self.site.lightsail,
                    self.store.target,
                    ids,
                    images,
                    check=self.clock.check,
                )
        self.guard()
        self.revalidate_build()
        return self.names

    def checked_gate(self):
        """Bind the first close to the recorded release and live origin."""
        self.desired()  # Render privately now, then re-read at deployment.
        previous = self.lease.previous
        key = previous["candidate"]
        state, etag = self.site.gate()
        require(isinstance(etag, str) and bool(etag.strip()) and etag != "*")
        require(state["host"] == self.manifest["host"])
        if previous["mode"] == "closed":
            require(key == "" and state["mode"] == "closed")
        else:
            manual = previous["mode"] == "manual"
            self.clock.check(23)
            if manual:
                row, _, version = self.store.read("manual-baseline")
                require(
                    self.event.get("release") is True
                    and self.event["action"] == "prepare"
                    and self.manifest["operation"] == "publish"
                    and key == ""
                    and previous["baseline_version"] == version
                    and previous["baseline"] == digest(row)
                    and row["bucket"] == self.store.bucket
                    and row["edge"] == self.site.arn
                    and row["edge_etag"] == etag
                    and row["identity"]["database"] == self.manifest["database"]
                )
            else:
                require(re.fullmatch("[a-f0-9]{64}", key) is not None)
                row, _, _ = self.store.read("candidates/" + key)
                require(digest(row["identity"]) == key)
            identity = row["identity"]
            require(
                state["mode"] == ("test" if previous["mode"] == "private" else "open")
                and state["deployment"] != self.manifest["deployment"]
                and identity["project"] == self.store.target
                and identity["host"] == state["host"]
                and identity["deployment"] == state["deployment"]
            )
            check_serving_origin(
                self.site.lightsail,
                self.store.target,
                identity,
                row["registered"],
                self.clock.check,
                manual=manual,
            )
            require(self.site.recovery_monitor_ready(self.manifest["database"]))
        self.guard()
        self.revalidate_build()
        self.clock.check(180)
        return state, etag

    def close_and_drain(self, *, failure=False):
        options = {}
        if failure:
            # From here the exception always propagates. No forward work resumes.
            self.clock.closing = True
        else:
            options["expected_gate"] = self.checked_gate()
        self.clock.check(60)
        self.lease.verify()
        self.initial_close_pending = not failure
        self.changed = True
        self.lease.outcome = None
        require(self.site.close_and_drain(self.store.target, **options))
        require(self.site.fenced())
        self.initial_close_pending = False
        self.lease.outcome = dict(mode="closed", candidate="")
        self.opening = False

    def backup_before_change(self):
        self.guard()
        self.started = now()
        return self.site.backup(self.event["run"])

    def verified_backup(self, receipt):
        if receipt.get("empty") is True:
            return (
                set(receipt) == {"empty"}
                and self.manifest["operation"] == "publish"
                and self.lease.previous["mode"] == "closed"
                and not self.lease.previous["candidate"]
                and self.site.verify_empty(self.manifest["database"]) is True
            )
        return (
            receipt["database"] == self.manifest["database"]
            and receipt["decision"] == self.event["run"]
            and self.started <= datetime.fromisoformat(receipt["created"]) <= now()
            and self.site.verify_backup(receipt) is True
        )

    def setup_and_migrate(self, image):
        if image != self.names["api"]:
            raise ValueError("Unknown backend image")
        for job in ("provision", "migrate"):
            self.guard()
            require(self.site.fenced())
            self.clock.check(180)
            require(self.site.setup(job, image, self.digests["api"], self.event["run"]))

    def stage_private(self, images):
        self.guard()
        require(self.site.fenced())
        desired = self.desired()
        self.clock.check(180)
        require(self.site.start_private(desired))
        return self.inspect()

    def validate_config(self):
        config = self.site.config()
        if (
            config["service"] != self.store.target
            or config["host"] != self.manifest["host"]
            or config["deployment"] != self.manifest["deployment"]
            or source(config["database"]) != self.manifest["database"]
            or digest(config) != self.manifest["configuration"]
        ):
            raise ValueError("Configuration drift")
        return config

    def desired(self):
        return deployment(self.validate_config(), self.names, self.site.secrets())

    def inspect(self):
        """Reconstruct identity from live registry, service, config and edge evidence."""
        manifest = self.manifest
        desired = self.desired()
        version = inspect_service(
            self.site.lightsail, desired, self.digests, check=self.clock.check
        )
        if type(version) is not int or version < 1:
            raise ValueError("Unversioned service")
        identity = dict(
            revision=self.revision,
            images=self.digests,
            configuration=manifest["configuration"],
            deployment=manifest["deployment"],
            service_version=version,
            policy=manifest["policy"],
            credential_version=manifest["credential_version"],
            csp_mode=desired["containers"]["gateway"]["environment"]["CSP_MODE"],
            csp_policy_version=manifest["csp_policy_version"],
            project=self.store.target,
            host=manifest["host"],
            documents=manifest["documents"],
            rollback=manifest["rollback"],
            source=manifest["source"],
            input_digest=manifest["input"],
            build=self.proof,
        )
        if self.event["action"] == "prepare":
            self.lease.verify()
            full = identity | {
                "images": self.digests
                | dict.fromkeys(("provision", "migrate"), self.digests["api"])
            }
            # Publish only correlation data. This never satisfies an inspection.
            self.clock.check(23)
            self.store.write(
                "inspection-requests/" + self.event["run"],
                dict(
                    revision=self.revision,
                    deployment=manifest["deployment"],
                    manifest=digest(manifest),
                    version=version,
                    serving=digest(identity),
                    candidate=digest(full),
                    issued=now().isoformat(),
                ),
            )
        for observation in (
            "certificate",
            "canonical_origin",
            "policy",
            "schema",
            "credentials",
            "response_headers",
            "private_gate",
            "staff",
        ):
            require(self.site.observe(observation, manifest, version))
        if self.event["action"] == "prepare":
            self.lease.verify()
            require(
                inspect_service(
                    self.site.lightsail, desired, self.digests, check=self.clock.check
                )
                == version
            )
        return identity

    def setup_receipt(self, job, identity):
        return self.site.setup_receipt(job, identity)

    def ready(self, identity):
        return self.site.private_readiness(identity) is True

    def recover(self, identity):
        self.guard()
        if self.event["action"] != "prepare" and self.backup_time is None:
            return (
                self.site.verify_recovery(
                    identity,
                    dict(
                        prepared=self.prepared.isoformat(),
                        decision=self.issue.isoformat(),
                    ),
                )
                is True
            )
        return self.site.verify_recovery(identity) is True

    def result(self, kind, identity):
        return dict(
            verified=True,
            state=kind,
            candidate=digest(identity),
            revision=self.revision,
            action=self.event["action"],
            run=self.event["run"],
            checks=(
                "admission-verified"
                if kind != "private"
                else "private-recovery-pending"
                if self.backup_time is None
                else "private-ready"
            ),
            migrations="verified",
            rollback=identity["rollback"],
            risk="quota-warning" if self.alerts else "single-node",
            backup_age_seconds=(
                int((now() - self.backup_time).total_seconds())
                if self.backup_time is not None
                else None
            ),
            **self.cost,
        )

    def store_private(self, identity, backup):
        self.guard()
        launch_identity(
            identity,
            host=identity["host"],
            documents=identity["documents"],
            rollback=identity["rollback"],
            source=identity["source"],
            input_digest=identity["input_digest"],
        )
        key = digest(identity)
        self.backup_time = (
            None
            if backup.get("empty") is True
            else datetime.fromisoformat(backup["created"])
        )
        entry = dict(
            identity=identity,
            registered=self.names,
            operation=self.manifest["operation"],
            receipt=digest(backup),
            backup_at=self.backup_time.isoformat()
            if self.backup_time is not None
            else None,
            prepared=now().isoformat(),
            prepared_by=self.event["run"],
            manifest=digest(self.manifest),
        )
        self.revalidate_build()
        # Include the state and coordination writes after this receipt.
        self.clock.check(3 * 23)
        self.store.write("candidates/" + key, entry)
        self.lease.outcome = dict(mode="private", candidate=key)
        return self.result("private", identity)

    def inspect_private(self, key):
        self.clock.check(23)
        row, _, _ = self.store.read("candidates/" + key)
        identity = row["identity"]
        if (
            digest(identity) != key
            or (
                self.event.get("release")
                and row["prepared_by"] != self.event["run"]
            )
            or row["operation"] != self.event["action"]
            or self.issue <= datetime.fromisoformat(row["prepared"])
            or row["manifest"] != digest(self.manifest)
        ):
            raise ValueError("Candidate or operation drift")
        self.proof = identity["build"]
        self.names = row["registered"]
        self.digests = {key: identity["images"][key] for key in self.names}
        self.prepared = datetime.fromisoformat(row["prepared"])
        self.backup_time = (
            datetime.fromisoformat(row["backup_at"]) if row["backup_at"] else None
        )
        if self.backup_time is None:
            require(
                row["receipt"] == digest({"empty": True})
                and row["operation"] == "publish"
            )
        self.revalidate_build()
        return self.inspect()

    def revalidate_build(self):
        if selected(self.github, self.revision, now()) != self.proof:
            raise ValueError("CI proof superseded")

    def compatible(self, identity, action):
        return self.site.compatible(identity, action) is True

    def receipt(self, key, kind):
        """Each independent writer has its own protected prefix."""
        path = kind + "/" + key
        self.clock.check(23)
        row, _, version = self.store.read(path)
        if (
            row["candidate"] != key
            or row["scope"] != "host"
            or not self.prepared <= datetime.fromisoformat(row["observed"]) < self.issue
            or not now() < datetime.fromisoformat(row["expires"])
        ):
            raise ValueError("Stale, local or mismatched evidence")
        previous = self.receipts.setdefault(kind, version)
        if previous != version:
            raise ValueError("Changed evidence")
        return row["data"]

    def performance(self, key):
        return self.receipt(key, "bursts")

    def observations(self, key):
        return {k: tuple(v) for k, v in self.receipt(key, "observations").items()}

    def checklist(self, key, prefix):
        record = self.receipt(key, prefix)
        if "approval" in record:
            raise ValueError("Only dispatch may approve")
        for row in record["checks"].values():
            if (
                not self.prepared
                <= datetime.fromisoformat(row["timestamp"])
                < self.issue
            ):
                raise ValueError("Check outside staging window")
        approval = template(record["candidate"])["approval"]
        approval.update(
            owner=self.event["actor"],
            timestamp=self.event["issued"],
            expires=(self.issue + timedelta(minutes=25)).isoformat(),
            evidence="ref-" + self.event["run"],
            result="approved",
        )
        return record | {"approval": approval}

    def submitted_record(self, key):
        return self.checklist(key, "submitted")

    def protected_record(self, key, event):
        return self.checklist(key, "verified")

    def approved_after_checks(self, identity, event):
        self.identity = identity
        return self.site.authority_current(event, identity) is True

    def admit_conditionally(self, key):
        self.guard()
        self.check_capacity()
        self.revalidate_build()
        live = inspected_identity(self, self.inspect(), self.revision)
        if (
            live != self.identity
            or not self.ready(live)
            or not self.recover(live)
            or not self.compatible(live, self.event["action"])
        ):
            raise ValueError("Live deployment changed")
        verify(key, self.performance(key), self.observations(key))
        if (
            decision(
                live,
                self.submitted_record(key),
                verified=self.protected_record(key, self.event),
            )
            != "Approved"
        ):
            raise ValueError("Checks changed")
        require(self.site.authority_current(self.event, live))
        state, etag = self.site.gate()
        if state["host"] != live["host"] or not etag:
            raise ValueError("Wrong origin")
        self.guard()
        self.revalidate_build()
        self.clock.check(120)
        self.changed = self.opening = True
        self.trial_etag = edge_transition(
            self.site.edge,
            self.site.arn,
            etag,
            state,
            live["deployment"],
            "opening",
            admission=True,
            epoch=int(now().timestamp()),
        )

    def smoke(self, key):
        self.guard()
        return self.site.smoke(key) is True

    def record_public(self, identity, event):
        self.guard()
        key = digest(identity)
        trial, etag = self.site.gate()
        if etag != self.trial_etag or trial["host"] != identity["host"]:
            raise ValueError("Smoke test target changed")
        self.clock.check(23)
        self.store.write(
            "smoke/" + event["run"],
            dict(candidate=key, verified=now().isoformat(), versions=self.receipts),
        )
        self.guard()
        self.revalidate_build()
        # One conditional write, three readbacks, receipt and both lock writes.
        self.clock.check(7 * 23)
        published = edge_transition(
            self.site.edge,
            self.site.arn,
            etag,
            trial,
            identity["deployment"],
            "open",
            admission=True,
            epoch=int(now().timestamp()),
        )
        state, actual = self.site.gate()
        if (
            published != actual
            or state["mode"] != "open"
            or state["host"] != identity["host"]
            or state["deployment"] != identity["deployment"]
        ):
            raise ValueError("Admission readback failed")
        self.clock.check(3 * 23)
        self.store.write(
            "approved/" + event["run"],
            dict(
                candidate=key,
                action=event["action"],
                actor=event["actor"],
                authorization="release" if event.get("release") else "manual",
                url="https://github.com/Antarus66/TeaTaster/actions/runs/"
                + event["run"],
                run=event["run"],
                approved=event["issued"],
                verified=now().isoformat(),
                versions=self.receipts,
            ),
        )
        self.lease.outcome = dict(mode="public", candidate=key)
        return self.result("public", identity)
