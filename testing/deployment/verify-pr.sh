#!/usr/bin/env bash
# Run from the root of a clean task worktree. Stop at the first failure.
set -euo pipefail

revision=$(git rev-parse HEAD)
check_worktree() {
  local changes
  changes=$(git status --porcelain)
  if [[ -n "$changes" || $(git rev-parse HEAD) != "$revision" ]]; then
    echo "Commit the changes. Run the checks again on the final commit." >&2
    exit 1
  fi
}
check_worktree
echo "Checking $revision"
export NEXT_PUBLIC_API_VALIDATION=strict NEXT_TELEMETRY_DISABLED=1 OPENSPEC_TELEMETRY=0
# The contract receipt needs numeric IDs. Each shell also needs its own Compose projects.
export GITHUB_EVENT_NAME=local GITHUB_REF_PROTECTED=false
export GITHUB_SHA="$revision" GITHUB_RUN_ID="$$" GITHUB_RUN_ATTEMPT=1
RUNNER_TEMP=$(mktemp -d)
export RUNNER_TEMP GITHUB_OUTPUT="$RUNNER_TEMP/github-output"
trap 'rm -rf -- "$RUNNER_TEMP"' EXIT
docker compose version
(cd frontend && npm ci && npx playwright install chromium --only-shell)

echo "Workflow integrity"
npm exec --yes --package=@fission-ai/openspec@2.4.1 -- openspec validate --all --strict
python3 testing/deployment/workflows.py
actionlint .github/workflows/*.yml
python3 -B testing/deployment/audit.py
(cd frontend && npm run verify:source)
python3 -B testing/deployment/privacy.py

echo "Backend"
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
python3 testing/backend/upgrade.py

echo "Frontend architecture"
# Run the catalog natively. Only the pixel comparisons need the Linux browser.
(cd frontend && npm test && npm run build-storybook && TEA_PARALLEL_CATALOG=1 npm run test:storybook)
browser=$(docker build --quiet --platform linux/amd64 -f testing/deployment/browser.Dockerfile frontend)
docker run --rm --platform linux/amd64 --shm-size=1g -v "$PWD:/repo" \
  -v /repo/frontend/node_modules -w /repo/frontend \
  -e NEXT_PUBLIC_API_VALIDATION -e NEXT_TELEMETRY_DISABLED "$browser" sh -ec '
    (cd verification/references/linux-x64 && sha256sum -c SHA256SUMS)
    cp -a /app/node_modules/. node_modules/
    node --test verification/visual/reference-host.test.mjs
    TEA_CANDIDATES=0 npm run test:boards
  '
(cd frontend && npm run build && node verification/architecture/continuity/check.mjs)

echo "Browser"
node --test testing/deployment/free-wheel.test.cjs
bash testing/deployment/journeys.sh 2/2
(cd frontend && node ../testing/deployment/free-journey.cjs)

echo "Live API contract"
(cd frontend && TEA_TEST_FLAGS=on npm run api:verify)
node --test testing/transition/inventory.test.mjs testing/recovery/protection.test.mjs
(cd frontend && TEA_TEST_FLAGS=off npm run api:verify)
(cd frontend && node ../testing/deployment/contract.mjs)
bash testing/deployment/journeys.sh 1/2

echo "Containers and recovery"
docker compose -f compose.yaml -f compose.test.yaml config --quiet
python3 -B -m unittest discover -s testing/deployment
docker pull postgres@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325
image=$(docker build --quiet backend)
python3 -B testing/deployment/managed_tls.py "$image"
python3 -B testing/deployment/managed_roles.py "$image"
python3 -B testing/deployment/test_recovery.py --offline "$image"
python3 -B testing/deployment/restore_privacy.py
python3 -B testing/deployment/rehearse_retention.py
python3 -B testing/deployment/rehearse.py
bash testing/deployment/images.sh

check_worktree
echo "All six local checks passed for $revision"
