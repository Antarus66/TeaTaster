#!/usr/bin/env python3
"""Update main and retire one task checkout after its GitHub PR has merged."""

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen


# These paths are created by the project's checks and can be recreated.
GENERATED = {
    "node_modules/",
    "frontend/node_modules/",
    "frontend/.next/",
    "frontend/storybook-static/",
    "frontend/test-results/",
    "frontend/tsconfig.tsbuildinfo",
    "test-results/",
}


class CleanupError(Exception):
    pass


def git(cwd, *args, check=True):
    result = subprocess.run(
        ["git", "-C", str(cwd), *args], capture_output=True, text=True, check=False
    )
    if check and result.returncode:
        raise CleanupError(result.stderr.strip() or f"git {' '.join(args)} failed")
    return result


def github(path, query=None):
    url = f"https://api.github.com/{path}"
    if query:
        url += "?" + urlencode(query)
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "tea-post-merge"}
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    with urlopen(Request(url, headers=headers), timeout=30) as response:
        return json.load(response)


def repository_name(remote):
    match = re.fullmatch(
        r"(?:git@github\.com:|https://github\.com/|ssh://git@github\.com/)([^/]+)/([^/]+?)(?:\.git)?/?",
        remote,
    )
    if not match:
        raise CleanupError("Origin must be a GitHub repository URL")
    return "/".join(match.groups())


def repository(main):
    fetch = repository_name(git(main, "remote", "get-url", "origin").stdout.strip())
    push = repository_name(
        git(main, "remote", "get-url", "--push", "origin").stdout.strip()
    )
    if fetch.lower() != push.lower():
        raise CleanupError("Origin fetch and push URLs name different repositories")
    return fetch


def common_dir(worktree):
    value = git(worktree, "rev-parse", "--git-common-dir").stdout.strip()
    return (worktree / value).resolve()


def ignored_files(worktree):
    result = git(
        worktree,
        "ls-files",
        "--others",
        "--ignored",
        "--exclude-standard",
        "--directory",
        "-z",
    ).stdout
    return [
        path
        for path in result.split("\0")
        if path and path not in GENERATED and "__pycache__" not in Path(path).parts
    ]


def cleanup(main, task, number):
    main = Path(main).resolve(strict=True)
    task = Path(task).resolve(strict=True)
    if (
        main == task
        or common_dir(main) != common_dir(task)
        or Path(git(main, "rev-parse", "--show-toplevel").stdout.strip()).resolve()
        != main
        or Path(git(task, "rev-parse", "--show-toplevel").stdout.strip()).resolve()
        != task
    ):
        raise CleanupError(
            "Main and task must be separate worktrees of the same repository"
        )
    if git(main, "branch", "--show-current").stdout.strip() != "main":
        raise CleanupError(f"{main} is not the main checkout")
    repo = repository(main)
    pr = github(f"repos/{repo}/pulls/{number}")
    head = pr.get("head") or {}
    base = pr.get("base") or {}
    branch = head.get("ref", "")
    tip = head.get("sha", "")
    merge = pr.get("merge_commit_sha", "")
    if (
        pr.get("state") != "closed"
        or not pr.get("merged_at")
        or base.get("ref") != "main"
        or (base.get("repo") or {}).get("full_name") != repo
        or (head.get("repo") or {}).get("full_name") != repo
        or not isinstance(tip, str)
        or not re.fullmatch(r"[0-9a-f]{40}", tip)
        or not isinstance(merge, str)
        or not re.fullmatch(r"[0-9a-f]{40}", merge)
        or not branch
        or branch == "main"
    ):
        raise CleanupError("PR is not a merged same-repository branch targeting main")

    # The required main update precedes any cleanup, including failure checks.
    git(main, "pull", "--ff-only", "origin", "main")
    if git(main, "merge-base", "--is-ancestor", merge, "HEAD", check=False).returncode:
        raise CleanupError(f"Merge {merge} is not in local main")
    if git(task, "branch", "--show-current").stdout.strip() != branch:
        raise CleanupError(f"{task} is not on PR branch {branch}")
    if git(task, "rev-parse", "HEAD").stdout.strip() != tip:
        raise CleanupError(f"Local branch {branch} has advanced since the PR")
    changes = git(task, "status", "--porcelain=v1", "--untracked-files=all").stdout
    if changes:
        raise CleanupError(f"Task worktree has changes:\n{changes.rstrip()}")
    ignored = ignored_files(task)
    if ignored:
        raise CleanupError(
            "Task worktree has ignored files to preserve: " + ", ".join(ignored)
        )
    owner = repo.split("/")[0]
    open_prs = github(
        f"repos/{repo}/pulls",
        {"state": "open", "head": f"{owner}:{branch}", "per_page": 100},
    )
    if not isinstance(open_prs, list):
        raise CleanupError("GitHub returned an invalid open PR list")
    if open_prs:
        raise CleanupError(f"Branch {branch} is used by an open PR")

    ref = f"refs/heads/{branch}"
    remote = git(main, "ls-remote", "--heads", "origin", ref).stdout.strip()
    if remote:
        remote_tip, remote_ref = remote.split("\t", 1)
        if remote_ref != ref or remote_tip != tip:
            raise CleanupError(f"Remote branch {branch} has advanced since the PR")
        # The lease prevents a concurrent push from being deleted.
        git(main, "push", f"--force-with-lease={ref}:{tip}", "origin", f":{ref}")
    git(main, "worktree", "remove", str(task))
    # Delete only the exact local ref reviewed above, including after squash merges.
    git(main, "update-ref", "-d", ref, tip)
    print(
        f"Merged PR #{number}; local main contains {merge}; removed {task} and {branch}"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--main", required=True, help="Path to the local main checkout")
    parser.add_argument(
        "--worktree", required=True, help="Path to the merged task worktree"
    )
    parser.add_argument(
        "--pr", required=True, type=int, help="Merged GitHub pull request number"
    )
    args = parser.parse_args()
    if args.pr < 1:
        parser.error("--pr must be positive")
    try:
        cleanup(args.main, args.worktree, args.pr)
    except (CleanupError, OSError, ValueError, KeyError) as error:
        print(f"Post-merge cleanup stopped: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
