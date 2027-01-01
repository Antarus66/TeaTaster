# Local pull request verification

Run this procedure in the task worktree before creating a pull request. Run all
six groups for every task. Follow the additional checks in `AGENTS.md` and the
rules for each affected area. Record each command and result in the pull request.

## Prepare the worktree

1. Commit the task changes. Record the commit with `git rev-parse HEAD`.
2. Check that the task worktree has no uncommitted changes.
3. Install Node 24.17.0, Python 3.12, Docker with Compose, `jq`, `openssl`,
   GNU core utilities, and `actionlint` 1.7.12. Install Chromium and its Playwright dependencies.
4. Create a Python virtual environment outside the worktree. Activate it. Install
   `testing/backend/requirements-dev.txt`, `PyYAML==6.0.3`, and `pip-audit==2.10.1`.
5. Run `npm ci` in `frontend/`. Run the remaining commands from the repository root.
6. Use a separate temporary directory for each worktree. Set `RUNNER_TEMP` to
   that directory. Set `GITHUB_OUTPUT` to an empty file in that directory.
7. Set `GITHUB_SHA` to the recorded commit. Set `GITHUB_RUN_ID=1` and
   `GITHUB_RUN_ATTEMPT=1` for the local contract check.

Run the following commands in the same shell for this procedure. The temporary
folder must stay outside the worktree.

```sh
export RUNNER_TEMP="$(mktemp -d)"
export GITHUB_OUTPUT="$RUNNER_TEMP/github-output"
: > "$GITHUB_OUTPUT"
export GITHUB_SHA="$(git rev-parse HEAD)"
export GITHUB_RUN_ID=1 GITHUB_RUN_ATTEMPT=1
export GITHUB_EVENT_NAME=local GITHUB_REF_PROTECTED=false
export NEXT_PUBLIC_API_VALIDATION=strict NEXT_TELEMETRY_DISABLED=1 OPENSPEC_TELEMETRY=0
export TEA_BROWSER_IMAGE="tea-local-browser:$(openssl rand -hex 8)"
```

Local run values support the check scripts. They do not create GitHub release
evidence. Do not copy their output to a production release.

Run checks that write `frontend/test-results` or generated output in sequence
within one worktree. Separate worktrees have separate output paths. The browser
and recovery scripts create disposable Compose projects with unique names and
loopback ports. Do not set `COMPOSE_PROJECT_NAME` to a shared project. The image
build uses commit-based Docker tags. Serialize that build when another worktree
uses the same commit. Check Docker capacity before running parallel jobs.

## Backend

```sh
docker compose version
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
python3 testing/backend/upgrade.py
```

## Frontend architecture

Run the reviewed Linux reference checks in the pinned browser image. The setup assigns a unique image tag to this worktree.

```sh
docker build --platform linux/amd64 -t "$TEA_BROWSER_IMAGE" -f testing/deployment/browser.Dockerfile frontend
docker run --rm --shm-size=1g -v "$PWD:/repo" -w /repo/frontend \
  -e TEA_PARALLEL_CATALOG=1 -e NEXT_PUBLIC_API_VALIDATION=strict \
  -e NEXT_TELEMETRY_DISABLED=1 "$TEA_BROWSER_IMAGE" sh -ec '
    (cd verification/references/linux-x64 && sha256sum -c SHA256SUMS)
    cp -r /app/node_modules .
    node --test verification/visual/reference-host.test.mjs
    npm run verify:output
  '
```

## Browser

Restore native dependencies after the Linux container check.

```sh
(cd frontend && rm -rf node_modules && npm ci)
node --test testing/deployment/free-wheel.test.cjs
bash testing/deployment/journeys.sh 2/2
(cd frontend && node ../testing/deployment/free-journey.cjs)
```

## Live API contract

Run these commands in order. The contract check reads the latest API report.

```sh
(cd frontend && TEA_TEST_FLAGS=on npm run api:verify)
node --test testing/transition/inventory.test.mjs testing/recovery/protection.test.mjs
(cd frontend && TEA_TEST_FLAGS=off npm run api:verify)
(cd frontend && node ../testing/deployment/contract.mjs)
bash testing/deployment/journeys.sh 1/2
```

## Containers and recovery

```sh
docker compose -f compose.yaml -f compose.test.yaml config --quiet
python3 -B -m unittest discover -s testing/deployment -v
docker pull postgres@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325
image=$(docker build --quiet backend)
python3 -B testing/deployment/managed_tls.py "$image"
python3 -B testing/deployment/managed_roles.py "$image"
python3 -B testing/deployment/test_recovery.py --offline "$image"
python3 -B testing/deployment/restore_privacy.py
python3 -B testing/deployment/rehearse_retention.py
python3 -B testing/deployment/rehearse.py
bash testing/deployment/images.sh
```

## Workflow integrity

```sh
npm exec --yes --package=@fission-ai/openspec@2.4.1 -- openspec validate --all --strict
python3 testing/deployment/workflows.py
python3 -B testing/deployment/audit.py
actionlint .github/workflows/*.yml
(cd frontend && npm run verify:source)
(cd frontend && npx playwright install chromium --only-shell)
python3 -B testing/deployment/privacy.py
```

## Finish

Check the worktree status after the checks. Review generated changes. If a check
changes a tracked file, commit the intended change and rerun affected checks.
If a check fails or cannot run, resolve the cause and rerun it. An unavailable
check blocks pull request creation. Record the final commit, commands, results,
and check environment. Push the checked commit. Then create the pull request.

Each disposable stack performs its own cleanup. If a process stops early,
remove only the temporary project and files from that run. Preserve other
worktrees, images, and volumes.
