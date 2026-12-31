"""Validate a dispatch identically at the controller and independent admission job."""

from datetime import datetime, timedelta
import re

from authority import REPOSITORY, REPO, OWNER, MAIN
from github_reader import MainAdvanced

DISPATCH_WINDOW = timedelta(minutes=25)
HEX = r"[a-f0-9]{64}"


def authorize(event):
    operation = event["action"]
    release = event.get("release") is True
    caller = "prepare" if operation == "prepare" and not release else "deploy"
    allowed = {"prepare", "observe", "publish"} if release else {
        "prepare", "publish", "rollback"
    }
    if release and event["revision"] != event["main"]:
        raise ValueError("Release requires the dispatched main revision")
    if (
        event["repository"] != REPOSITORY
        or event["owner"] != OWNER
        or event["actor"] != OWNER
        or event["triggering"] != OWNER
        or event["caller"] != f".github/workflows/{caller}.yml"
        or event["ref"] != "refs/heads/main"
        or event["attempt"] != 1
        or event["event"] != "workflow_dispatch"
        or event["protected"] is not True
        or event["trusted"] is not True
        or operation not in allowed
        or not re.fullmatch("[a-f0-9]{40}", event["main"])
        or not re.fullmatch("[a-f0-9]{40}", event["revision"])
        or not re.fullmatch("[1-9][0-9]*", event["run"])
    ):
        raise ValueError("Untrusted release decision")
    if operation == "prepare":
        if event["maintenance"] is not True or (
            event["main"] != event["revision"]
            and event.get("selection") != [event["revision"], event["main"]]
        ):
            raise ValueError("Maintenance or revision mismatch")
    elif not re.fullmatch(HEX, event["candidate"]):
        raise ValueError("Missing candidate")


def check_repository(run):
    for key in ("repository", "head_repository"):
        repo = run[key]
        if (
            str(repo["id"]) != REPOSITORY
            or repo["full_name"] != REPO
            or str(repo["owner"]["id"]) != OWNER
        ):
            raise ValueError("Unexpected repository")
    if run["head_branch"] != "main" or run["run_attempt"] != 1:
        raise ValueError("Untrusted branch or attempt")


def verified_tip(github, environment):
    """Retry one concurrent merge. Never retry a protection failure."""
    previous = None
    for _ in range(2):
        branch = github.main()
        tip = branch["sha"]
        if branch["protected"] is not True or not re.fullmatch("[0-9a-f]{40}", tip):
            raise ValueError("Unprotected main")
        try:
            if github.trusted_workflows(tip, environment) is not True:
                raise ValueError("Untrusted workflow")
        except MainAdvanced:
            if previous is not None:
                raise
            previous = tip
            continue
        if previous is not None and github.pinned_ancestor(previous, tip) is not True:
            raise ValueError("Unverified main history")
        return tip
    raise ValueError("Unstable main")



def release_stage(github, run, action, revision):
    """Use the verified job start after the prerequisite stages as the cutoff."""
    stages = ("prepare", "observe", "publish")
    if (
        run["head_sha"] != revision
        or run["path"] != ".github/workflows/deploy.yml"
        or action not in stages
    ):
        raise ValueError("Invalid one-click release")
    switch = github.get("actions/variables/TEA_RELEASE_ENABLED")
    created = datetime.fromisoformat(run["created_at"])
    if (
        switch["name"] != "TEA_RELEASE_ENABLED"
        or switch["value"] != "true"
        or datetime.fromisoformat(switch["updated_at"]) > created
    ):
        raise ValueError("Release switch disabled or changed")

    jobs = github.jobs(run["id"])
    previous = created
    for stage in stages[:stages.index(action) + 1]:
        (job,) = [
            item for item in jobs
            if item["name"] == stage + "-release / dispatch"
        ]
        start = datetime.fromisoformat(job["started_at"])
        if (
            job["run_id"] != run["id"]
            or job["head_sha"] != revision
            or job.get("run_attempt", 1) != 1
            or start < previous
        ):
            raise ValueError("Wrong deployment job or order")
        if stage == action:
            if job["status"] != "in_progress" or job["conclusion"] is not None:
                raise ValueError("Inactive deployment job")
            return start
        if job["status"] != "completed" or job["conclusion"] != "success":
            raise ValueError("Missing successful predecessor")
        previous = datetime.fromisoformat(job["completed_at"])
        if previous < start:
            raise ValueError("Invalid stage timing")
    raise ValueError("Missing release job")

def dispatch(github, intent, environment, now):
    """Treat the invocation as a lookup hint. Re-read the run and protected policy."""
    action = intent["action"]
    preparing = action == "prepare"
    if (
        environment != ("tea-prepare" if preparing else "tea-admission")
        or str(intent["owner"]) != OWNER
        or not re.fullmatch("[1-9][0-9]*", intent["run"])
    ):
        raise ValueError("Wrong release authority")
    run = github.run(int(intent["run"]))
    check_repository(run)
    title = f"tea {action} {intent['revision']} " + (
        "maintenance" if preparing else intent["candidate"]
    )
    release = run["display_title"] == f"tea release {intent['revision']}"
    if release:
        title = run["display_title"]
        issued = release_stage(github, run, action, intent["revision"])
    else:
        issued = datetime.fromisoformat(run["created_at"])
    if (
        str(run["id"]) != intent["run"]
        or run["status"] != "in_progress"
        or run["display_title"] != title
        or not all(
            re.fullmatch("[0-9a-f]{40}", sha)
            for sha in (intent["revision"], run["head_sha"])
        )
        or not timedelta() <= now - issued < DISPATCH_WINDOW
        or any(run[key]["type"] != "User" for key in ("actor", "triggering_actor"))
        or (preparing and intent["candidate"])
    ):
        raise ValueError("Stale, cancelled or mismatched dispatch")
    # A new merge can advance the tip during this decision. Recheck
    # protection and workflow pins on every guard, but keep the original
    # dispatch and selected build stable in the decision record.
    tip = verified_tip(github, environment)
    dispatched = run["head_sha"]
    selected = intent["revision"]
    if (dispatched != tip and github.pinned_ancestor(dispatched, tip) is not True) or (
        selected != dispatched
        and github.pinned_ancestor(selected, dispatched) is not True
    ):
        raise ValueError("Unverified main history or workflow")
    event = dict(
        owner=OWNER,
        repository=REPOSITORY,
        actor=str(run["actor"]["id"]),
        triggering=str(run["triggering_actor"]["id"]),
        caller=run["path"],
        ref=MAIN,
        event=run["event"],
        attempt=run["run_attempt"],
        protected=True,
        trusted=True,
        main=dispatched,
        action=action,
        revision=intent["revision"],
        maintenance=preparing,
        candidate=intent["candidate"],
        run=intent["run"],
        issued=issued.isoformat(),
    )
    if release:
        event["release"] = True
    if selected != dispatched:
        event["selection"] = [selected, dispatched]
    authorize(event)
    return event
