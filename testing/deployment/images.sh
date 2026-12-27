#!/usr/bin/env bash
set -euo pipefail
release="$RUNNER_TEMP/tea-release"
mkdir -m 700 "$release"
for pair in web:frontend api:backend gateway:deployment/gateway; do
  service="${pair%%:*}"
  tag="tea-$service:$GITHUB_SHA"
  docker build --platform linux/amd64 -t "$tag" "${pair#*:}"
  test "$(docker image inspect -f '{{.Os}}/{{.Architecture}}' "$tag")" = linux/amd64
  if [[ "$GITHUB_EVENT_NAME" == push && "$GITHUB_REF" == refs/heads/main ]]; then
    docker image save -o "$release/$service.tar" "$tag"
    docker image inspect -f '{{.Id}}' "$tag" > "$release/$service.id"
  fi
done
if [[ "$GITHUB_EVENT_NAME" == push && "$GITHUB_REF" == refs/heads/main ]]; then
  (cd "$release" && printf '%s\n' "$GITHUB_SHA" > revision && sha256sum *.tar *.id revision > SHA256SUMS)
fi
