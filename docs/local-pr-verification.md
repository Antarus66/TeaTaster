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
