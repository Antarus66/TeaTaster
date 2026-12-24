# Proposal

## Why

Catalog publication, initialization and wheel reads share an implicit contract with tasting history. Moving the catalog currently risks seed lookup and historical color changes.

## What Changes

- Move catalog writes, snapshots, initialization, admin forms and wheel reads into `tea/features/wheels/`.
- Preserve stable IDs, bilingual content, deterministic ordering, revision checks and atomic publication.
- Provide tested helpers for pinned leaves and inherited colors. Retain the current management command and seed files.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `wheel-catalog`, `tasting-wheel`, `tasting-storage` and `tasting-history`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `prepare-backend-feature-boundaries` with stable wheel serialization, routes and shared test fixtures.

Own `backend/tea/features/wheels/`, the old catalog and wheel files, their tests, catalog admin registration, `seed_wheel` and the catalog imports listed in the design. Run alongside `refactor-backend-accounts` and `refactor-backend-collection`. Coordinate the deployment fixture import with `harden-production-deployment`. Keep renderer work with `extend-selected-wheel-segments`.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
