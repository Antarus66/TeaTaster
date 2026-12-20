# Complete empty and crowded infusion states

## Why

The selection list renders only recorded numbers, leaving the current empty infusion invisible. Long groups also need a verified scroll boundary beside the wheel.

## What Changes

- Show an instructional placeholder for an empty current number without creating a recorded group.
- Keep controls and the wheel fixed while selection groups scroll, including the six-group reference.
- Retain localized counts, active emphasis, occurrence removal and reversible tracking.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `infusion-selection` — Empty current infusion guidance and dense grouped selections.

## Impact

Changes AromaList, selection view models, panel presentation, stories and tracking tests. Stored assignments and brewing submission rules remain unchanged.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives), `migrate-frontend-to-design-system` 1.3 (route and view boundaries), `align-ukrainian-tasting-copy` 1.3 (locale keys, formatters and examples).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates).
- Primary ownership — groups projection, AromaList and tray.
