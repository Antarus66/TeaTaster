"""Verify the independently selected GitHub build before any maintenance."""

from datetime import datetime, timedelta
import hashlib
import json
import re
import shutil
import stat
from zipfile import ZipFile

from dispatch import check_repository, dispatch as dispatch
from cloud import verify_archive, IMAGES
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


def selected(github, revision, now, hint=None, *, through=None):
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
    if through is not None:
        # A binding installed after CI must cover the entire requested window.
        if through <= now or any(
            job["status"] != "completed" or job["run_attempt"] != 1
            for job in jobs
        ):
            raise ValueError("Unconfirmed push completion")
        completed = max(datetime.fromisoformat(job["completed_at"]) for job in jobs)
        if completed > now or any(
            datetime.fromisoformat(item["created_at"]) > completed
            or datetime.fromisoformat(item["expires_at"]) <= through
            or through - datetime.fromisoformat(item["created_at"]) >= timedelta(days=3)
            for item in (images, contract)
        ):
            raise ValueError("CI evidence outside review window")
        return proof, completed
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
        if sum(row.file_size for row in rows) > shutil.disk_usage(directory).free:
            raise ValueError("Insufficient temporary storage for release files")
        for row in rows:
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


def register(worker, client, service, ids, directory, *, check=None):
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
        if check:
            check(23)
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
