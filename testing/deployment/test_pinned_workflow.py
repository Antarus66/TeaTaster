"""Exercise only the workflow's jq filters with synthetic GitHub responses."""

import json
import re
import subprocess
import unittest
from datetime import datetime, timedelta, timezone

from fixtures import ROOT


SELECTED = "a" * 40
DISPATCH = "b" * 40
TIP = "c" * 40
RUN = 52591713970


class PinnedWorkflow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = ROOT / ".github/workflows/protected-release.yml"
        checks = (
            source.read_text().split("  dispatch:\n", 1)[1].split("      - uses:", 1)[0]
        )
        cls.tip, cls.compare, cls.run_id, cls.jobs, cls.artifacts = re.findall(
            r"jq -er? [^'\n]*'([^']+)'", checks
        )

    def check(self, expression, reply, expected=None, **args):
        command = ["jq", "-e"]
        for key, value in args.items():
            command.extend(["--argjson", key, json.dumps(value)])
        result = subprocess.run(
            [*command, expression],
            input=json.dumps(reply),
            capture_output=True,
            text=True,
            timeout=5,
            env={},
        )
        if expected is None:
            self.assertNotEqual(result.returncode, 0)
        else:
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(result.stdout), expected)

    def test_selected_dispatch_and_later_merge(self):
        branch = dict(name="main", protected=True, commit=dict(sha=TIP))
        self.check(self.tip, branch, TIP)
        for change in (dict(name="other"), dict(protected=False), dict(commit={})):
            self.check(self.tip, branch | change)
        for base, head in ((SELECTED, DISPATCH), (DISPATCH, TIP)):
            args = dict(base=base, head=head)
            reply = dict(
                base_commit=dict(sha=base),
                merge_base_commit=dict(sha=base),
                status="ahead",
                ahead_by=2,
                behind_by=0,
                commits=[dict(sha="d" * 40), dict(sha=head)],
            )
            self.check(self.compare, reply, True, **args)
            for change in (
                dict(status="behind"),
                dict(status="diverged"),
                dict(behind_by=1),
                dict(base_commit=dict(sha=head)),
                dict(merge_base_commit=dict(sha="d" * 40)),
                dict(commits=[dict(sha=base)]),
            ):
                self.check(self.compare, reply | change, **args)

    def test_only_first_run_of_selected_push(self):
        repo = dict(
            id=451509933, full_name="Antarus66/TeaTaster", owner=dict(id=7629380)
        )
        run = dict(
            id=RUN,
            head_sha=SELECTED,
            repository=repo,
            head_repository=repo,
            event="push",
            path=".github/workflows/frontend-architecture.yml",
            head_branch="main",
            run_attempt=1,
            status="completed",
            conclusion="success",
        )
        self.check(self.run_id, dict(workflow_runs=[run]), RUN, sha=SELECTED)
        for change in (
            dict(head_sha=TIP),
            dict(head_repository=dict(id=42)),
            dict(event="pull_request"),
            dict(path=".github/workflows/other.yml"),
            dict(run_attempt=2),
            dict(conclusion="failure"),
            dict(id="1"),
        ):
            self.check(
                self.run_id, dict(workflow_runs=[run | change, run]), sha=SELECTED
            )

    def test_complete_job_list_tied_to_push(self):
        names = [
            "Backend",
            "Browser",
            "Containers and recovery",
            "Frontend architecture",
            "Live API contract",
            "Tea Taster CI",
            "Workflow integrity",
        ]
        jobs = [
            dict(
                name=n,
                status="completed",
                conclusion="success",
                run_id=RUN,
                head_sha=SELECTED,
            )
            for n in names
        ]
        reply = dict(total_count=len(jobs), jobs=jobs)
        args = dict(sha=SELECTED, run=RUN)
        self.check(self.jobs, reply, True, **args)
        self.check(self.jobs, reply | dict(total_count=8), **args)
        for change in (
            dict(head_sha=TIP),
            dict(run_id=RUN + 1),
            dict(conclusion="skipped"),
        ):
            self.check(
                self.jobs, reply | dict(jobs=[jobs[0] | change, *jobs[1:]]), **args
            )

    def test_matching_unexpired_artifacts(self):
        now = datetime.now(timezone.utc)

        def date(days):
            return (now + timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")

        image = dict(
            id=4,
            digest="sha256:" + "1" * 64,
            name=f"tea-{SELECTED}-1",
            expired=False,
            created_at=date(-1),
            expires_at=date(2),
            workflow_run=dict(id=RUN, head_sha=SELECTED),
        )
        contract = image | dict(
            id=5, name=f"contract-{SELECTED}-1", digest="sha256:" + "2" * 64
        )
        proof = dict(
            run=str(RUN),
            artifact=4,
            digest=image["digest"],
            contract=5,
            contractDigest=contract["digest"],
        )
        args = dict(sha=SELECTED, run=RUN)
        reply = dict(total_count=2, artifacts=[image, contract])
        self.check(self.artifacts, reply, proof, **args)
        self.check(self.artifacts, reply | dict(total_count=3), **args)
        self.check(
            self.artifacts,
            dict(total_count=3, artifacts=[image, contract, image]),
            **args,
        )
        for change in (
            dict(name=f"contract-{TIP}-1"),
            dict(name=f"contract-{SELECTED}-2"),
            dict(workflow_run=dict(id=RUN + 1, head_sha=SELECTED)),
            dict(id=4),
            dict(expired=True),
            dict(created_at=date(-4)),
            dict(expires_at=date(-1)),
            dict(digest="missing"),
        ):
            self.check(
                self.artifacts,
                reply | dict(artifacts=[image, contract | change]),
                **args,
            )


class MergeTrigger(unittest.TestCase):
    def setUp(self):
        source = (ROOT / ".github/workflows/deploy.yml").read_text()
        self.command = source.split("        run: |\n", 1)[1].split(
            "  prepare-merge:", 1
        )[0]
        self.pull = dict(
            state="closed",
            merged_at="2026-01-02T03:04:05Z",
            merge_commit_sha=SELECTED,
            base=dict(ref="main", repo=dict(id=451509933)),
        )
        self.run = dict(
            repository=dict(id=451509933),
            head_repository=dict(id=451509933),
            event="push",
            head_branch="main",
            head_sha=SELECTED,
            run_attempt=1,
            path=".github/workflows/frontend-architecture.yml",
            status="completed",
            conclusion="success",
        )

    def eligible(self, pulls, run):
        # Exercise the actual shell and jq without a token, network or AWS session.
        script = (
            """
        gh() {
          case "$2" in
            "repos/Antarus66/TeaTaster/commits/$GITHUB_SHA/pulls?per_page=100") echo "$PULLS" ;;
            "repos/Antarus66/TeaTaster/actions/workflows/frontend-architecture.yml/runs?branch=main&event=push&head_sha=$GITHUB_SHA") echo "$CI" ;;
            *) exit 11 ;;
          esac
        }
        sleep() { exit 12; }
        """
            + self.command
        )
        result = subprocess.run(
            ["bash", "-c", script],
            timeout=5,
            capture_output=True,
            env=dict(
                GITHUB_SHA=SELECTED,
                GITHUB_REPOSITORY="Antarus66/TeaTaster",
                PULLS=json.dumps(pulls),
                CI=json.dumps(dict(total_count=1, workflow_runs=[run])),
            ),
        )
        return result.returncode

    def test_exact_merge_and_ci(self):
        self.assertEqual(self.eligible([self.pull], self.run), 0)
        self.assertEqual(
            self.eligible([self.pull], self.run | dict(status="queued")), 12
        )
        for rows in (
            [],
            [self.pull, self.pull],
            [self.pull | dict(merged_at=None)],
            [self.pull | dict(merge_commit_sha=TIP)],
            [self.pull | dict(state="open")],
        ):
            self.assertNotEqual(self.eligible(rows, self.run), 0)
        for change in (
            dict(event="pull_request"),
            dict(head_sha=TIP),
            dict(run_attempt=2),
            dict(conclusion="failure"),
            dict(conclusion="cancelled"),
            dict(head_repository=dict(id=4)),
        ):
            self.assertNotEqual(self.eligible([self.pull], self.run | change), 0)
