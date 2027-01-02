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

The [script](../testing/deployment/verify-pr.sh) stops starting checks after
the first failure. Active checks finish their cleanup. The script checks the
commit and the worktree before and after the run.

Use `bash testing/deployment/verify-pr.sh --serial` to run the same checks in
order. The runner reports the result separately from the 600-second target.
The timer includes setup, capacity waits and cleanup. Read the report path
in the terminal for job results, durations and the longest dependency path.

| Group | Checks |
| --- | --- |
| Workflow integrity | OpenSpec, workflow rules, actionlint, dependency and secret audits, frontend source, privacy and rollback |
| Backend | Harness, source, runtime, strict checks and migration upgrade |
| Frontend architecture | Linux reference files, unit tests, Storybook, visual comparisons, build and coverage |
| Browser | Wheel results, second journey shard, provider settings, registration through erasure |
| Live API contract | Both flag states, inventory, recovery protection, contract receipt and first journey shard |
| Containers and recovery | Deployment tests, database access, retention, recovery, image builds and gateway tests |

## Run separate worktrees in parallel

Use one process per worktree. The processes share a private reservation ledger
under `~/Library/Caches/tea-taster/local-pr-budget`. The budget accounts for
available CPU, memory pressure, swap growth and disk space. Storybook uses
up to four host workers. Eligible browser batches use up to three host workers.
One heavy Docker check can run at a time across participating worktrees.

Each run uses its own temporary directory, Compose projects and ports. Image
checks for the same commit also share a lock. Let running jobs finish cleanup
after an interruption. If a process stops unexpectedly, check the owning job
and its Docker resources before releasing a reservation. Remove only resources
confirmed to belong to that run. Never use global Docker cleanup.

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
