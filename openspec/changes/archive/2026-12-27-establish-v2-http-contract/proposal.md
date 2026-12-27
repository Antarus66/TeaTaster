# Proposal

## Why

Once [the v1 corrections](../2026-12-27-fix-v1-api-contracts/proposal.md) pass, the service needs a consistent HTTP contract for new clients. Introducing it beside v1 allows existing tabs and pending submissions to keep working through the migration.

## What Changes

- Establish `/api/v2/` and prove it end to end using the current and pinned wheel reads. Keep the application on corrected v1 for now.
- Define JSON success, bodyless responses, RFC 9457 errors, creation locations, strong validators, preconditions, method discovery and navigable pagination. Exercise conventions for future writers with contract fixtures before exposing writes.
- Protect both versions at the local and production gateways. Keep internal readiness, OAuth, administrator access and development documentation in place.
- Publish both versions through the existing development schema and use one generated type and validator pair. Avoid a new production dependency on schema discovery.

## Capabilities

### New Capabilities

- `api-http` defines the versioned HTTP interface, representation metadata, failures, navigation and compatibility.

### Modified Capabilities

None.

## Impact

**Wave 2 of 5.** The wheels owner under `backend/tea/features/wheels/` supplies the first implementation. `backend/config/`, `backend/tea/urls.py`, `gateway.conf` and `deployment/gateway/` own the version, ingress, cache and documentation boundaries. `frontend/src/shared/http/` owns transport. Preserve existing components, browser behavior and Storybook examples. Validate schema, real responses, private errors, gateway parity, the full frontend and backend suites.

**API verification.** Shell consumes the current wheel. Tasting consumes both current and pinned wheels. Check both versions, anonymous access, missing versions, translated labels and problem responses. Keep all seven existing v1 callers covered when changing shared transport, including the readiness probe in the verification suite. Follow the [API typing rules](../../../../.agents/skills/tea-taster-api-types/SKILL.md) and [api-types specification](../../../specs/api-types/spec.md). After regeneration and again before completion, require `npm run api:test` and strict `npm run api:verify` for each affected feature against the real candidate. Missing evidence blocks completion.

**Parallel implementation.** Requires `fix-v1-api-contracts` with all nine checks passing. Extend the installed generator and service checks to support both prefixes before publishing the first v2 pair. After settling the HTTP fixtures, gateway work and wheel adapters can proceed independently. One contract owner serializes `testing/backend/`, development schema assembly, `frontend/verification/openapi/` and generated outputs. Preserve the versioned mappings owned by `add-czech-language`. Coordinate gateway edits and fixtures with `harden-production-deployment` and `deploy-lightsail-neon`. [Wave 3](../2026-12-27-model-v2-api-resources/proposal.md) depends on verified access and protocol behavior.
