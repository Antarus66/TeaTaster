"""Exercise cleanup against disposable repositories and synthetic GitHub replies."""

import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import post_merge


def run(cwd, *args):
    return subprocess.run(
        ["git", "-C", str(cwd), *args], check=True, capture_output=True, text=True
    ).stdout.strip()


class ProcedureWiring(unittest.TestCase):
    def test_github_remote_formats_and_fetch_push_identity(self):
        for remote in (
            "git@github.com:Owner/Repo.git",
            "https://github.com/Owner/Repo",
            "ssh://git@github.com/Owner/Repo.git",
        ):
            self.assertEqual(post_merge.repository_name(remote), "Owner/Repo")
        with self.assertRaises(post_merge.CleanupError):
            post_merge.repository_name("https://example.com/Owner/Repo")
        with patch.object(post_merge, "git") as mocked:
            mocked.side_effect = [
                subprocess.CompletedProcess(
                    [], 0, stdout="git@github.com:Owner/Repo.git"
                ),
                subprocess.CompletedProcess(
                    [], 0, stdout="git@github.com:Owner/Other.git"
                ),
            ]
            with self.assertRaisesRegex(
                post_merge.CleanupError, "different repositories"
            ):
                post_merge.repository(Path("."))

    def test_project_rule_and_pr_harness_include_cleanup(self):
        root = Path(__file__).resolve().parents[2]
        agents = (root / "AGENTS.md").read_text()
        guide = (root / "docs/local-pr-verification.md").read_text()
        harness = (root / "testing/deployment/verify-pr.sh").read_text()
        parallel = (
            root / ".agents/skills/openspec-parallel-apply/SKILL.md"
        ).read_text()
        self.assertIn("testing/deployment/post_merge.py", agents)
        self.assertIn("testing/deployment/post_merge.py", guide)
        self.assertIn("unittest discover -s testing/deployment", harness)
        self.assertIn("post-merge command", parallel)


class PostMerge(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        self.remote = root / "remote.git"
        self.main = root / "main"
        self.task = root / "task"
        subprocess.run(
            ["git", "init", "--bare", str(self.remote)], check=True, capture_output=True
        )
        subprocess.run(["git", "init", str(self.main)], check=True, capture_output=True)
        run(self.main, "symbolic-ref", "HEAD", "refs/heads/main")
        run(self.main, "config", "user.email", "test@example.invalid")
        run(self.main, "config", "user.name", "Test")
        (self.main / ".gitignore").write_text(".env\nfrontend/node_modules/\n")
        (self.main / "readme").write_text("base\n")
        run(self.main, "add", ".")
        run(self.main, "commit", "-m", "base")
        self.base = run(self.main, "rev-parse", "HEAD")
        run(self.main, "remote", "add", "origin", str(self.remote))
        run(self.main, "push", "-u", "origin", "main")
        run(self.main, "worktree", "add", "-b", "task/fix", str(self.task), "main")
        (self.task / "readme").write_text("fixed\n")
        run(self.task, "commit", "-am", "fix")
        self.tip = run(self.task, "rev-parse", "HEAD")
        run(self.task, "push", "-u", "origin", "task/fix")
        run(self.main, "merge", "--no-ff", "task/fix", "-m", "merge")
        self.merge = run(self.main, "rev-parse", "HEAD")
        run(self.main, "push", "origin", "main")
        run(self.main, "reset", "--hard", self.base)
        self.pr = {
            "state": "closed",
            "merged_at": "2027-01-02T00:00:00Z",
            "merge_commit_sha": self.merge,
            "head": {
                "ref": "task/fix",
                "sha": self.tip,
                "repo": {"full_name": "owner/repo"},
            },
            "base": {"ref": "main", "repo": {"full_name": "owner/repo"}},
        }
        self.open_prs = []
        self.repo_patch = patch.object(
            post_merge, "repository", return_value="owner/repo"
        )
        self.api_patch = patch.object(post_merge, "github", side_effect=self.api)
        self.repo_patch.start()
        self.api_patch.start()
        self.addCleanup(self.repo_patch.stop)
        self.addCleanup(self.api_patch.stop)

    def api(self, path, query=None):
        return self.open_prs if query else self.pr

    def invoke(self):
        post_merge.cleanup(self.main, self.task, 12)

    def assert_preserved(self):
        self.assertTrue(self.task.exists())
        self.assertEqual(run(self.task, "rev-parse", "HEAD"), self.tip)
        self.assertIn(
            self.tip,
            run(self.main, "ls-remote", "--heads", "origin", "refs/heads/task/fix"),
        )

    def test_removes_only_merged_worktree_and_branch_after_main_update(self):
        generated = self.task / "frontend/node_modules/package"
        generated.mkdir(parents=True)
        (generated / "built").write_text("generated")
        self.invoke()
        self.assertEqual(run(self.main, "rev-parse", "HEAD"), self.merge)
        self.assertFalse(self.task.exists())
        self.assertEqual(run(self.main, "branch", "--list", "task/fix"), "")
        self.assertEqual(
            run(self.main, "ls-remote", "--heads", "origin", "refs/heads/task/fix"), ""
        )

    def test_dirty_and_ignored_user_files_block_cleanup_after_main_update(self):
        for name in ("untracked-note", ".env"):
            path = self.task / name
            path.write_text("preserve")
            with self.assertRaises(post_merge.CleanupError):
                self.invoke()
            self.assertEqual(path.read_text(), "preserve")
            self.assert_preserved()
            self.assertEqual(run(self.main, "rev-parse", "HEAD"), self.merge)
            path.unlink()

    def test_unmerged_and_other_open_prs_block_cleanup(self):
        self.pr["merged_at"] = None
        with self.assertRaises(post_merge.CleanupError):
            self.invoke()
        self.assert_preserved()
        self.pr["merged_at"] = "2027-01-02T00:00:00Z"
        self.open_prs = [{"number": 13}]
        with self.assertRaises(post_merge.CleanupError):
            self.invoke()
        self.assert_preserved()

    def test_remote_branch_advance_blocks_deletion(self):
        run(self.task, "commit", "--allow-empty", "-m", "later work")
        later = run(self.task, "rev-parse", "HEAD")
        run(self.task, "push", "origin", "task/fix")
        run(self.task, "reset", "--hard", self.tip)
        with self.assertRaisesRegex(post_merge.CleanupError, "Remote branch"):
            self.invoke()
        self.assertTrue(self.task.exists())
        self.assertIn(
            later,
            run(self.main, "ls-remote", "--heads", "origin", "refs/heads/task/fix"),
        )

    def test_local_branch_advance_and_nonmatching_merge_are_preserved(self):
        run(self.task, "commit", "--allow-empty", "-m", "new work")
        with self.assertRaisesRegex(post_merge.CleanupError, "advanced"):
            self.invoke()
        run(self.task, "reset", "--hard", self.tip)
        self.pr["merge_commit_sha"] = "f" * 40
        with self.assertRaisesRegex(post_merge.CleanupError, "not in local main"):
            self.invoke()
        self.assert_preserved()

    def test_squash_merge_removes_the_branch_without_requiring_tip_ancestry(self):
        run(self.main, "reset", "--hard", self.base)
        run(self.main, "cherry-pick", self.tip)
        run(self.main, "commit", "--amend", "-m", "squashed fix")
        squash = run(self.main, "rev-parse", "HEAD")
        self.assertNotEqual(squash, self.tip)
        run(self.main, "push", "--force", "origin", "main")
        run(self.main, "reset", "--hard", self.base)
        self.pr["merge_commit_sha"] = squash
        self.invoke()
        self.assertEqual(run(self.main, "rev-parse", "HEAD"), squash)
        self.assertFalse(self.task.exists())

    def test_main_edits_block_update_and_preserve_the_task(self):
        (self.main / "readme").write_text("my local edit")
        with self.assertRaises(post_merge.CleanupError):
            self.invoke()
        self.assertEqual((self.main / "readme").read_text(), "my local edit")
        self.assert_preserved()

    def test_invalid_github_open_pr_response_preserves_the_branch(self):
        self.open_prs = {}
        with self.assertRaisesRegex(post_merge.CleanupError, "invalid open PR"):
            self.invoke()
        self.assert_preserved()

    def test_rejects_an_unrelated_checkout_and_missing_remote_branch_is_ok(self):
        with self.assertRaises(post_merge.CleanupError):
            post_merge.cleanup(self.main, self.main, 12)
        run(self.main, "push", "origin", "--delete", "task/fix")
        self.invoke()
        self.assertFalse(self.task.exists())


if __name__ == "__main__":
    unittest.main()
