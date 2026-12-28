#!/usr/bin/env bash
set -euo pipefail
unset TEA_SECOND_GATEWAY
export MOCK_OAUTH=1 TEST_ADMIN_PASSWORD
export LAUNCHDARKLY_SDK_KEY='' FEATURE_FLAGS_FILE='' TEA_TEST_FLAGS=off
TEST_ADMIN_PASSWORD="$(openssl rand -hex 24)"
project="tea-ci-${GITHUB_RUN_ID:-$$}-${GITHUB_RUN_ATTEMPT:-1}"
first=(docker compose -p "$project" -f compose.yaml -f compose.test.yaml)
second=(docker compose -p "$project-second" -f compose.yaml -f compose.test.yaml)
export PORT=0
cleanup() {
  local failed=0
  "${first[@]}" down -v --remove-orphans || failed=1
  "${second[@]}" down -v --remove-orphans || failed=1
  return "$failed"
}
trap cleanup EXIT

(cd frontend && npm ci && npx playwright install --with-deps chromium)
export DJANGO_SUPERUSER_PASSWORD="$TEST_ADMIN_PASSWORD"
start() {
  "$@" up -d --build --wait --wait-timeout 180 gateway
  "$@" exec -T -e DJANGO_SUPERUSER_PASSWORD api python manage.py createsuperuser --noinput --username browser-admin --email browser@example.invalid
}
origin() {
  local address
  address=$("$@" port gateway 80)
  [[ "$address" =~ ^127\.0\.0\.1:[1-9][0-9]{0,4}$ ]] || return 1
  curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "http://$address/" >/dev/null || return 1
  echo "http://$address"
}

start "${first[@]}" &
first_pid=$!
start "${second[@]}" &
second_pid=$!
failed=0
wait "$first_pid" || failed=1
wait "$second_pid" || failed=1
if ((failed)); then exit 1; fi

BASE_URL=$(origin "${first[@]}")
second_url=$(origin "${second[@]}")
export BASE_URL
(cd frontend && TEA_SECOND_GATEWAY="$second_url" npm run verify:journeys)

# Switch flags only after both workers have finished and coverage has passed.
export FEATURE_FLAGS_FILE=tea/tests/flags.json TEA_TEST_FLAGS=on
"${first[@]}" up -d --no-deps --force-recreate --wait --wait-timeout 120 api
"${first[@]}" restart gateway
# Docker can allocate a new host port when the gateway restarts.
BASE_URL=$(origin "${first[@]}")
curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "$BASE_URL/api/v1/ready/" >/dev/null
(cd frontend && npx playwright test browser/profile/style-release.spec.js)
