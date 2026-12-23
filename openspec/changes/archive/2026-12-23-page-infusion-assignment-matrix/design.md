# Design

## Context

[Proposal](proposal.md) and [Matrix editor scenarios](specs/infusion-selection/spec.md) define the change. In `frontend/components/Tracking.tsx`, first enable filters out previously assigned picks, Edit infusions includes all selected aromas, and both paths use a tentative copy of the complete assignment map. The current table and global `.matrix` styles assume all 20 columns are mounted. Several browser journeys address the last column directly.

## Approved reference

The user chose **A · Five at a time, revision 1** (`pages-prototypes-assign-infusions--a`). The screenshots show the same six aromas, five visible infusions and active tasting infusion 2.

- [Desktop, 1440 × 900](references/desktop-en.png)
- [Phone, 390 × 844](references/phone-en.png)

Source checkout: `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, HEAD `f1121fced353618ca3defbf0fca3b4ff4fe71c1d`. The untracked, temporary [Storybook example](http://127.0.0.1:6024/?path=/story/pages-prototypes-assign-infusions--a) lives in `frontend/stories/AssignInfusionsPrototype.stories.tsx`. Its sample picks, styles and helpers are inline. There are no exclusive supporting files. Keep the shared `frontend/stories/LiveFixture.tsx` and its data sources. Only A remains in this review. Keep it through comparison and verification, then remove the temporary story as the last Apply task. The linked images remain with this change.

## Goals / Non-Goals

Preserve the relationship between row labels and numbers in a compact dialog. Keep the editor usable with a keyboard, mouse or touch. Limit the change to assignment editing. Tasting navigation, separate chip removal, wheel artwork, draft storage and API contracts remain unchanged.

## Decisions

### Shared controls first

Compose the shared Dialog, title, content, actions, Button, Checkbox, IconButton and Text with the existing theme. Add an opt-in dense checkbox cell to the design system. Its native square face is 18 px across, centered in a label at least 44 × 44 px. Both input and label show a pointer when enabled. Hover tints the cell, Space toggles once and keyboard focus remains visible. Using a label avoids duplicate click handlers and preserves native checkbox semantics.

Give the shared Trash2 icon action a quiet small-glyph variant with a muted 16 px mark centered in its existing 44 px target, a destructive hover color, focus ring and localized tooltip. Preserve other icon defaults. Compose the range strip from four shared buttons with pressed state, a dark green active face and a small dot with accessible text for occupied ranges. Keep reusable presentation in the design system and document each addition. Use semantic tokens and the draft wheel's resolved colors.

### One editor session across four ranges

Keep one tentative map keyed by stable aroma ID, plus a local range offset of 0, 5, 10 or 15. Start a fresh session at 1–5, including when a later tasting infusion is active. Derive the five column numbers and occupied range dots from the editable rows. A range change only updates the offset. Separate per-range drafts would complicate removal and could lose edits on hidden pages.

Use the existing first-enable filter before sorting visible rows by translated label. Preserve previously assigned, hidden entries in the map. Validate each retained aroma against all 20 numbers, show missing assignments inline and in the footer, and keep Confirm disabled while any remain incomplete. Clearing a checkbox removes one occurrence. The trailing trash button deletes the entire aroma key, moves focus to the next or previous removal action and updates the dots. With no editable rows, focus Cancel and describe only the pending removals, since other assignments may be hidden.

Commit the full map with tracking enabled using the existing draft ID and revision safeguard. Keep the current infusion and other draft fields. Cancel, Escape and backdrop dismissal discard the session and restore focus where possible. Use the existing i18n resources for labels, errors, occupancy and action names. The current Ukrainian popup uses «пролив». Follow the existing frontend-compatibility requirement for «настій» in popup copy, including accessible names. Keep unrelated strings outside this change.

### Layout and scrolling

Center a panel up to 568 px wide with at least 12 px of clearance on every side. Put the title and four equal range buttons above the scrolling table. Keep the number header sticky, and place secondary Cancel and primary Confirm below the scroll area. Use a left-aligned name with a 12 px wheel swatch, five aligned checkbox cells, a trailing bin and fine row dividers. At the reference width, short rows are 48 px high.

Reduce inner padding on phones. At 435 px and below, put the wrapping name and swatch on their own line above the five cells and bin. Retain row and column associations and accessible names at every width. Only the rows need vertical scrolling on short screens. Remove the old global matrix rules once unused.

## Risks / Trade-offs

- Hidden ranges make widely separated infusions harder to compare → keep range indicators current and test switching between 1 and 20 with unsaved edits.
- A small bin could obscure its scope → use a localized name such as “Remove Lemon from all infusions” and keep cancellation available.
- Tests that address off-screen columns directly will fail → select 16–20 before accessing 19 or 20 and switch back to verify earlier assignments. Keep keyboard, touch and persistence assertions.

## Migration Plan

Ship shared variants before the dialog in the same frontend change. Add permanent typed control and live tasting stories using local fixtures, including both entry paths, translated layouts, focus, validation, empty and crowded states. Compare them with the approved captures and verify the integrated browser flows. Rollback restores the prior frontend editor without migrating drafts.
