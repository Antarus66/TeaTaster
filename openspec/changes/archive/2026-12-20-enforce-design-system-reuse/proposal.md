# Enforce design-system reuse and verify the reference screens

## Why

After migration, a local color, font or one-off control can reintroduce visual drift. The team needs a repeatable check that catches those regressions and missing component examples.

## What Changes

- Make design-system boundaries and complete story coverage verifiable from a clean checkout.
- Compare deterministic browser and Storybook states with the 19 reference boards.
- Report actionable failures for styling, visual regressions, accessibility and broken interactions.

## Capabilities

### New Capabilities

- `design-system-verification` — Developer-facing checks for visual consistency, component coverage and reference states.

### Modified Capabilities

None.

## Impact

Extends frontend verification commands, lint configuration, browser fixtures, approved baselines and documentation. No production service, external publishing or hosted testing account is required.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — `add-design-system-storybook` 2.3 (themed previews, story discovery and tooling handoff).
- Before section 3 — `define-design-tokens` 3.3 (token and rendering checks), `build-atomic-components` 3.3 (composition and interaction checks), `add-design-system-storybook` 3.3 (core stories and coverage checks), `migrate-frontend-to-design-system` 3.3 (legacy cleanup and route checks), `redesign-tasting-review` 3.3 (review stories and browser checks), `redesign-mobile-tasting` 3.3 (phone stories and recovery checks), `redesign-history-filters` 3.3 (filter stories and browser checks), `refine-history-cards-and-empty-results` 3.3 (card stories and recovery checks), `refine-infusion-selection-states` 3.3 (density and removal checks), `align-ukrainian-tasting-copy` 3.3 (bilingual integration checks).
- Primary ownership — verification tooling, baselines and final package changes.
