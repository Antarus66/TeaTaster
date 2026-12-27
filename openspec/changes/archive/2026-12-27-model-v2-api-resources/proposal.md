# Proposal

## Why

The current session, deletion and sharing workflows distribute business transitions across action URLs. A versioned resource interface will give clients explicit state and concurrency rules while preserving the safety guarantees already delivered on v1.

## What Changes

- **BREAKING for clients adopting v2.** Replace logout POST with session DELETE, the two move commands with conditional updates to a state resource, and the four grant operations with reads and conditional updates to a sharing resource.
- Implement tea types, tea lists, tea details, saves, timeline queries and corrections using the shared v2 conventions. Preserve the original draft payload, pinned observations, tea references, signed list continuation and history filters.
- Offer an owner trash collection and bounded purge submissions. Share the same transactional guard, deletion identity and receipt records with v1.
- Keep existing public URLs and serve the same allowlisted result to anonymous and signed-in visitors. Maintain corrected v1 alongside v2. Keep the browser on v1 until controls are available.

## Capabilities

### New Capabilities

- `api-resources` defines the v2 operations and their cross-version behavior for every product resource.

### Modified Capabilities

None.

## Impact

**Wave 3 of 5.** Each Django owner in `backend/tea/features/` supplies its v2 views, representations, operations and tests. Retain the single app, common domain services, cookie sessions, CSRF, administration and private readiness. Frontend contract tooling checks generated types and validators against real endpoints. Reuse production stories and design-system components with no visible changes.

**API verification.** Check account session reads and logout, tea-collection types and tea reads, creation and edits, tasting wheel and tea selection and save, history lists and restore and purge, review detail, metadata and state, sharing management and public reads, and shell wheel reads. Compare both versions through the shared client while the default UI uses v1. Follow the [API typing rules](../../../../.agents/skills/tea-taster-api-types/SKILL.md) and [api-types specification](../../../specs/api-types/spec.md). After regeneration and again before completion, require `npm run api:test` and strict `npm run api:verify` for each affected feature against the real candidate. Missing evidence blocks completion.

**Parallel implementation.** Requires `establish-v2-http-contract` with the wheel reads, edge protections and strict versioned contract tests passing. One owner controls routing, migration ordering, schema and `testing/backend/` comparisons. Account and collection endpoints can then proceed independently. Tastings supplies the lock and result interfaces before sharing and trash consume them. That owner also serializes the installed generator, runtime coverage and shared HTTP updates. Pin `add-czech-language` data. Coordinate deployment fixtures with `harden-production-deployment` and `deploy-lightsail-neon`. [Wave 4](../2026-12-27-drive-api-workflows-with-hypermedia/proposal.md) consumes the integrated API only after parity and concurrency checks pass.
