# Redesign saved tasting review

## Why

The result currently puts a wheel between plain buttons and a list of labels. The updated boards let a viewer compare infusions while seeing the tea, brewing values and highlighted wheel together.

## What Changes

- Compose one responsive review workspace for owner and public routes.
- Show All infusions and individual selectable cards with read-only chips, repeat information and measurement summaries.
- Synchronize the left panel and historical wheel with the selection, preserving owner actions and public isolation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` — Historical review layout, selection and brewing display.
- `tasting-history` — Owner actions and metadata corrections in the review workspace.
- `tasting-sharing` — Public access to the same review without private controls or requests.

## Impact

Changes Result, ReviewWheel, private detail and shared result routes, stories and review, history and sharing tests. Existing saved groups and pinned wheels supply all data.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives), `migrate-frontend-to-design-system` 1.3 (route and view boundaries), `align-ukrainian-tasting-copy` 1.3 (locale keys, formatters and examples).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates).
- Primary ownership — Result, ReviewWheel, detail and share routes.
