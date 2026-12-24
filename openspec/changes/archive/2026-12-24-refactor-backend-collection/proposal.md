# Proposal

## Why

Tea collection endpoints and serializers currently share a file. Tasting submission also depends on the tea representation.

## What Changes

- Move tea type, list, create, detail and archive operations into `tea/features/collection/`.
- Retain the shared inline tea contract and simple DRF generic views.
- Preserve active and archived pages, historical links, edit permissions and private caching.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `tea-collection`, `tasting-storage` and `application-platform`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `prepare-backend-feature-boundaries` with a tested tea serializer, signed pagination, owner filtering and collection routes.

Own `backend/tea/features/collection/`, `backend/tea/teas.py` and `backend/tea/test_teas.py`. Run alongside `refactor-backend-accounts` and `refactor-backend-wheels`. Keep shared pagination, model discovery and admin registration unchanged. The tasting change consumes the same serializer.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
