# Align Ukrainian tasting language with the design

## Why

The current interface uses «Пролив» where the new Ukrainian screens use «Настій». The new controls also need consistent plural forms, short phone labels and accessible names.

## What Changes

- Apply a single Ukrainian vocabulary across the workspace, review, filters, sharing and guidance.
- Handle Ukrainian count forms, dates and accessible labels in both viewport variants.
- Verify language switching preserves work, open editors and selection identities.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-compatibility` — Consistent Ukrainian terms, plurals and accessible localization across tasting surfaces.

## Impact

Updates frontend/i18n locale resources and formatting, translated stories and language-dependent tests. Existing persisted language keys and versioned flavor names remain intact.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — None.
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates), `redesign-tasting-review` 2.3 (private and public review views), `redesign-mobile-tasting` 2.3 (responsive workspace and save integration), `redesign-history-filters` 2.3 (filter editor and sheet), `refine-history-cards-and-empty-results` 2.3 (history results and member heading), `refine-infusion-selection-states` 2.3 (scrollable selection tray).
- Primary ownership — locale resources, formatting helpers and language tests.
