# Complete history cards and no-match recovery

## Why

The timeline has distinct choice chips but lacks the compact phone composition and recovery actions shown in the update. A one-line no-match message leaves the next step unclear.

## What Changes

- Apply mobile title, Start and card variants without losing Resume or the desktop hierarchy.
- Show a dedicated filtered zero state with Clear all and Start a degustation.
- Demonstrate the relationship between distinct card choices and all saved occurrences.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-history` — Compact history presentation and separate filtered, empty and failed states.

## Impact

Updates the member heading, history results, record and empty-state components, their stories and history tests. Keeps the existing summary payload and detail links.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives), `migrate-frontend-to-design-system` 1.3 (route and view boundaries), `align-ukrainian-tasting-copy` 1.3 (locale keys, formatters and examples).
- Before section 3 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff), `migrate-frontend-to-design-system` 2.3 (shared shell, portals and templates), `redesign-tasting-review` 2.3 (private and public review views), `redesign-history-filters` 2.3 (filter editor and sheet).
- Primary ownership — history results module and member heading.
