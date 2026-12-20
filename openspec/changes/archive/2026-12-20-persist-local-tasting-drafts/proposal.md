# Proposal

## Why

The page loses pickedAromas on unmount. Tasters need to resume one session and preserve its original catalog even across sign-in or a connection loss.

## What Changes

- Capture Start time, version and local identity in a single active draft.
- Autosave locally, resume automatically and prompt before replacement.
- Bind guest work on login and isolate signed-out drafts.

## Capabilities

### New Capabilities

- `tasting-drafts` — Local recovery, guest handoff and offline continuation.

### Modified Capabilities

None.

## Impact

Start action, new-degustation page, account transitions and browser localStorage.

Depends on [migrate-authentication](../2026-12-20-migrate-authentication/proposal.md) and [introduce-versioned-aroma-catalog](../2026-12-20-introduce-versioned-aroma-catalog/proposal.md). See the [architecture](../../../architecture.md).
