# Proposal

## Why

The backend shares serializers, ownership rules and test helpers through modules that also serve requests. Moving those files independently would break callers or force several workers to edit the same URL table.

## What Changes

- Extract reusable request validation, owner filtering and signed pagination into `tea/common/`. Separate readiness from project routing.
- Delegate the existing routes to one URL module per feature. Move the two serializers that tastings reuse before their callers diverge.
- Separate shared test data from test cases. Keep browser and deployment fixtures functional throughout the move.
- Record the evidence and import contracts for the parallel feature changes. Keep application models at their current location.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Preserve the requirements of `application-platform`, `account-access`, `tea-collection`, `tasting-storage` and `tasting-history`.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `establish-backend-architecture` with its working command, approved reference, instructions and legacy inventory. Planning completion alone cannot release this dependency.

Own `backend/config/urls.py`, readiness, `backend/tea/urls.py`, feature URL modules, common code, shared serializers, fixture consumers and the import edits in design section 2. Own the test relocation mechanism in `testing/backend/`. Coordinate `testing/deployment/application.py` with `harden-production-deployment` before editing. Leave production policy and staging evidence to that change. Release the accounts, collection and wheels changes together after the combined check.

Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for merge checks, evidence and rollback. Preserve all HTTP, database and UI contracts.
