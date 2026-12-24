# Proposal

## Why

Trashing a tasting must invalidate its shared link even when another request issues a link concurrently. Moving both operations together keeps this transaction testable.

## What Changes

- Move link management and public reads to `tea/features/sharing/`. Place deletion, restoration and purge in `tea/features/tastings/trash/`.
- Keep one lock order and one link revocation policy. Preserve consent, anonymous fields, stale revisions and private caching.
- Test the complete lifecycle through the owner API, public API and browser.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `tasting-sharing`, `tasting-history`, `account-access` and `application-platform`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `refactor-backend-tastings` with passing owner queries, summary and group representations, replay tests and consumer imports.

Own `backend/tea/features/sharing/`, `backend/tea/features/tastings/trash/`, `sharing.py`, `trash.py` and `test_sharing.py` under `backend/tea/`. Develop the two packages against the locked-row contract. Integrate both before `refactor-backend-by-feature` changes model discovery. Leave production gateway work to `harden-production-deployment`.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
