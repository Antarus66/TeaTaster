# Publish the design system in Storybook

## Why

There is no isolated preview for the production components. Designers and developers need to inspect every variant without signing in or creating tastings.

## What Changes

- Provide local development and static builds with the production theme and bilingual previews.
- Catalog every exported visual component, foundations and an overview matching the design board.
- Exercise states, interactions and accessibility with repeatable fixtures. Require stories for later additions.

## Capabilities

### New Capabilities

- `component-catalog` — Browsable and testable Storybook coverage of the production design system.

### Modified Capabilities

None.

## Impact

Adds frontend Storybook configuration, development dependencies, scripts, stories, tests and usage instructions. The production web application and server routes stay independent of the catalog.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `define-design-tokens` 1.3 (theme and token exports).
- Before section 3 — `build-atomic-components` 2.3 (tested atoms, molecules and layout primitives).
- Primary ownership — .storybook, base examples and initial package changes.
