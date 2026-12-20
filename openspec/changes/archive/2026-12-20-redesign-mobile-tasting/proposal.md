# Adapt live tasting to the phone boards

## Why

Phones currently switch panels below the wheel and hide Save when picks are visible. The new English and Ukrainian phone boards put the tea summary first and keep the main action in reach.

## What Changes

- Place an expandable Details summary above the wheel and reserve a footer below the scrollable choices.
- Add compact numbered infusion controls, collapsible inactive groups and a visible current group.
- Preserve optional tracking, guest sign-in, explicit submission and recovery across layout changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` — Phone layout, expansion, scroll containment and rotation.
- `infusion-selection` — Mobile navigation with direct access to numbers and the matrix.
- `tasting-storage` — A shared phone save action and validation handoff.

## Impact

Affects new-degustation, Tracking, Counter, Save, group disclosure state, stories and responsive tests. The draft schema and save endpoint stay compatible.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives), `migrate-frontend-to-design-system` 1.3 (route and view boundaries), `refine-infusion-selection-states` 1.3 (temporary group projection), `align-ukrainian-tasting-copy` 1.3 (locale keys, formatters and examples).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates), `refine-infusion-selection-states` 2.3 (scrollable selection tray).
- Primary ownership — new-degustation, Tracking, Counter and Save presentation.
