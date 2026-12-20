# Proposal

## Why

NextAuth currently owns identity in the browser app. Django needs one trusted identity to authorize data access and ownership of drafts.

## What Changes

- **BREAKING** Replace NextAuth endpoints and sessions with Django OAuth for GitHub, Google and Facebook.
- Provide guest, registered and administrator access with explicit session lookup and sign-out.
- Restrict Django Admin to administrators and allow them to inspect private records.

## Capabilities

### New Capabilities

- `account-access` — Django social sign-in, session identity and administrator permissions.

### Modified Capabilities

None.

## Impact

OAuth registrations and callbacks, session cookies, header controls, Django users and access tests.

Depends on [establish-monorepo-infrastructure](../2026-12-20-establish-monorepo-infrastructure/proposal.md). See the [architecture](../../../architecture.md).
