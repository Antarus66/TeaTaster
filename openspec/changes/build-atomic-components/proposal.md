# Build the atomic component library

## Why

Live chips, history labels, form fields and actions repeat markup and depend on where they are rendered. A reusable library must preserve their distinct behavior inside any page or overlay.

## What Changes

- Provide typed atoms and controlled molecules, including accessible fields, ratings, infusion tools and chip variants.
- Compose layout primitives, panels, menus and record views from these building blocks.
- Expose predictable states for tests and the Storybook change.

## Capabilities

### New Capabilities

- `atomic-components` — Composable, accessible visual controls and their behavioral variants.

### Modified Capabilities

None.

## Impact

Adds frontend/design-system component exports, scoped styles, Material UI adapters and component tests. Pages adopt them in a subsequent change.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `define-design-tokens` 1.3 (theme and token exports).
- Before section 3 — None.
- Primary ownership — core library exports and unit tests.
