# Design

## Context

Approved B revision 1, `pages-prototypes-details-spacing--b`, captured from `/Users/Andrii/Code/Pet/tea-taster` at `27605e9` with the temporary story present. See [desktop, 1440 × 900](evidence/desktop.png) and [phone with Details open, 390 × 844](evidence/phone.png).

## Goals / Non-Goals

Match the left member panel in the desktop reference while preserving the existing compact and phone layouts. Tracking, infusion navigation, validation, draft handling and Save retain their current behavior. Guest, wheel, artwork and Selections styles stay outside this change.

## Decisions

1. Reuse the shared form and existing spacing tokens in `frontend/design-system/Scroll.module.css`. At widths ≥1121 px and heights ≥781 px the existing 8 px gap plus `--tt-space-10` margin gives 18 px before the rule. Use `--tt-space-18` after it. Increasing the fieldset gap would spread every field. Keep the 491–780 px height override intact.
2. Scope the footer border override to the wide tasting form from 491 px high. The global `.saveForm footer` rule also reaches other layouts. Preserve footer padding and flow. At 1440 × 900 the checkbox moves from y≈355 to y≈367 and Save stays at y≈762 in the English fixture.
3. Reuse Live tasting / Hanging scrolls with infusion 2, Tracking off, Change infusion, Guest, Inline tea and the phone stories in both locales. Compare permanent stories with the captures before cleanup. The sole temporary file is `frontend/stories/DetailsSpacingPrototype.stories.tsx`. Its sample draft is local. Keep shared LiveFixture and liveDraft.

## Risks / Trade-offs

- Less vertical room for expanded forms → verify scrolling, focus, errors and Save at the height boundary and in Ukrainian.
- Concurrent wheel updates can affect screenshots → compare the left panel independently and review full boards under the verification guide. Explore saw a seven-pixel difference in the right panel of board 16. Investigate separately if it persists.
