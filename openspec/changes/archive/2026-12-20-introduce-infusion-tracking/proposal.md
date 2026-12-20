# Proposal

## Why

The current ID check rejects repeat picks globally. The same aroma can occur in several infusions during one brewing session.

## What Changes

- Add an optional 1–20 selector and a matrix for changing assignments.
- Toggle each occurrence and group localized chips by infusion.
- Recover hidden assignments after disabling and re-enabling tracking.

## Capabilities

### New Capabilities

- `infusion-selection` — Optional numbering, multi-assignment and per-infusion chip behavior.

### Modified Capabilities

None.

## Impact

AromaCircle pick handling, AromaList, local draft schema and viewport controls.

Depends on [persist-local-tasting-drafts](../2026-12-20-persist-local-tasting-drafts/proposal.md). See the [architecture](../../../architecture.md).
