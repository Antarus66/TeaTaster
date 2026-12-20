# Build the atomic component library

## Context

Timeline and AromaList build different spans with the same pill class. Counter handles temporary numeric input, Metadata has two rating presentations, and Material UI controls appear beside raw buttons. The old UI/Label component does not cover these roles.

Reference in *Tea Taster · Tasting workspace and history (1).html* — board 9 and the variant examples on boards 1, 2, 4 and 19. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Give consumers typed, controlled, separately testable components that render outside route selectors.
- **Outside this change** — Fetching, session decisions, draft writes, translating catalog data and connecting whole screens.

## Decisions

### 1. Layer by responsibility

Use a public export surface in frontend/design-system. Dependencies run from templates and organisms through molecules and atoms to tokens. Keep shared components independent of page imports, API clients and draft hooks. Route containers own network effects. This permits isolation without duplicating markup in a showcase.

| Layer | Initial inventory |
| --- | --- |
| Atoms | Button, IconButton, Link, Text, Heading, Input, Select, Textarea, Checkbox, Avatar, Icon, Star, Divider, Surface, Chip |
| Molecules | FormField, Rating, NumberStepper, FlavorChip, FilterChip, ChipList, InfusionSelector, InfusionGroup, BrewingFields, BrewingSummary, EmptyState, Alert |
| Compositions | Panel, RecordCard, action row, menu and dialog surfaces, responsive list and three-region layout primitives |

Use semantic native elements where possible. Wrap existing Material UI focus traps, dialogs and menus inside this layer to retain focus management. Expose refs, name, form, disabled, busy and ARIA attributes. Route-specific organisms follow during migration.

### 2. Separate selection from presentation

Use a discriminated chip variant. Only live and filter variants accept removal handlers. Use stable IDs plus occurrence numbers for events. Accept a resolved color only for flavor chips. Read-only review chips can sit inside a selectable card without nesting buttons. Distinguish editable and read-only ratings and allow clearing an editable value. Preserve intermediate text while editing a stepper and commit valid 1–20 integers on blur or Enter. General clickable labels would obscure which action fires.

### 3. Budget hit areas in layout

Center compact faces in reserved action areas. Use empty space for expansion only where adjacent targets cannot intersect. Reflow tightly packed controls or provide extra row spacing on touch rather than applying a blanket negative inset. Preserve 6 px visual gaps for passive chips and short desktop rows with sufficient separation. Test hit boxes at edges, focus rings, missing labels and long Ukrainian text. Keep wheel sector geometry separate from surrounding control targets.

## Risks / Trade-offs

- **Nested actions or accidental submits** — Use one focusable element per command and default ordinary buttons to type button. Bind submit explicitly.
- **Visual parity depends on page CSS** — Render controls as standalone test subjects with only the theme and locale.

## Migration Plan

Publish typed contracts independently. Once theme exports are available, release working controls with focused tests at task 2.3 so features can integrate while broader interaction tests run. The catalog change owns core stories. Keep the existing route controllers operational during this transition. Remove unused exports to roll back before migration.
