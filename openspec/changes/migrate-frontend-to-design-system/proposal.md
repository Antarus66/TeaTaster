# Adopt the design system across the frontend

## Why

The guest, history and collection screens already resemble the desktop boards, while result, Trash and portal controls still have different styles. Users encounter inconsistent actions, typography and spacing across a single tasting journey.

## What Changes

- Migrate shared route shells, overlays and recovery paths, then verify every feature-owned view uses the same components.
- Extract reusable organisms and templates while preserving existing interactions and the printed wheel.
- Remove obsolete visual styles as each consumer moves, and publish each new component in Storybook.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-compatibility` — Consistent controls, themes and responsive presentation across routes and overlays.

## Impact

Affects frontend/pages, components, styles, stories and route tests. The review, phone, tray, filter and card changes own their view implementations in parallel. Django admin and API documentation are outside the browser app.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `define-design-tokens` 2.3 (theme provider in both route branches), `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `redesign-tasting-review` 2.3 (private and public review views), `redesign-mobile-tasting` 2.3 (responsive workspace and save integration), `redesign-history-filters` 2.3 (filter editor and sheet), `refine-history-cards-and-empty-results` 2.3 (history results and member heading), `refine-infusion-selection-states` 2.3 (scrollable selection tray).
- Primary ownership — Layout, Timeline container, route composition, global CSS, session, dialogs and library.
