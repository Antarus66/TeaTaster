# Proposal

## Why

Visitors opening teawheel.com see a parked page or a certificate error before they can reach the working www site. DNS alone cannot return an HTTPS redirect.

## What Changes

- Prefer an included Český hosting redirect if it supports independent apex certificate issuance, automatic renewal and safe request handling on IPv4 and IPv6.
- Otherwise price and verify a dedicated redirect endpoint. Require owner approval before provider contact, costs or live changes.
- Test temporary redirects and rollback before enabling permanent redirects to https://www.teawheel.com/.

## Capabilities

### New Capabilities

- `apex-redirect` covers TLS, safe forwarding and isolation of the existing services.

### Modified Capabilities

None.

## Impact

Only apex web handling changes. Preserve DNS hosting, registration, mail, validation records, www and all application settings. No UI, API or backend changes.

**Parallel implementation.** Schedule this as one change with one worker. No known prerequisite change blocks local preparation. Before dispatch, copy this unmerged proposal and its exact revision into the verified batch integration base, then create the worker from that commit. Planning readiness does not authorize implementation or production changes.

The worker owns `deployment/apex/**` and this change's task evidence. The coordinator owns integration, the apex section of `deployment/DOMAIN.md`, eventual `openspec/specs/apex-redirect/spec.md`, and archive. Serialize DNS and forwarding mutations with `deploy-lightsail-neon` and `prepare-first-production-release`. Coordinate www verification windows with `complete-production-authentication` and `verify-public-launch-readiness`. These are resource conflicts, not hard dependencies on completing those whole changes. Other application work can proceed concurrently against the unchanged www contract.

**Autonomy.** The agent performs discovery, chooses the lowest-cost qualifying option, prepares tests and rollback, and resolves routine implementation decisions. Bundle provider contact, costs and live changes into a concrete approval request under the handoff. Reuse approval within its exact scope. Keep PR #62 open until implementation and verification are complete, specs are synced and this change is archived. No proposal-only merge.
