# Proposal

## Why

A tea can be tasted many times. A reusable private record lets corrections appear consistently in every associated session.

## What Changes

- Provide a dedicated collection page and owner-scoped management API.
- Manage predefined tea types in Django Admin.
- Archive teas while retaining stable references for history.

## Capabilities

### New Capabilities

- `tea-collection` — Personal teas, shared type definitions and archiving.

### Modified Capabilities

None.

## Impact

Django models, admin, collection routes, tea form and selection API.

Depends on [migrate-authentication](../2026-12-20-migrate-authentication/proposal.md). See the [architecture](../../../architecture.md).
