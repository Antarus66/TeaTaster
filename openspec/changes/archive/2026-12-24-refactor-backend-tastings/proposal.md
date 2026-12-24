# Proposal

## Why

The tasting endpoint handles validation, history queries, transaction ordering and persistence. A routine extraction could change retry behavior or historical results.

## What Changes

- Separate request parsing, observation rules, transactional services, history queries, responses and routing in `tea/features/tastings/`.
- Retain replay ordering, the original receipt, immutable observations and atomic metadata corrections.
- Move the tests with their behavior. Supply stable read interfaces to sharing and trash.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `tasting-storage`, `tasting-history`, `tasting-drafts`, `infusion-selection` and `tasting-sharing`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires the combined revision of `refactor-backend-accounts`, `refactor-backend-collection` and `refactor-backend-wheels`. Check session ownership, inline tea validation and pinned snapshot helpers together first.

Own `backend/tea/features/tastings/`, `tastings.py`, `test_tastings.py`, `test_history.py` and the import transition in `sharing.py` and `trash.py` under `backend/tea/`. Release those last two files to `refactor-backend-sharing-and-trash` only after consumer tests pass.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
