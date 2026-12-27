"""Verify the independently selected GitHub build before any maintenance."""

from datetime import datetime, timedelta
import hashlib
import json
import re
import shutil
import stat
from zipfile import ZipFile

from authority import REPOSITORY, REPO, OWNER, MAIN
from cloud import authorize, verify_archive, IMAGES
from journal import unique

JOBS = {
    "Backend",
    "Browser",
    "Containers and recovery",
    "Frontend architecture",
    "Live API contract",
    "Tea Taster CI",
    "Workflow integrity",
}
CI = ".github/workflows/frontend-architecture.yml"
DIGEST = r"sha256:[0-9a-f]{64}"
IMAGE_FILES = {"SHA256SUMS", "revision"} | {
    n + suffix for n in IMAGES for suffix in (".tar", ".id")
}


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
    branch = github.main()
    title = f"tea {action} {intent['revision']} " + (
        "maintenance" if preparing else intent["candidate"]
    )
    issued = datetime.fromisoformat(run["created_at"])
    if (
        str(run["id"]) != intent["run"]
        or run["status"] != "in_progress"
        or run["display_title"] != title
        or run["head_sha"] != branch["sha"]
        or not timedelta() <= now - issued < timedelta(minutes=25)
        or any(run[key]["type"] != "User" for key in ("actor", "triggering_actor"))
        or (preparing and intent["candidate"])
    ):
        raise ValueError("Stale, cancelled or mismatched dispatch")
    event = dict(
        owner=OWNER,
        repository=REPOSITORY,
        actor=str(run["actor"]["id"]),
        triggering=str(run["triggering_actor"]["id"]),
        caller=run["path"],
        ref=MAIN,
        event=run["event"],
        attempt=run["run_attempt"],
        protected=branch["protected"],
        trusted=github.trusted_workflows(run["head_sha"], environment),
        main=branch["sha"],
        action=action,
        revision=intent["revision"],
        maintenance=preparing,
        candidate=intent["candidate"],
        run=intent["run"],
        issued=issued.isoformat(),
    )
    authorize(event)
    return event


def selected(github, revision, now, hint=None):
    """No fallback to an older passing run when a newer attempt failed."""
    run = github.latest_push(CI, revision)
    check_repository(run)
    run_id = run["id"]
    if (
        run["head_sha"] != revision
        or run["event"] != "push"
        or run["path"] != CI
        or run["conclusion"] != "success"
        or run["status"] != "completed"
        or type(run_id) is not int
        or run_id <= 0
    ):
        raise ValueError("Invalid trusted push")
    jobs = github.jobs(run_id)
    if (
        len(jobs) != len(JOBS)
        or {job["name"] for job in jobs} != JOBS
        or any(
            job["conclusion"] != "success"
            or job["run_id"] != run_id
            or job["head_sha"] != revision
            for job in jobs
        )
    ):
        raise ValueError("Missing or incomplete required job")
    files = github.artifacts(run_id)

    def one(name):
        found = [item for item in files if item["name"] == f"{name}-{revision}-1"]
        if len(found) != 1:
            raise ValueError("Missing or ambiguous CI result")
        item = found[0]
        if (
            item["expired"] is not False
            or type(item["id"]) is not int
            or item["id"] <= 0
            or datetime.fromisoformat(item["expires_at"]) <= now
            or not timedelta()
            <= now - datetime.fromisoformat(item["created_at"])
            < timedelta(days=3)
            or not re.fullmatch(DIGEST, item["digest"])
        ):
            raise ValueError("Stale or unverified artifact")
        return item

    images, contract = one("tea"), one("contract")
    proof = dict(
        run=str(run_id),
        artifact=images["id"],
        digest=images["digest"],
        contract=contract["id"],
        contractDigest=contract["digest"],
    )
    if images["id"] == contract["id"] or (hint is not None and proof != hint):
        raise ValueError("CI result changed")
    return proof


def unpack(path, expected, digest, directory):
    """Extract only the flat allowlist to a fresh controller-owned directory."""
    with path.open("rb") as stream:
        actual = "sha256:" + hashlib.file_digest(stream, "sha256").hexdigest()
    if digest != actual:
        raise ValueError("Artifact digest mismatch")
    with ZipFile(path) as archive:
        rows = archive.infolist()
        if len(rows) != len(expected) or {row.filename for row in rows} != expected:
            raise ValueError("Unexpected archive files")
        for row in rows:
            mode = stat.S_IFMT(row.external_attr >> 16)
            limit = 2 * 1024**3 if row.filename.endswith(".tar") else 16 * 1024
            if (
                mode not in (0, stat.S_IFREG)
                or not 0 < row.file_size <= limit
                or row.flag_bits & 1
            ):
                raise ValueError("Unsafe release entry")
            with (
                archive.open(row) as source,
                (directory / row.filename).open("xb") as target,
            ):
                shutil.copyfileobj(source, target)
    return actual


def stage_archives(github, revision, proof, directory, expected, now):
    """Return local image IDs, independently verified contract and archive folder."""
    images = directory / "images"
    images.mkdir(mode=0o700)
    for name in ("artifact", "contract"):
        target = directory / (name + ".zip")
        github.download(proof[name], target)
    actual = unpack(directory / "artifact.zip", IMAGE_FILES, proof["digest"], images)
    ids = verify_archive(images, revision, actual, proof["digest"])
    unpack(
        directory / "contract.zip",
        {"contract.json"},
        proof["contractDigest"],
        directory,
    )
    receipt = json.loads(
        (directory / "contract.json").read_bytes(), object_pairs_hook=unique
    )
    timestamp = datetime.fromisoformat(receipt["checkedAt"])
    if (
        not timedelta() <= now - timestamp < timedelta(days=3)
        or receipt["strict"] is not True
        or receipt["revision"] != revision
        or receipt["attempt"] != "1"
        or receipt["run"] != proof["run"]
        or any(
            receipt[k] != expected[k] for k in ("source", "input", "cases", "retired")
        )
        or any(
            not re.fullmatch("[a-f0-9]{64}", receipt[k]) for k in ("source", "input")
        )
        or any(
            type(receipt[k]) is not int or receipt[k] < 1 for k in ("cases", "retired")
        )
    ):
        raise ValueError("Contract receipt mismatch")
    return ids, images


def register(worker, client, service, ids, directory):
    """Only a restricted image worker can load and push. Pin registry readbacks."""
    if not re.fullmatch("[a-z][a-z0-9-]{0,50}", service):
        raise ValueError("Invalid service")
    names, digests = {}, {}
    for name in sorted(IMAGES):
        if worker.load_verified(directory / (name + ".tar"), ids[name]) != (
            "linux",
            "amd64",
            ids[name],
        ):
            raise ValueError("Wrong image platform or ID")

    def registry():
        rows = client.get_container_images(serviceName=service)["containerImages"]
        values = {r["image"]: r["digest"] for r in rows}
        if len(values) != len(rows):
            raise ValueError("Duplicate registry record")
        return values

    for name in sorted(IMAGES):
        before = registry()
        worker.push(service, name, ids[name])
        after = registry()
        found = list(after.keys() - before.keys())
        if len(found) != 1 or not re.fullmatch(
            rf":{service}\.{name}\.[1-9][0-9]*", found[0]
        ):
            raise ValueError("Ambiguous image registration")
        key = found[0]
        if not re.fullmatch(DIGEST, after[key]):
            raise ValueError("Registry digest unavailable")
        names[name] = key
        digests[name] = after[key]
    return names, digests
