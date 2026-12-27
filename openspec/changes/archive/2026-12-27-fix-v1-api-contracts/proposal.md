# Proposal

## Why

A delayed save can recreate a purged tasting and duplicate its tea. A stale confirmation can delete a later trash entry, and an unversioned issue request can republish a revoked result. Fix these and the six other verified contract defects on v1 before exposing v2.

## What Changes

- Protect the original draft receipt across permanent deletion without keeping the tasting content. Make purge and replay atomic under the same owner lock.
- **BREAKING** Bind every confirmed ID to its current trash entry. Reject ID-only purges and stale confirmations without partial writes. Keep the 100-item limit and single confirmation.
- **BREAKING** Require a specific current version on every share write, including issue. Send strong `ETag` and use `If-Match` in the application. Temporarily accept a matching legacy revision on v1. Reject missing or stale proof before mutation.
- Return `Location` for both collection creates. Provision identity on authentication and backfill existing accounts so session reads never create it. Preserve the first archive timestamp on retries.
- Document actual success and error bodies, headers and constraints across all 23 operations. Support HEAD for session, both wheel reads and internal readiness. Advertise the actual PATCH formats on OPTIONS.
- Add regression cases to the compatibility harness first. Keep v1 paths, saved data, local drafts, public URLs, existing screens and cookie authentication. A coordinated safety update is required for older writers.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-storage` preserves replay decisions after purge.
- `tasting-history` binds bounded purge to the confirmed trash entries.
- `tasting-sharing` conditions grant writes on the version the owner saw.
- `account-access` resolves existing identities without writes on lookup.
- `tea-collection` makes repeated archival stable.
- `application-platform` covers creation, method metadata and accurate OpenAPI responses.
- `backend-architecture-verification` checks intentional contract differences and regression evidence independently.

## Impact

**Wave 1 of 5.** This is the only change that can start now in this series. [Wave 2](../2026-12-27-establish-v2-http-contract/proposal.md) requires all nine fixes verified. Keep the current design system, localized states and Storybook examples. Run both backend modes, populated upgrade and rollback, strict API checks, frontend verification and affected gateway journeys.

**API verification.** Account reads session and logout. Shell and tasting read wheels. Tea-collection and tasting read tea types and tea pages, and tea-collection writes teas. Tasting submits drafts. History reads types, timeline and trash and sends restore and purge. Review reads, corrects and trashes tastings. Sharing manages grants and public reads. Include internal readiness, all changed headers and error bodies. Replace the four accepted conflict gaps with verified JSON responses. Follow the [API typing rules](../../../../.agents/skills/tea-taster-api-types/SKILL.md) and [api-types specification](../../../specs/api-types/spec.md). After regeneration and again before completion, require `npm run api:test` and strict `npm run api:verify` for each affected feature against the real candidate. Missing evidence blocks completion.

**Parallel implementation.** No prior REST change is required. One integrator owns `testing/backend/`, `backend/tea/migrations/`, discovery, [private API guidance](../../../../backend/PRIVATE_API.md) and reviewed contract changes. The owners under `backend/tea/features/` are accounts, collection, wheels, tastings, tastings/trash and sharing. `backend/config/` owns readiness. Save and purge share a transaction contract. Accounts, collection and HTTP metadata can proceed independently after the failing tests.

The contract integrator owns `frontend/src/shared/http/`, generator rules, generated outputs and coverage fixtures. The API tooling is already installed. Require a reproducible backend and generated pair from the same source, including the agreed label fields. Serialize migration numbers, probes and examples with `add-czech-language`. Coordinate `testing/deployment/application.py` with `harden-production-deployment` and `deploy-lightsail-neon`. Neither deployment nor a renderer change is required.
