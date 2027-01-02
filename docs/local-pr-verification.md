# Check a pull request locally

Run all six groups in the task worktree before you create a pull request.
Also run the checks that `AGENTS.md` requires for each affected area.

## Prepare the worktree

1. Install Node 24.17.0, Python 3.12, Git, Docker with Compose, `jq`, `openssl`, and `actionlint` 1.7.12.
2. Enable Linux AMD64 containers. Install the system dependencies for Playwright Chromium.
3. Create a Python virtual environment outside the worktree. Activate the environment.
4. From the repository root, install the check dependencies.

```sh
python3 -m pip install -r testing/backend/requirements-dev.txt PyYAML==6.0.3 pip-audit==2.10.1
```

## Run the checks

1. Finish the change. Commit all intended files.
2. Use a clean shell without production credentials. Leave the worktree unchanged during verification.
3. Run this command from the repository root.

```sh
bash testing/deployment/verify-pr.sh
```

The host runs the Storybook tests. The pinned Linux browser compares the visual
boards with the reviewed Linux references. Do not change reference images to
make the checks pass.

The [script](../testing/deployment/verify-pr.sh) stops at the first failure.
It checks the commit and the worktree before and after the run.

| Group | Checks |
| --- | --- |
| Workflow integrity | OpenSpec, workflow rules, actionlint, dependency and secret audits, frontend source, privacy and rollback |
| Backend | Harness, source, runtime, strict checks and migration upgrade |
| Frontend architecture | Linux reference files, unit tests, Storybook, visual comparisons, build and coverage |
| Browser | Wheel results, second journey shard, provider settings, registration through erasure |
| Live API contract | Both flag states, inventory, recovery protection, contract receipt and first journey shard |
| Containers and recovery | Deployment tests, database access, retention, recovery, image builds and gateway tests |

## Run separate worktrees in parallel

Use one process per worktree. Each process uses its own temporary directory,
Compose projects and loopback ports. Docker removes the Linux dependency volume
when the container exits. The image checks use the commit as the image tag.
Run those checks in sequence if two worktrees use the same commit.

Check the available memory and disk space before concurrent runs.
After an interruption, remove only the temporary resources from that run.
Never use a global Docker cleanup command.

## Create the pull request

1. If a check fails or cannot run, stop. Correct the cause. Repeat the affected checks.
2. After a change, repeat all checks that depend on it. Repeat the live contract check for each new commit.
3. Check that all six groups passed. Check that the worktree is clean.
4. Push the checked commit. Create the pull request against `main`.
5. Include the commit, commands, environment and results in the pull request.

Local run identifiers support the contract check. Never use local receipts or
images as production evidence. GitHub runs the smoke test and both fast unit
suites in parallel on pull requests. The protected push to `main` runs the full
suite and supplies the release evidence.

## After a pull request merges

Once GitHub confirms the merge, run this from the merged task worktree before
reporting completion or starting another task:

```sh
python3 testing/deployment/post_merge.py --main /path/to/main --worktree /path/to/task --pr 123
```

The command reads the merged PR from GitHub, updates `main` with `git pull
--ff-only origin main`, and checks that the merge commit is in the checkout.
It removes only the named task worktree and its PR branch. It checks the local
and remote branch tips against the reviewed PR, refuses open PRs on that branch,
and uses a remote lease to protect against concurrent pushes. It supports merge,
squash and rebase PRs. If GitHub has already deleted the remote branch, it still
removes the verified local branch and worktree.

The task worktree must have no tracked or untracked changes. The command also
preserves ignored files except the project's reproducible dependency, build and
test output directories listed in the script. Move or preserve other ignored
files before retrying. It never uses force to remove a worktree. If the main
update, GitHub lookup or any safety check fails, keep the affected work and
report the blocker. Set `GH_TOKEN` or `GITHUB_TOKEN` if GitHub requires
credentials to read the repository. This is a post-merge command, not a
background watcher: the agent that observes the merge runs it immediately.
