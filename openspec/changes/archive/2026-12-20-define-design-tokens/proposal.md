# Define the Tea Taster visual foundations

## Why

The design board names a common paper, ink and celadon palette. Hardcoded values in globals.css, Material UI overrides and SVG styles currently make a single theme adjustment difficult.

## What Changes

- Publish semantic color, type, spacing, shape, elevation, sizing and interaction tokens for the browser UI.
- Supply one theme to CSS, React, portals and the future component catalog.
- Keep the printed wheel typography separate and allow historical flavor colors to follow the saved catalog.

## Capabilities

### New Capabilities

- `design-tokens` — Shared visual values and their runtime resolution.

### Modified Capabilities

None.

## Impact

Introduces frontend/design-system foundations and theme integration in pages/_app.tsx, including public results. Existing selectors can migrate in stages. No catalog edits or new font downloads.

## Implementation order

Start section 1 independently. The following prerequisites apply only at the named integration points. Use completed tasks and available, tested outputs as evidence. Planning status alone is insufficient.

- Before section 2 — None.
- Before section 3 — None.
- Primary ownership — tokens, theme and _app.tsx.

### Parallel implementation map

All rows can start together. Read each cell as a change ID and its required task, for example T1.3 means task 1.3 in the tokens change. A dash means no external dependency. Complete local sections in order. Other work need not wait for final verification.

| ID | Change | Independent first output | Before section 2 | Before section 3 |
| --- | --- | --- | --- | --- |
| T | `define-design-tokens` | Theme and token exports | - | - |
| A | `build-atomic-components` | Public component contracts | T1.3 | - |
| C | `add-design-system-storybook` | Storybook setup and scripts | T1.3 | A2.3 |
| M | `migrate-frontend-to-design-system` | Route and view boundaries | T2.3, A2.3 | C2.3, R2.3, P2.3, F2.3, H2.3, S2.3 |
| R | `redesign-tasting-review` | Review selection model | A2.3, M1.3, U1.3 | C2.3, M2.3 |
| P | `redesign-mobile-tasting` | Phone state and sizing model | A2.3, M1.3, S1.3, U1.3 | C2.3, M2.3, S2.3 |
| F | `redesign-history-filters` | Staged filter model | A2.3, M1.3, U1.3 | C2.3, M2.3 |
| H | `refine-history-cards-and-empty-results` | Card and recovery fixtures | A2.3, M1.3, U1.3 | C2.3, M2.3, R2.3, F2.3 |
| S | `refine-infusion-selection-states` | Temporary group projection | A2.3, M1.3, U1.3 | C2.3, M2.3 |
| U | `align-ukrainian-tasting-copy` | Locale keys, formatters and examples | - | C2.3, M2.3, R2.3, P2.3, F2.3, H2.3, S2.3 |
| V | `enforce-design-system-reuse` | Verification rules and board inventory | C2.3 | T3.3, A3.3, C3.3, M3.3, R3.3, P3.3, F3.3, H3.3, S3.3, U3.3 |
