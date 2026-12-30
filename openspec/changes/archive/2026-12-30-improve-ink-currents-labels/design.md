# Design

## Context

The [proposal](proposal.md) covers the reading problem. In the current Ink currents drawing each subgroup caption at radius 217 shares the width of its four narrow aroma lanes and crosses the brush texture. A larger font on the same short arc would still squeeze long words. The unused length along each current gives each name space while retaining the relationship between the name and its aromas.

### Selected design

The selected design is **A · Flowing labels**, revision 1, story `tea-views-ink-currents-labels--a` at commit `f3775ff6` on `codex/wheel-label-legibility`. Open **Tea views → Wheel catalog → Reading pane → Ink currents → Wheel → Flowing labels**. The prototype uses the real Live tasting fixture with Jasmine, Lemon and Light honey selected in infusion 1.

[Desktop · English · 1440 × 900](references/desktop-en.png) · [Phone · Ukrainian · 390 × 844](references/phone-ua.png) · [Open group · English · 390 × 844](references/dialog-en.png)

![Flowing labels around the illustrated centre with individual aromas at the rim](references/desktop-en.png)

| Compact wheel | Garden flowers with Jasmine selected |
| --- | --- |
| ![Ukrainian subcategory names and selection dots](references/phone-ua.png) | ![Four choices and a focused close control](references/dialog-en.png) |

Explore used the sibling checkout `../tea-taster-wheel-legibility`. The disposable study lived in `frontend/stories/InkLabelsPrototype/`. It owned `InkLabelsPrototype.stories.tsx` including the inline draft, `Bands.tsx`, `Reader.tsx` and `InkLabels.module.css`. The common tasting fixtures and catalog belong to other stories too. The study demonstrated selection and dismissal. The permanent Live tasting story `pages-live-tasting--flowing-labels` now occupies its catalog entry. See the [comparison and retirement record](tasks.md#selection-comparison-and-integration) for the permanent stories, strength editing and read-only inspection.

## Goals / Non-Goals

- Keep names legible at a glance and guide the eye from each subcategory to its own choices. Maintain access by keyboard, touch and pointer.
- Use the resolved artwork, measured diameter and published hierarchy. Preserve the active or saved edition, locale, infusion, original colors and angles.
- Leave TeaRoom inner rings, other artwork, projection geometry, picker permissions and saved data formats alone. Keep the existing behavior on locked previews and unavailable wheels.

## Decisions

### Fit the name to the current

Use the existing Ink currents stream and lane geometry. Derive a band's centre and width from the first and last child positions in the family's painted span. Follow the published order and group colors. The reference has 16 families, 32 groups and 128 aromas. Never key placement to translated names, sample IDs or fixed counts.

Draw a paper backing and translucent subgroup color over the strokes. Set each full name in its localized case in the shared wheel font and ink, using the existing hover weight at rest and strong weight for emphasis. Reverse the text path where needed to read the name upright. Keep the boat medallion, beads and family names clear. Use these reference dimensions in the existing 1000-unit drawing.

| Measured diameter | Band radii | Lettering radii | Nominal size | Aroma access |
| --- | --- | --- | --- | --- |
| Above 620 CSS px | 117–233 | 126–227 | 17.5 units, 14.7 px at 840 | Existing lanes at 234–417, with a fine divider between groups |
| 620 CSS px or less | 117–419 | 160–413 | 34 units, 12.2 px at 358 | Band opens the group, with a dot near radius 406 for any visible pick |

Use the selected revision's fit limits of 116 and 248 units as reference. Check full glyph extents, spacing and direction with the actual wheel font and its fallback. Avoid forcing short names to fill the available space. Verify that long names clear the edges, dots and neighboring text even on emphasis.

### Give compact groups a separate destination

The frontend design system owns this behavior. In `organisms/AromaCircle/categories/presentation.ts`, resolve an explicit dialog destination for the displayed Ink currents Full wheel at a measured positive width up to 620 px. A viewport breakpoint would misclassify wheels in narrow desktop panels. The existing compact list destination would open an unrelated list. Only enable the new presentation for a grouped TeaWheel tree with contiguous subgroups covering all outer aromas exactly once and no inner rings. Keep the current renderer for mixed, incomplete or ambiguous hierarchies. Keep miniature, locked and projected surfaces inert.

Pass the typed presentation through `wheels/rendering/faces.tsx` and `Illustrated` to `wheels/designs/InkCurrents/wheel/Currents/Currents.tsx`. Reuse the published family layout and `Choice` for direct picks. Render a single active set of targets. On wide wheels, use passive names with temporary local hover emphasis. On compact wheels, expose localized focusable bands with a visible focus ring, dialog semantics and an accessible indication of picks. Keep family labels passive. Do not copy the prototype's DOM observer, SVG portal, hidden duplicate targets or draft access.

### Keep editing and inspection with the existing wheel

Use the shared `PaperDialog` next to the wheel with a localized group title and close control. Reuse shared `Button` controls in two columns with at least 44 px of target height, wrapping labels and a scrollable body when needed. Use the existing green treatment, underline and pressed state together. For example, Garden flowers opens Lilac, Rose, Jasmine and Orchid. Selecting Rose leaves the dialog open and Jasmine selected.

Store only the open group identity locally. Resolve labels and visible picks from the current tree and selection on every render. Reuse the typed aroma callback, `Editor` and `useIntensity` for supported hold and keyboard gestures. Keep the editor reachable within the dialog focus boundary. Avoid a trailing toggle after a hold. Continue to support chip removal and untracked sessions. Preview and read-only views retain their permissions. For results show the recorded picks and optional strengths for the selected infusion without edit handlers. All infusions shows the union of picks without inventing an aggregate strength.

Preserve `useWheelTouch` targeting and extend `useWheelFocus` only where needed. Enter, Space, taps and clicks open the same group. Close or Escape returns to the source band. On a threshold crossing, map a focused aroma to its group or restore the last focused aroma, falling back to the first in the group and then the wheel. Dismiss stale dialogs on a tree, artwork or view change without moving focus away from an unrelated control. Language changes refresh the open group in place. Opening a group never starts a draft or records a pick.

### Frontend review

- **Readability.** Keep curve calculations beside the Ink currents renderer and separate from event handling.
- **Predictability.** Derive display and interaction from one presentation decision. Restrict effects to focus and cleanup after reflow.
- **Cohesion.** Keep the dialog, gesture contract and related tests in the design system. Live tasting and review retain data and permissions.
- **Coupling.** Keep the current public component inputs and feature callbacks. Avoid imports from tasting state into shared modules.
- **TypeScript.** Use the existing typed tree, aroma, family and editor contracts. Narrow the category destination union explicitly and handle missing groups before rendering. Keep edit callbacks optional. Review with Frontend Fundamentals first and Google TypeScript Style second.

## Risks / Trade-offs

- Compact mode adds one tap to reach an aroma. The longer bands, pick dots and persistent dialog support scanning and choosing several aromas together.
- Narrow inner tips can send a tap to a neighbor. Check actual text and band edges at phone sizes and test scrolling, cancellation and repeated opening.
- A generic test for the Ink currents style could cover the TeaRoom inner ring or leak into Brush wakes. Verify the resolved tree and surface in both current and pinned editions.
- Native dialog focus or a portaled strength editor could consume the wrong Escape or lose focus on resize. Exercise both layers in browser journeys before retiring the study.

## Migration Plan

Ship through the existing frontend rendering path. No migration or republication is needed. Add permanent typed Aroma circle and page stories, compare with the selected captures and link the verified replacement under the same Ink currents Wheel tab. Keep the temporary study available through that review. Apply removes its four files and exclusive catalog entries only after the replacement passes. Retain the references here. Reverting the frontend presentation restores the previous rendering without changing any saved tasting.
