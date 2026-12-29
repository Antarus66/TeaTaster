"""Read-only, authenticated observations from the configured repository."""

import hashlib
import json
import re
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener

from authority import REPO, OWNER, CALLERS
from journal import unique


WORKFLOWS = {
    "protected-release.yml",
    "prepare.yml",
    "deploy.yml",
    "frontend-architecture.yml",
}


class MainAdvanced(ValueError):
    """Protection was intact but the tip changed between reads."""


def protected(observed, revision, environment):
    """Evaluate provider readbacks. No reviewer means we need another trust boundary."""
    if (
        environment not in CALLERS
        or observed["environment"] != environment
        or observed["revision"] != revision
        or observed["default_branch"] != "main"
        or observed["branches"] != ["main"]
        or observed["required_ci"] != "Tea Taster CI"
        or observed["complete"] is not True
        or observed["bypass"] is not False
        or OWNER not in observed["writers"]
    ):
        return False
    if observed["reviewers_available"] is True:
        return (
            observed["protected_workflows"] is True
            and observed["reviewer_rule_usable"] is True
        )
    return (
        observed["reviewers_available"] is False
        and observed["writers"] == [OWNER]
        and observed["protected_workflows"] is True
    )


class Downloads(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # A release archive uses a short-lived URL. Never forward the token.
        parsed = urlparse(newurl)
        if (
            parsed.scheme != "https"
            or not parsed.hostname
            or parsed.username
            or not parsed.hostname.endswith(
                (".blob.core.windows.net", ".githubusercontent.com")
            )
        ):
            raise ValueError("Unexpected artifact host")
        return Request(newurl)


class GitHub:
    def __init__(self, token, workflow_pins, protections):
        self.token, self.pins, self.protections = token, workflow_pins, protections
        self.http = build_opener(Downloads())
        self.check = None

    def set_deadline(self, check):
        self.check = check
        self.protections.set_deadline(check)

    def request(self, path, accept="application/vnd.github+json"):
        # GitHub returns 404 for a trailing slash on the repository endpoint.
        base = f"https://api.github.com/repos/{REPO}"
        req = Request(
            f"{base}/{path}" if path else base,
            headers={
                "Accept": accept,
                "User-Agent": "TeaTaster-release-controller",
            },
        )
        req.add_unredirected_header("Authorization", "Bearer " + self.token)
        if self.check:
            self.check(30)
        return self.http.open(req, timeout=30)

    def get(self, path):
        with self.request(path) as result:
            return json.load(result, object_pairs_hook=unique)

    def run(self, run_id):
        return self.get(f"actions/runs/{run_id}")

    def main(self):
        row = self.get("branches/main")
        return dict(sha=row["commit"]["sha"], protected=row["protected"])

    def trusted_workflows(self, revision, environment):
        return protected(
            self.protections(revision, environment), revision, environment
        ) and self.pinned_files(revision)

    def pinned_ancestor(self, revision, head):
        """Check the selected commit against a particular immutable head."""
        if not all(re.fullmatch("[0-9a-f]{40}", sha) for sha in (revision, head)):
            return False
        # Without pagination GitHub includes the final commit, even for
        # comparisons longer than 250 commits.
        result = self.get(f"compare/{revision}...{head}")
        return (
            result["status"] == "ahead"
            and result["base_commit"]["sha"] == revision
            and result["merge_base_commit"]["sha"] == revision
            and result["behind_by"] == 0
            and result["ahead_by"] > 0
            and bool(result["commits"])
            and result["commits"][-1]["sha"] == head
            and self.pinned_files(revision)
        )

    def pinned_files(self, revision):
        if set(self.pins) != WORKFLOWS or not re.fullmatch("[0-9a-f]{40}", revision):
            return False
        for path, digest in self.pins.items():
            with self.request(
                f"contents/.github/workflows/{path}?ref={revision}",
                "application/vnd.github.raw+json",
            ) as handle:
                if hashlib.sha256(handle.read()).hexdigest() != digest:
                    return False
        return True

    def latest_push(self, path, revision):
        workflow = path.split("/")[-1]
        rows = self.get(
            f"actions/workflows/{workflow}/runs?branch=main&event=push&head_sha={revision}"
        )["workflow_runs"]
        if not rows:
            raise ValueError("Missing latest CI run")
        return rows[0]

    def all(self, run_id, resource):
        results = self.get(f"actions/runs/{run_id}/{resource}?per_page=100")
        if len(results[resource]) != results["total_count"]:
            raise ValueError("Incomplete run inventory")
        return results[resource]

    def jobs(self, run_id):
        return self.all(run_id, "jobs")

    def artifacts(self, run_id):
        return self.all(run_id, "artifacts")

    def download(self, artifact_id, target):
        limit = 128 * 1024 if target.name == "contract.zip" else 3 * 1024**3
        with (
            self.request(f"actions/artifacts/{artifact_id}/zip") as source,
            target.open("xb") as file,
        ):
            while chunk := source.read(1024 * 1024):
                if self.check:
                    self.check(30)
                limit -= len(chunk)
                if limit < 0:
                    raise ValueError("Artifact size limit exceeded")
                file.write(chunk)
