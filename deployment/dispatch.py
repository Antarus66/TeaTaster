"""Validate a dispatch identically at the controller and independent admission job."""

from datetime import datetime, timedelta
import re

from authority import REPOSITORY, REPO, OWNER, MAIN
from github_reader import MainAdvanced

DISPATCH_WINDOW = timedelta(minutes=25)
HEX = r"[a-f0-9]{64}"


def authorize(event):
    operation = event["action"]
    automatic = event["event"] == "push"
    caller = "prepare" if operation == "prepare" and not automatic else "deploy"
    if automatic and (
        operation not in {"prepare", "observe", "publish"}
        or event["revision"] != event["main"]
        or type(event.get("pull")) is not int
        or event["pull"] <= 0
    ):
        raise ValueError("Invalid merge stage")
    if (
        event["repository"] != REPOSITORY
        or event["owner"] != OWNER
        or event["actor"] != OWNER
        or event["triggering"] != OWNER
        or event["caller"] != f".github/workflows/{caller}.yml"
        or event["ref"] != "refs/heads/main"
        or event["attempt"] != 1
        or event["event"] not in {"workflow_dispatch", "push"}
        or event["protected"] is not True
        or event["trusted"] is not True
        or (not automatic and operation not in {"prepare", "publish", "rollback"})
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


def merge_stage(github, run, action, revision):
    """Use the live protected job start as the decision time, never the CI wait."""
    if (
        run["head_sha"] != revision
        or run["path"] != ".github/workflows/deploy.yml"
        or action not in {"prepare", "observe", "publish"}
        or not re.fullmatch("[a-f0-9]{40}", revision)
    ):
        raise ValueError("Invalid merge source")
    for name in ("TEA_RELEASE_ENABLED", "TEA_AUTO_DEPLOY"):
        switch = github.get("actions/variables/" + name)
        if (
            switch["name"] != name
            or switch["value"] != "true"
            or (
                datetime.fromisoformat(switch["updated_at"])
                > datetime.fromisoformat(run["created_at"])
            )
        ):
            raise ValueError("Release switch disabled or changed")
    rows = github.get(f"commits/{revision}/pulls?per_page=100")
    if len(rows) >= 100:
        raise ValueError("Incomplete pull request inventory")
    (pull,) = [
        row["number"]
        for row in rows
        if row["merge_commit_sha"] == revision
        and row["base"]["ref"] == "main"
        and str(row["base"]["repo"]["id"]) == REPOSITORY
        and row["state"] == "closed"
        and row["merged_at"]
    ]
    if type(pull) is not int or pull <= 0:
        raise ValueError("Missing merge")
    detail = github.get(f"pulls/{pull}")
    if (
        detail["number"] != pull
        or detail["merged"] is not True
        or detail["merge_commit_sha"] != revision
        or detail["base"]["ref"] != "main"
        or str(detail["base"]["repo"]["id"]) != REPOSITORY
        or str(detail["merged_by"]["id"]) != OWNER
        or detail["merged_by"]["type"] != "User"
    ):
        raise ValueError("Untrusted PR merge")
    jobs = github.jobs(run["id"])
    stages = ("prepare", "observe", "publish")
    issued = None
    for stage in stages[: stages.index(action) + 1]:
        (job,) = [item for item in jobs if item["name"] == stage + "-merge / dispatch"]
        if (
            job["run_id"] != run["id"]
            or job["head_sha"] != revision
            or job.get("run_attempt", 1) != 1
        ):
            raise ValueError("Wrong deployment job")
        start = datetime.fromisoformat(job["started_at"])
        if start < datetime.fromisoformat(run["created_at"]) or (
            issued and start < issued
        ):
            raise ValueError("Out-of-order deployment")
        if stage == action:
            if job["status"] != "in_progress" or job["conclusion"] is not None:
                raise ValueError("Inactive deployment job")
            return pull, start
        if job["status"] != "completed" or job["conclusion"] != "success":
            raise ValueError("Missing successful predecessor")
        issued = datetime.fromisoformat(job["completed_at"])
        if issued < start:
            raise ValueError("Invalid stage timing")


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
    if run["event"] == "push":
        title = f"tea merge {intent['revision']}"
        pull, issued = merge_stage(github, run, action, intent["revision"])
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
    if run["event"] == "push":
        event["pull"] = pull
    if selected != dispatched:
        event["selection"] = [selected, dispatched]
    authorize(event)
    return event
