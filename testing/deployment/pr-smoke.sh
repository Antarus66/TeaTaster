#!/usr/bin/env bash
set -euo pipefail

export PORT=0 MOCK_OAUTH=1
project="tea-pr-smoke-${GITHUB_RUN_ID:-$$}-${GITHUB_RUN_ATTEMPT:-1}"
stack=(docker compose --env-file /dev/null -p "$project" -f compose.yaml -f compose.test.yaml)
trap '"${stack[@]}" down -v --remove-orphans' EXIT
"${stack[@]}" up -d --build --wait --wait-timeout 180 gateway
address=$("${stack[@]}" port gateway 80)
[[ "$address" =~ ^127\.0\.0\.1:[1-9][0-9]{0,4}$ ]]
curl -fsS --retry 15 --retry-all-errors --retry-delay 2 "http://$address/api/v1/ready/" >/dev/null
export BASE_URL="http://$address"
(cd frontend && npx playwright test browser/smoke.spec.js)
