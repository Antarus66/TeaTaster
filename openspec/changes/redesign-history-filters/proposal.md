# Redesign the history filter editor

## Why

The current popover edits a single criterion per visit. The desktop and phone boards expose all seven fields in one editor so a user can combine and revise them together.

## What Changes

- Show a four-column inline panel on desktop and a dismissible bottom sheet on phones.
- Stage edits until Apply and support clearing, dismissal and accessible focus return.
- Preserve filter semantics, scrolling labels, page reset, historical options and localization.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-history` — Combined filter editing and the applied query bar.

## Impact

Changes the history filter module, shared editor controls, stories and browser filter helpers. Existing query parameters, date bounds and server pagination remain in use.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives), `migrate-frontend-to-design-system` 1.3 (route and view boundaries), `align-ukrainian-tasting-copy` 1.3 (locale keys, formatters and examples).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates).
- Primary ownership — history filter module and browser/filters.js.
