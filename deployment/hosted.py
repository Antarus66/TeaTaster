"""One owner run. Every hosted stage re-reads GitHub and the same AWS ledger."""

from datetime import datetime, timedelta, timezone
from functools import cache
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import builds
from authority import OWNER
from dispatch import check_repository, verified_tip
from github_reader import GitHub, WORKFLOWS
from hosted_gate import Gate
from hosted_images import register, retry_registration
from hosted_mail import binding
from hosted_service import inspect_service, replace, compatible, check_mail
from journal import unique
from provider.edge_jobs import HOST
from provider.tea_host import parameter
from provider.tea_host.authority_checks import Authority
from release import ROOT, digest
from release_store import Coordination, Store

STAGES = ("register", "close", "replace", "publish", "restore", "reopen")
SERVICE = "teawheel"
REGION = "eu-central-1"


def now():
    return datetime.now(timezone.utc)


def require(ok):
    if not ok:
        raise ValueError("Release evidence does not match")


def authorize(github, run, revision, stage):
    """The stage input is a hint. Only an active, ordered owner run can mutate."""
    role = (
        "tea-prepare"
        if stage in ("register", "replace", "restore")
        else "tea-admission"
    )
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
    restoring = stage in ("restore", "reopen")
    tip = verified_tip(github, role)
    require(tip == revision or (restoring and github.pinned_ancestor(revision, tip)))
    failed = False
    jobs = github.jobs(int(run))
    for name in STAGES[: STAGES.index(stage) + 1]:
        (job,) = [row for row in jobs if row["name"] == name + "-release / run"]
        require(
            job["run_id"] == int(run)
            and job["head_sha"] == revision
            and job["run_attempt"] == 1
        )
        if name == stage:
            require(not restoring or failed)
            require(job["status"] == "in_progress" and job["conclusion"] is None)
            require(
                timedelta()
                <= now() - datetime.fromisoformat(job["started_at"])
                < timedelta(minutes=20)
            )
        elif restoring and name in ("replace", "publish"):
            require(job["status"] == "completed")
            if failed:
                require(job["conclusion"] == "skipped")
            else:
                require(job["conclusion"] in ("success", "failure"))
                failed = job["conclusion"] == "failure"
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

    def verify(self, plan, *, restoring=False):
        require(
            plan["profile"] == digest(self.profile)
            and plan["revision"] == self.revision
        )
        require(
            plan["run"] == self.run and now() < datetime.fromisoformat(plan["expires"])
        )
        require(plan["previous"]["configuration"] == self.profile["configuration"])
        if restoring:
            return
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
        activation = self.profile.get("activate_mail")
        compatible(old_sha, self.revision, activation is not None)
        if activation is not None:
            check_mail(
                self.lightsail,
                SERVICE,
                previous,
                activation,
                binding(self.profile, self.client),
            )
        tag = self.gate.verify("open", previous["deployment"])
        print("Check the CI build and register its images.", flush=True)
        registration = None
        if state.get("rollback") is True:
            prior, _, _ = self.store.read("updates/" + state["run"] + "/plan")
            require(prior["run"] == state["run"])
            if prior["revision"] == self.revision:
                require(prior["profile"] == digest(self.profile))
                registration = retry_registration(
                    self.github, self.lightsail, self.revision, SERVICE, prior["registration"]
                )
        if registration is None:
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
            expires=(now() + timedelta(minutes=60)).isoformat(),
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
        compatible(plan["previous_sha"], self.revision, "activate_mail" in self.profile)
        self.gate.verify("open", previous["deployment"], plan["gate"])
        self.verify(plan)
        authorize(self.github, self.run, self.revision, "close")
        require(self.current() == previous)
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
        restoring = stage in ("restore", "reopen")
        if stage == "register":
            return self.register()
        plan, _, _ = self.store.read(self.prefix + "plan")
        self.verify(plan, restoring=restoring)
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

        registration = plan["registration"]
        candidate = dict(
            previous,
            version=previous["version"] + 1,
            deployment=key,
            registered=registration["registered"],
            images=registration["images"],
        )
        activation = self.profile.get("activate_mail")
        if activation is not None:
            candidate.update(
                configuration=activation["target"], password_mode="account-mail"
            )
        locked()
        source = previous["deployment"]
        etag = closed["gate"]
        if restoring:
            # Admission may have closed either version. Accept no other state.
            try:
                etag = self.gate.verify("closed", source, etag)
            except ValueError:
                source = key
                etag = self.gate.verify("closed", source)

        def fenced():
            locked()
            self.gate.verify("closed", source, etag)

        if stage == "replace":
            print("Replace the images on the existing service.", flush=True)
            mail = (
                (activation, binding(self.profile, self.client), candidate)
                if activation
                else None
            )
            live = replace(
                self.lightsail, SERVICE, previous, registration, key,
                fenced=fenced, locked=locked, mail=mail,
            )
            require(live == candidate)
            self.store.write(self.prefix + "private", dict(live=live))
            return

        if stage == "restore":
            current = self.current()
            if current == previous:
                fenced()
                print("The previous version remains active.")
                return
            require(current == candidate)
            restored = replace(
                self.lightsail,
                SERVICE,
                candidate,
                previous,
                previous["deployment"],
                fenced=fenced,
                locked=locked,
                mail=(activation, None, previous) if activation else None,
            )
            require(restored == dict(previous, version=candidate["version"] + 1))
            print("Restored the previous images. Public access remains closed.")
            return

        fenced()
        if restoring:
            live = self.current()
            require(
                live == previous
                or live == dict(previous, version=candidate["version"] + 1)
            )
            revision = plan["previous_sha"]
        else:
            live = self.store.read(self.prefix + "private")[0]["live"]
            require(live == candidate)
            revision = self.revision

        def check():
            locked()
            require(self.current() == live)
            authorize(self.github, self.run, self.revision, stage)
            self.verify(plan, restoring=restoring)

        print("Test private access, public access and origin denial.", flush=True)
        tag = self.gate.admit(
            source,
            live["deployment"],
            etag,
            live["endpoint"],
            check,
            restoring=restoring,
            password_mode=live.get("password_mode", "disabled"),
        )
        try:
            opened = now()
            record = dict(
                mode="public",
                candidate=live["deployment"],
                run=self.run,
                revision=revision,
                live=live,
                gate=tag,
                owner=OWNER,
                approved=opened.isoformat(),
                rollback=restoring,
            )
            self.store.write(self.prefix + "public", record)
            final = self.store.write("state", record, etag=closed["lock"])
            require(self.store.read("state")[:2] == (record, final))
        except BaseException:
            self.gate.close(live["deployment"], tag)
            raise
        self.slots.write("release", self.slots.free("release"), etag=closed["claim"])
        print(
            "Maintenance window in seconds:",
            (opened - datetime.fromisoformat(closed["started"])).total_seconds(),
        )
        self.slots.available("release")
        print(
            "Verified rollback" if restoring else "Verified publish",
            revision,
            "Lightsail version",
            live["version"],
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
    require(re.fullmatch("[a-f0-9]{64}", profile["configuration"]))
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
    role = (
        "tea-prepare"
        if stage in ("register", "replace", "restore")
        else "tea-admission"
    )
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
    except Exception as error:
        # Report source positions only, never provider messages or locals.
        trace = error.__traceback__
        while trace:
            path = Path(trace.tb_frame.f_code.co_filename)
            if path.is_relative_to(ROOT / "deployment"):
                print(f"Release check stopped in {path.name} line {trace.tb_lineno}", flush=True)
            trace = trace.tb_next
        # Never pass AWS request data, credentials or application output to CI.
        raise SystemExit(
            "Release stopped. Check the last step. Verify the service, traffic and release lock before another run."
        ) from None
