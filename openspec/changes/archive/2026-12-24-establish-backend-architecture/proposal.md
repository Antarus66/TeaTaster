# Proposal

## Why

Tea Taster has no shared rule for where a backend change belongs. A developer must read one [tasting module (original `tea/tastings.py`)](../../../../backend/tea/features/tastings) to separate validation, history queries and transactional writes.

## What Changes

- Document one Django app with business packages under `backend/tea/features/`. Define each feature, its layers, its dependencies and the exceptions for Django registration.
- Give agents the same instructions from the repository root and the backend directory. Include the rules in OpenSpec planning, implementation and review.
- Define a Python 3.12 style policy based on PEP 8. Use Ruff for formatting, imports, naming, lint and Django checks.
- Provide one local command that checks source boundaries, style, Django configuration, migrations, tests and the OpenAPI contract.
- Record existing violations separately. Reject new violations immediately. Provide a strict mode that accepts no legacy findings.
- Preserve evidence from the original application for the subsequent refactor. Identify which checks still require manual review.

## Capabilities

### New Capabilities

- `backend-architecture-verification` gives contributors a repeatable check for backend placement, dependencies, Python style and compatibility.

### Modified Capabilities

None. All 17 existing specifications retain their requirements.

## Impact

This change owns `AGENTS.md`, `backend/AGENTS.md`, `openspec/architecture.md`, `openspec/config.yaml`, `backend/pyproject.toml` and `testing/backend/`. Ruff is a development dependency. Runtime dependencies, application code, migrations, database records and the UI stay unchanged.

**Parallel implementation.** No other change is a prerequisite. The [design](design.md) defines the common interfaces. After the initial check, five groups can work independently. One integrator owns the command, the baseline and the combined evidence. Each group has separate paths in the [tasks](tasks.md).

`harden-production-deployment` retains control of production settings, deployment tests, Compose and its release evidence. Read those files without edits. Use a separate test environment. `extend-selected-wheel-segments` owns the wheel renderer and its visual checks. Neither change needs a shared edit. Reconcile any concurrent changes to the backend before accepting a new reference revision.

The later `refactor-backend-by-feature` change will move the code, remove legacy violations and check the full application against its specifications. This proposal covers only the harness.
