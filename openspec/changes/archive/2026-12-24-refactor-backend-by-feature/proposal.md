# Proposal

## Why

A feature move is incomplete while models, legacy allowances or untested consumers remain. One integration owner must check the final tree and the entire application's behavior.

## What Changes

- Move the ten model definitions and remaining admin classes into their owning features. Retain the `tea` app and all historical migration paths.
- Complete the backend audit, including configuration, entry points, commands, common modules and tests. Remove obsolete imports and all legacy allowances.
- Require strict checks by default. Compare both fresh and populated installations against the original backend.
- Record coverage for every application scenario. Run the entire regression suite and identify any missing evidence.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. All existing application requirements and the backend verification contract remain in force. Both check modes converge when allowances reach zero.

## Impact

**Contract freeze.** Preserve every backend contract, including undocumented runtime behavior. Block the merge on any difference from `4e25840`, including additions. Use the [contract checks](design.md#backend-contract-freeze). Never update the reference to accept a difference.

**Parallel implementation.** Requires `refactor-backend-sharing-and-trash` and its full dependency chain. Start only after the combined lifecycle tests pass. The [design](design.md) defines the merge sequence for all seven changes.

Own model files, registration, final backend cleanup, the transition to strict checks in `testing/backend/`, backend instructions and the architecture reference. Serialize any overlapping configuration or deployment fixture edits with `harden-production-deployment`. Preserve its release restrictions. Read wheel evidence from `extend-selected-wheel-segments` separately from the original scenarios. Only the integrator controls the combined revision and evidence.

The separate `enforce-frontend-architecture` plan can proceed independently. Its frontend owner controls web mounts and frontend sources. Only the integrator combines root `AGENTS.md` and `openspec/config.yaml` edits with `establish-backend-architecture`. Check each branch against the original API before testing both together.

Keep the database schema, API, browser behavior and dependencies unchanged. Report gaps without approving a deployment.
