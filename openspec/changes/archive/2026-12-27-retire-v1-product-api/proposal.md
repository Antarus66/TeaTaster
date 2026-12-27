# Proposal

## Why

Removing v1 immediately could strand pending saves, break older clients or invalidate public bookmarks. Keeping two writable APIs indefinitely would double the surface that must preserve consent and deletion guarantees.

## What Changes

- Stage a short dual-version transition with corrected v1, a reversible browser switch, a consumer inventory and a tested recovery path for old tabs and stored submissions.
- **BREAKING after the retirement gate.** Remove v1 product handlers and their legacy header support from the final candidate only after compatibility evidence permits it. Keep internal readiness, development readers, authentication callbacks, admin and all browser bookmarks stable.
- Verify removal through the gateway, generated validators, browser journeys, populated upgrade and rollback. Preserve original test identities and historical compatibility evidence.
- Document the boundary between the Level 3 application protocol and Django server sessions. Assess stateless authentication separately and retain the current sign-in model in this series.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `application-platform` defines version transition, preserved operational routes and the v2 list contract.
- `tasting-history` moves bounded confirmed purges to the v2 resource with the entry protections introduced in wave 1.
- `tasting-sharing` restricts active grant writes to If-Match and rejects the former revision header.
- `api-types` distinguishes returned lifecycle state from bodyless logout and purge, and types conditional grant writes.
- `backend-architecture-verification` preserves v1 conflict checks as historical evidence and verifies active v2 failures separately.

## Impact

**Wave 5 of 5.** Affects product routes under `backend/tea/features/`, `backend/config/`, `gateway.conf`, `deployment/gateway/`, `testing/backend/` and `testing/deployment/`. Move remaining browser fixtures and deployment checks, refresh the generated pair and update API and rollback guides. Keep existing styles, controls and Storybook examples with full browser and design verification. This plan grants no live deployment authority.

**API verification.** Check v2 session access in account, wheels in shell, type and tea operations in tea-collection, draft and save operations in tasting, lists and purge in history, correction and state in review and grant and public access in sharing. Prove the old methods are absent from both generated files and fail over HTTP. Preserve the internal readiness contract. Follow the [API typing rules](../../../../.agents/skills/tea-taster-api-types/SKILL.md) and [api-types specification](../../../specs/api-types/spec.md). After regeneration and again before completion, require `npm run api:test` and strict `npm run api:verify` for each affected feature against the real candidate. Missing evidence blocks completion.

**Parallel implementation.** Requires `drive-api-workflows-with-hypermedia` with all consumers on the new protocol and the relocation test passing. Consumer review, recovery tests and privacy-safe usage counts can proceed independently. One integrator serializes the final gateway, schema, generated outputs and clients. Coordinate release evidence with `harden-production-deployment` and `deploy-lightsail-neon` and verify the retired routes against the installed generator and strict endpoint suite. Rebase the modified requirements on the integrated earlier waves, including `fix-v1-api-contracts`, before synchronization.
