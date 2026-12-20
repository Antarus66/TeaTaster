# Proposal

## Why

A list of selected aromas omits the surrounding choices available at tasting time. The same wheel should support selection and historical review.

## What Changes

- Highlight picks on the current wheel.
- Render the complete original snapshot through the current chart implementation.
- Filter historical highlights by infusion or show their union.

## Capabilities

### New Capabilities

- `tasting-wheel` — Live highlights and read-only historical wheel exploration.

### Modified Capabilities

None.

## Impact

Chart adapter, session details, localized labels and browser interaction tests.

Depends on [persist-tasting-sessions](../2026-12-20-persist-tasting-sessions/proposal.md). See the [architecture](../../../architecture.md).
