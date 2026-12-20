# Proposal

## Why

AromaTree currently generates new UUIDs for JSON nodes. Stable identities and complete snapshots let old sessions survive changes to names, structure and availability.

## What Changes

- Seed the first wheel from existing data and both translations.
- Allow administrators to edit and immediately publish the hierarchy, order, colors and availability.
- Supply complete immutable versions and stable IDs to the wheel and chips.

## Capabilities

### New Capabilities

- `wheel-catalog` — Bilingual wheel administration, immediate publication and historical snapshots.

### Modified Capabilities

None.

## Impact

Django Admin, PostgreSQL, read API, aroma schema, translations, AromaTree and selection components.

Depends on [migrate-authentication](../2026-12-20-migrate-authentication/proposal.md). See the [architecture](../../../architecture.md).
