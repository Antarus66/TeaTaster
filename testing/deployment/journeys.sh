#!/usr/bin/env bash
set -euo pipefail

# CI assigns each shard a separate runner and a fresh database. With no
# argument, reproduce both shards in a single, full local run.
shard=${1:-all}
case "$shard" in
  1/2|2/2|all) ;;
  *) echo "Expected 1/2, 2/2 or all" >&2; exit 2 ;;
esac
export MOCK_OAUTH=1 PORT=0 TEST_ADMIN_PASSWORD
export TEA_AUTH_GITHUB=1 TEA_AUTH_GOOGLE=1 TEA_AUTH_FACEBOOK=1
export TEA_AUTH_FACEBOOK_LAUNCHDARKLY=0
export LAUNCHDARKLY_SDK_KEY='' FEATURE_FLAGS_FILE='' TEA_TEST_FLAGS=off
TEST_ADMIN_PASSWORD="$(openssl rand -hex 24)"
project="tea-ci-${GITHUB_RUN_ID:-$$}-${GITHUB_RUN_ATTEMPT:-1}-${shard%/*}"
stack=(docker compose -p "$project" -f compose.yaml -f compose.test.yaml)
trap '"${stack[@]}" down -v --remove-orphans' EXIT

origin() {
  local address
  address=$("${stack[@]}" port gateway 80)
  [[ "$address" =~ ^127\.0\.0\.1:[1-9][0-9]{0,4}$ ]] || return 1
  curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "http://$address/" >/dev/null || return 1
  echo "http://$address"
}

if [[ "$shard" == all ]]; then (cd frontend && npm ci); fi
(cd frontend && npx playwright install --with-deps chromium --only-shell)
"${stack[@]}" up -d --build --wait --wait-timeout 180 gateway
export DJANGO_SUPERUSER_PASSWORD="$TEST_ADMIN_PASSWORD"
"${stack[@]}" exec -T -e DJANGO_SUPERUSER_PASSWORD api python manage.py createsuperuser --noinput --username browser-admin --email browser@example.invalid
BASE_URL=$(origin)
export BASE_URL
if [[ "$shard" == all ]]; then
  (cd frontend && npm run verify:journeys)
else
  (
    cd frontend
    if [[ "$shard" == "1/2" && -n "${TEA_LOCAL_JOURNEY_WORKERS:-}" ]]; then
      node browser/parallel/gateway-check.js
    fi
    if [[ "${TEA_LOCAL_JOURNEY_WORKERS:-1}" -gt 1 ]]; then
      mkdir -p test-results
      rm -f test-results/browser.json
      batch_dir=$(mktemp -d "${RUNNER_TEMP:?}/journey-batches.XXXXXX")
      node browser/parallel/run.mjs "$shard" "$batch_dir" "$TEA_LOCAL_JOURNEY_WORKERS"
    else
      PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/browser.json npx playwright test --reporter=list,json --shard="$shard"
    fi
    node verification/architecture/continuity/check.mjs --browser --shard="$shard"
  )
fi

# Only the second runner needs to repeat the style suite with flags enabled.
if [[ "$shard" == 1/2 ]]; then exit 0; fi
export FEATURE_FLAGS_FILE=tea/tests/flags.json TEA_TEST_FLAGS=on TEA_TEST_PROJECT="$project"
"${stack[@]}" up -d --no-deps --force-recreate --wait --wait-timeout 120 api
"${stack[@]}" restart gateway
# Docker can allocate a new host port when the gateway restarts.
BASE_URL=$(origin)
curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "$BASE_URL/api/v1/ready/" >/dev/null
(
  cd frontend
  styles=(browser/profile/style-release.spec.js browser/profile/profile-{review,parity}.spec.js)
  if [[ -n "${TEA_LOCAL_JOURNEY_WORKERS:-}" ]]; then
    style_dir=$(mktemp -d "${RUNNER_TEMP:?}/journey-styles.XXXXXX")
    PLAYWRIGHT_JSON_OUTPUT_NAME="$style_dir/report.json" npx playwright test \
      "${styles[@]}" --reporter=list,json --output="$style_dir/artifacts"
    node verification/architecture/continuity/check.mjs \
      --style-report "$style_dir/report.json" "${styles[@]}"
  else
    npx playwright test "${styles[@]}"
  fi
)

# Use real API settings for each combination. Do not edit the browser response.
verify_providers() {
  export TEA_AUTH_GITHUB="$1" TEA_AUTH_GOOGLE="$2" TEA_AUTH_FACEBOOK="$3"
  shift 3
  "${stack[@]}" up -d --no-deps --force-recreate --wait --wait-timeout 120 api
  "${stack[@]}" restart gateway
  BASE_URL=$(origin)
  (cd frontend && node ../testing/deployment/provider-flags.cjs "$@")
}

verify_providers 1 0 0 github
verify_providers 1 0 1 github facebook
verify_providers 0 1 0 google
verify_providers 0 0 0

# Exercise the managed gate with Facebook registered in the candidate.
export TEA_AUTH_FACEBOOK_LAUNCHDARKLY=1 FEATURE_FLAGS_FILE=''
verify_providers 1 0 1 github
export FEATURE_FLAGS_FILE=tea/tests/flags.json
verify_providers 1 0 1 github facebook
verify_providers 1 0 0 github
