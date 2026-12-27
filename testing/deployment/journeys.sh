#!/usr/bin/env bash
set -euo pipefail
export MOCK_OAUTH=1 PORT="${PORT:-8321}" TEST_ADMIN_PASSWORD
export LAUNCHDARKLY_SDK_KEY='' FEATURE_FLAGS_FILE='' TEA_TEST_FLAGS=off
TEST_ADMIN_PASSWORD="$(openssl rand -hex 24)"
export BASE_URL="http://127.0.0.1:$PORT"
stack=(docker compose -p "tea-ci-${GITHUB_RUN_ID:-$$}-${GITHUB_RUN_ATTEMPT:-1}" -f compose.yaml -f compose.test.yaml)
trap '"${stack[@]}" down -v --remove-orphans' EXIT
(cd frontend && npm ci && npx playwright install --with-deps chromium)
"${stack[@]}" up -d --build --wait --wait-timeout 180 gateway
export DJANGO_SUPERUSER_PASSWORD="$TEST_ADMIN_PASSWORD"
"${stack[@]}" exec -T -e DJANGO_SUPERUSER_PASSWORD api python manage.py createsuperuser --noinput --username browser-admin --email browser@example.invalid
curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "$BASE_URL/" >/dev/null
(cd frontend && npm run verify:journeys)
export FEATURE_FLAGS_FILE=tea/tests/flags.json TEA_TEST_FLAGS=on
"${stack[@]}" up -d --no-deps --force-recreate --wait --wait-timeout 120 api
"${stack[@]}" restart gateway
curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "$BASE_URL/api/v1/ready/" >/dev/null
(cd frontend && npx playwright test browser/profile/style-release.spec.js)
