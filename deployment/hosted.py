"""One owner run. Every hosted stage re-reads GitHub and the same AWS ledger."""

from datetime import datetime, timedelta, timezone
from functools import cache
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import builds
from authority import OWNER
from costs import estimate, pressure
from dispatch import check_repository, verified_tip
from github_reader import GitHub, WORKFLOWS
from hosted_gate import Gate
from hosted_images import register, contract
from hosted_service import inspect_service, replace, compatible
from journal import unique
import monitor
from performance import verify
from provider.edge_jobs import HOST
from provider.relay import check_drain
from provider.recovery_jobs import check_alarm
from provider.tea_host import parameter
from provider.tea_host.authority_checks import Authority
from release import ROOT, decision, digest, template
from release_store import Coordination, Store

STAGES = ("register", "close", "replace", "publish")
SERVICE = "teawheel"
REGION = "eu-central-1"


def now():
    return datetime.now(timezone.utc)


def require(ok):
    if not ok:
        raise ValueError("Release evidence does not match")


def authorize(github, run, revision, stage):
    """The stage input is a hint. Only an active, ordered owner run can mutate."""
    role = "tea-prepare" if stage in ("register", "replace") else "tea-admission"
    record = github.run(int(run))
    check_repository(record)
    require(record["id"] == int(run) and record["status"] == "in_progress")
    require(record["event"] == "workflow_dispatch" and record["head_sha"] == revision)
    require(record["path"] == ".github/workflows/deploy.yml")
    require(record["display_title"] == "tea release " + revision)
    for name in ("actor", "triggering_actor"):
        require(record[name]["type"] == "User" and str(record[name]["id"]) == OWNER)
    switch = github.get("actions/variables/TEA_RELEASE_ENABLED")
    created = datetime.fromisoformat(record["created_at"])
    require(
        switch["value"] == "true"
        and datetime.fromisoformat(switch["updated_at"]) <= created
    )
    require(verified_tip(github, role) == revision)
    jobs = github.jobs(int(run))
    for name in STAGES[: STAGES.index(stage) + 1]:
        (job,) = [row for row in jobs if row["name"] == name + "-release / run"]
        require(
            job["run_id"] == int(run)
            and job["head_sha"] == revision
            and job["run_attempt"] == 1
        )
        if name == stage:
            require(job["status"] == "in_progress" and job["conclusion"] is None)
            require(
                timedelta()
                <= now() - datetime.fromisoformat(job["started_at"])
                < timedelta(minutes=20)
            )
        else:
            require(job["status"] == "completed" and job["conclusion"] == "success")


def predecessor(store, state, live, profile):
    if state["mode"] == "manual":
        marker, _, version = store.read("manual-baseline")
        require(state["candidate"] == "" and state["baseline_version"] == version)
        require(
            state["baseline"] == digest(marker) and marker["edge"] == profile["edge"]
        )
        require(
            marker["account"] == profile["account"] and marker["bucket"] == store.bucket
        )
        identity = marker["identity"]
        require(identity["project"] == SERVICE and identity["host"] == HOST)
        require(
            live["version"] == identity["service_version"]
            and live["registered"] == marker["registered"]
        )
        require(
            all(live[k] == identity[k] for k in ("deployment", "database", "images"))
        )
        return identity["revision"]
    require(state["mode"] == "public" and state["live"] == live)
    require(state["candidate"] == live["deployment"])
    return state["revision"]


def recovery(client, profile, database):
    # The independent recovery role owns all backup and drill evidence.
    stamp = now()
    observed = check_alarm(client("cloudwatch"), profile, profile["account"], stamp)
    # Only the existing monitor can inspect archives. Its successful sample
    # must postdate both protected receipts, including their S3 write times.
    copy = monitor.receipts(
        client("s3"), profile["backups"], database, stamp, before=observed
    )
    require(copy and datetime.fromisoformat(copy["created"]) < observed)
    return copy["run"]


def receive(store, path, deadline):
    """Retry only a genuinely absent result. Never retry a rejected receipt."""
    # A missing GetObject can return AccessDenied with prefix-limited IAM.
    # List only the expected key. Denied reads and malformed data still stop.
    key = store.path(path)
    while True:
        page = store.client.list_objects_v2(
            Bucket=store.bucket, Prefix=key, MaxKeys=1, **store.owner
        )
        if any(row["Key"] == key for row in page.get("Contents", [])):
            return store.read(path)[0]
        if time.monotonic() + 2 >= deadline:
            raise TimeoutError("Missing independent release evidence")
        time.sleep(2)


def evidence(store, identity, run, prepared):
    """Keep the original independent launch checks and all four performance groups."""
    key = digest(identity)
    deadline = time.monotonic() + 45
    receipts = {}

    def read(prefix):
        row = receive(store, prefix + "/" + key, deadline)
        receipts[prefix] = row
        stamp = now()
        require(row["candidate"] == key and row["scope"] == "host")
        require(
            prepared
            <= datetime.fromisoformat(row["observed"])
            < stamp
            < datetime.fromisoformat(row["expires"])
        )
        return row["data"]

    verify(key, read("bursts"), {k: tuple(v) for k, v in read("observations").items()})
    submitted, verified = read("submitted"), read("verified")
    stamp = now()
    for record in (submitted, verified):
        require(
            set(record) == {"candidate", "checks"} and record["candidate"] == identity
        )
        require(
            all(
                prepared <= datetime.fromisoformat(r["timestamp"]) < stamp
                for r in record["checks"].values()
            )
        )
        approval = template(identity)["approval"]
        approval.update(
            owner=OWNER,
            timestamp=stamp.isoformat(),
            expires=(stamp + timedelta(minutes=2)).isoformat(),
            evidence="ref-" + run,
            result="approved",
        )
        record["approval"] = approval
    require(
        decision(identity, submitted, verified=verified, now=stamp, image_update=True)
        == "Approved"
    )
    expires = min(
        datetime.fromisoformat(r["expires"])
        for r in [
            *receipts.values(),
            *submitted["checks"].values(),
            submitted["approval"],
        ]
    )
    require(stamp < expires)
    return dict(proof=digest(receipts), expires=expires.isoformat())


class Update:
    def __init__(self, client, github, profile, revision, run):
        self.client, self.github, self.profile = client, github, profile
        self.revision, self.run = revision, run
        self.prefix = "updates/" + run + "/"
        account, bucket = profile["account"], profile["bucket"]
        self.store = Store(client("s3"), bucket, SERVICE, owner=account)
        self.slots = Coordination(client("s3"), bucket, SERVICE, account)
        self.lightsail = client("lightsail")
        self.gate = Gate(client("cloudfront-keyvaluestore"), profile["edge"])

    def current(self):
        return inspect_service(self.lightsail, SERVICE)

    def verify(self, plan):
        require(
            plan["profile"] == digest(self.profile)
            and plan["revision"] == self.revision
        )
        require(
            plan["run"] == self.run and now() < datetime.fromisoformat(plan["expires"])
        )
        require(plan["previous"]["configuration"] == self.profile["configuration"])
        require(
            recovery(self.client, self.profile, plan["previous"]["database"])
            == plan["backup"]
        )
        builds.selected(
            self.github, self.revision, now(), hint=plan["registration"]["ci"]
        )

    def register(self):
        print("Check the service and the previous release.", flush=True)
        previous = self.current()
        require(previous["configuration"] == self.profile["configuration"])
        state, state_tag, _ = self.store.read("state")
        old_sha = predecessor(self.store, state, previous, self.profile)
        print(
            "Check compatibility. Use the maintenance procedure for incompatible changes.",
            flush=True,
        )
        compatible(old_sha, self.revision)
        tag = self.gate.verify("open", previous["deployment"])
        print("Check the recovery alarm, backup and restore test.", flush=True)
        backup = recovery(self.client, self.profile, previous["database"])
        print("Check the CI build and register its images.", flush=True)
        registration = register(self.github, self.lightsail, self.revision, SERVICE)
        require(self.current() == previous)
        plan = dict(
            run=self.run,
            revision=self.revision,
            previous=previous,
            previous_sha=old_sha,
            state_tag=state_tag,
            gate=tag,
            registration=registration,
            profile=digest(self.profile),
            backup=backup,
            expires=(now() + timedelta(minutes=30)).isoformat(),
        )
        self.store.write(self.prefix + "plan", plan)

    def close(self, plan, key):
        previous = plan["previous"]
        require(self.current() == previous)
        state, etag, _ = self.store.read("state")
        require(
            etag == plan["state_tag"]
            and predecessor(self.store, state, previous, self.profile)
            == plan["previous_sha"]
        )
        compatible(plan["previous_sha"], self.revision)
        self.gate.verify("open", previous["deployment"], plan["gate"])
        # Refuse downtime if the independent production checks aren't listening.
        print("Wait for the independent checks before maintenance.", flush=True)
        ready = receive(self.store, "observers/" + key, time.monotonic() + 120)
        require(ready["deployment"] == key and ready["revision"] == self.revision)
        require(
            now() <= datetime.fromisoformat(ready["expires"]) and ready["ready"] is True
        )
        self.verify(plan)
        authorize(self.github, self.run, self.revision, "close")
        require(self.current() == previous)
        require(now() < datetime.fromisoformat(ready["expires"]))
        held = self.slots.free("release") | {"run": self.run}
        claim = self.slots.write("release", held, etag=self.slots.available("release"))
        try:
            self.slots.available("backup")
            self.slots.available("drill")
        except Exception:
            self.slots.write("release", self.slots.free("release"), etag=claim)
            raise
        lock = self.store.write(
            "state",
            dict(mode="locked", run=self.run, previous=state, candidate=key),
            etag=etag,
        )
        print(
            "Close public access. Keep the release lock until verification.", flush=True
        )
        started = now()
        closed = self.gate.close(previous["deployment"], plan["gate"])
        self.store.write(
            self.prefix + "closed",
            dict(
                key=key,
                claim=claim,
                lock=lock,
                gate=closed,
                started=started.isoformat(),
            ),
        )

    def apply(self, stage):
        require(stage in STAGES)
        authorize(self.github, self.run, self.revision, stage)
        require(now() < datetime.fromisoformat(self.profile["expires"]))
        require(
            self.profile["charges_approved"] is True
            and estimate(self.profile["prices"])["within_plan"]
        )
        alerts = pressure(self.profile["allowances"])
        if alerts:
            print("::warning::Review projected production capacity", alerts)
            require("exhaustion" not in alerts.values())
        sites = self.profile["locations"]
        require(
            type(sites) is list and len(set(sites)) == len(sites) >= 2 and all(sites)
        )
        if stage == "register":
            return self.register()
        plan, _, _ = self.store.read(self.prefix + "plan")
        self.verify(plan)
        key = digest(plan)
        if stage == "close":
            return self.close(plan, key)
        closed, _, _ = self.store.read(self.prefix + "closed")
        require(key == closed["key"])
        previous = plan["previous"]

        def locked():
            state, lock, _ = self.store.read("state")
            slot, claim, _ = self.slots.read("release")
            require(claim == closed["claim"] and lock == closed["lock"])
            require(
                slot["run"] == state["run"] == self.run and state["mode"] == "locked"
            )
            require(
                state["candidate"] == key
                and now() < datetime.fromisoformat(plan["expires"])
            )
            self.slots.available("backup")
            self.slots.available("drill")

        def fenced():
            locked()
            self.gate.verify("closed", previous["deployment"], closed["gate"])

        fenced()
        registration = plan["registration"]
        if stage == "replace":
            # Start the drain clock on this runner, after Actions scheduling.
            print("Check that all writers and jobs have stopped.", flush=True)
            challenge = dict(key=key, gate=closed["gate"], issued=int(time.time()))
            self.store.write(self.prefix + "drain", challenge)
            recorded, _, version = self.store.read(self.prefix + "drain")
            require(recorded == challenge)
            row = receive(
                self.store, "observers/" + key + "/drained", time.monotonic() + 55
            )
            check_drain(challenge, version, row, sites, previous["database"])
            require(time.time() - challenge["issued"] < 60)
            print("Replace the images on the existing service.", flush=True)
            live = replace(self.lightsail, SERVICE, previous, registration, key, fenced)
            self.store.write(
                self.prefix + "private",
                dict(
                    live=live,
                    prepared=now().isoformat(),
                    identity=self.identity(live, previous),
                ),
            )
            return
        private, _, _ = self.store.read(self.prefix + "private")
        live = dict(
            previous,
            version=previous["version"] + 1,
            deployment=key,
            registered=registration["registered"],
            images=registration["images"],
        )
        require(live == private["live"])
        result = {}

        def check():
            locked()
            require(self.current() == live)
            authorize(self.github, self.run, self.revision, stage)
            self.verify(plan)
            if result:
                require(now() < datetime.fromisoformat(result["expires"]))

        def verify_private(_cookie):
            print("Check the independent results for this release.", flush=True)
            identity = self.identity(live, previous)
            require(private["identity"] == identity)
            result.update(
                evidence(
                    self.store,
                    identity,
                    self.run,
                    datetime.fromisoformat(private["prepared"]),
                )
            )

        check()
        print("Test private access, public access and origin denial.", flush=True)
        tag = self.gate.admit(
            previous["deployment"],
            key,
            closed["gate"],
            live["endpoint"],
            check,
            private_check=verify_private,
        )
        try:
            require(result.get("proof"))
            opened = now()
            record = dict(
                mode="public",
                candidate=key,
                run=self.run,
                revision=self.revision,
                live=live,
                gate=tag,
                owner=OWNER,
                approved=opened.isoformat(),
                **result,
            )
            self.store.write(self.prefix + "public", record)
            final = self.store.write("state", record, etag=closed["lock"])
            require(self.store.read("state")[:2] == (record, final))
        except BaseException:
            self.gate.close(key, tag)
            raise
        self.slots.write("release", self.slots.free("release"), etag=closed["claim"])
        print(
            "Maintenance window in seconds:",
            (opened - datetime.fromisoformat(closed["started"])).total_seconds(),
        )
        self.slots.available("release")
        print("Verified publish", self.revision, "Lightsail version", live["version"])

    def identity(self, live, previous):
        details = contract(self.revision)
        return dict(
            project=SERVICE,
            host=HOST,
            revision=self.revision,
            images=live["images"],
            configuration=live["configuration"],
            deployment=live["deployment"],
            rollback=digest(previous),
            source=details["source"],
            input_digest=details["input"],
            csp_mode="enforce",
            csp_policy_version=sha256(
                (ROOT / "deployment/gateway/browser.conf").read_bytes()
            ).hexdigest(),
            **{
                k: self.profile[k]
                for k in ("policy", "credential_version", "documents")
            },
        )


def main(env):
    import boto3
    from botocore.config import Config

    stage, revision, run = env["TEA_STAGE"], env["GITHUB_SHA"], env["GITHUB_RUN_ID"]
    account = env["TEA_AWS_ACCOUNT"]
    require(stage in STAGES and re.fullmatch("[0-9]{12}", account))
    require(
        re.fullmatch("[a-f0-9]{40}", revision) and re.fullmatch("[1-9][0-9]{0,19}", run)
    )
    profile = json.loads(env["TEA_HOSTED_PROFILE"], object_pairs_hook=unique)
    require(profile["account"] == account and env["AWS_REGION"] == REGION)
    require(
        re.fullmatch(
            f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+",
            profile["edge"],
        )
    )
    require(profile["bucket"] != profile["backups"])
    require(re.fullmatch("[a-f0-9]{64}", profile["credential_access_review"]))
    profile["code"] = env["TEA_CODE_PIN"]
    config = Config(
        connect_timeout=3,
        read_timeout=20,
        ignore_configured_endpoint_urls=True,
        retries={"total_max_attempts": 1},
    )

    @cache
    def client(name):
        return boto3.client(name, region_name=REGION, config=config)

    identity = client("sts").get_caller_identity()
    role = "tea-prepare" if stage in ("register", "replace") else "tea-admission"
    require(
        identity["Account"] == account
        and identity["Arn"].startswith(f"arn:aws:sts::{account}:assumed-role/{role}/")
    )
    prefix = f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/"
    token = parameter(
        client("ssm"),
        prefix + "release/github-reader",
        profile["reader_version"],
        prefix,
    )
    pins = {
        k: sha256((ROOT / ".github/workflows" / k).read_bytes()).hexdigest()
        for k in WORKFLOWS
    }
    reader = GitHub(token, pins, Authority(token, profile["sole_owner"]))
    Update(client, reader, profile, revision, run).apply(stage)


if __name__ == "__main__":
    try:
        main(os.environ)
    except Exception:
        # Never pass AWS request data, credentials or application output to CI.
        raise SystemExit(
            "Release stopped. Check the last step. Verify the service, traffic and release lock before another run."
        ) from None
