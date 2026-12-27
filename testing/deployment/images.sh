#!/usr/bin/env bash
set -euo pipefail
release="$RUNNER_TEMP/tea-release"
node --test docs/legal/build.test.mjs
node docs/legal/build.mjs
approved=false
# The CI build and contract suite are strict. Release images keep the Dockerfile default.
web_args=()
version=$(jq -er '.current | select(test("^[0-9]+[.][0-9]+[.][0-9]+$"))' docs/legal/releases.json)
if jq -e --arg v "$version" 'any(.releases[]; .version==$v and .preview==false)' docs/legal/releases.json >/dev/null; then
  settings=(DISPLAY_NAME ORIGIN SUPPORT_EMAIL PRIVACY_EMAIL OPERATOR_NAME RIGHTS_HOLDER)
  if jq -e 'keys | any(startswith("TEA_PUBLIC_BUSINESS_"))' "docs/legal/$version/public.json" >/dev/null; then
    settings+=(BUSINESS_ADDRESS BUSINESS_ICO BUSINESS_REGISTRY)
  fi
  for setting in "${settings[@]}"; do
    key="TEA_PUBLIC_$setting"
    value="$(jq -er --arg key "$key" '.[$key]' "docs/legal/$version/public.json")"
    export "$key=$value"
    web_args+=(--build-arg "$key")
  done
  export PUBLIC_ORIGIN="$TEA_PUBLIC_ORIGIN"
  web_args+=(--build-arg PUBLIC_ORIGIN)
  (cd frontend && npm run identity:check)
  node docs/legal/build.mjs --release
  if python3 -B deployment/promotion.py; then
    approved=true
    mkdir -m 700 "$release"
  fi
fi
for pair in web:frontend api:backend gateway:deployment/gateway; do
  service="${pair%%:*}"
  tag="tea-$service:$GITHUB_SHA"
  args=(--platform linux/amd64 -t "$tag")
  if [[ "$service" == web && -n "${PUBLIC_ORIGIN:-}" && -n "${web_args[0]:-}" ]]; then args+=("${web_args[@]}"); fi
  docker build "${args[@]}" "${pair#*:}"
  test "$(docker image inspect -f '{{.Os}}/{{.Architecture}}' "$tag")" = linux/amd64
  if [[ "$approved" == true ]]; then
    docker image save -o "$release/$service.tar" "$tag"
    docker image inspect -f '{{.Id}}' "$tag" > "$release/$service.id"
  fi
done
python3 -B testing/deployment/cloud_smoke.py --gateway "tea-gateway:$GITHUB_SHA" --api "tea-api:$GITHUB_SHA" --web "tea-web:$GITHUB_SHA"
if [[ "$approved" == true ]]; then
  (cd "$release" && printf '%s\n' "$GITHUB_SHA" > revision && sha256sum *.tar *.id revision > SHA256SUMS)
fi
echo "eligible=$approved" >> "$GITHUB_OUTPUT"
