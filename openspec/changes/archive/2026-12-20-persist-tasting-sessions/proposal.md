# Proposal

## Why

Browser drafts need a reliable transition to durable history, including when a catalog changes or a response is lost.

## What Changes

- Require authentication, tea and at least one aroma at Save.
- Collect optional rating, notes and brewing data according to tracking mode.
- Persist one atomic session and restrict subsequent edits to metadata.

## Capabilities

### New Capabilities

- `tasting-storage` — Authenticated explicit save and immutable observations.

### Modified Capabilities

None.

## Impact

Save form, draft handoff, PostgreSQL constraints, DRF write and owner detail APIs.

Depends on [introduce-infusion-tracking](../2026-12-20-introduce-infusion-tracking/proposal.md) and [manage-personal-tea-collection](../2026-12-20-manage-personal-tea-collection/proposal.md). See the [architecture](../../../architecture.md).
