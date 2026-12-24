# Proposal

## Why

The identity module mixes provider adapters, session data and endpoint behavior. These responsibilities have separate tests and different failure paths.

## What Changes

- Move identity endpoints, provider adapters and session representations into `tea/features/accounts/`.
- Preserve callback names, login destinations, session identity, CSRF and role checks.
- Retire `identity.py` after all shared ownership checks use the common policy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `account-access`, `application-platform` and `tasting-drafts`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `prepare-backend-feature-boundaries` with working provider routes, shared owner filtering and reusable OAuth fixtures.

Own `backend/tea/features/accounts/`, `backend/tea/identity.py` and the adapter setting in `backend/config/settings.py`. Serialize that setting with `harden-production-deployment` if the same file changes. Run alongside `refactor-backend-collection` and `refactor-backend-wheels`. Keep model definitions, provider secrets and mock entry points unchanged.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
