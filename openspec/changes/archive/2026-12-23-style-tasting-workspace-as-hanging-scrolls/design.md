# Design

## Context

`LiveWorkspace` in `frontend/pages/new-degustation.tsx` controls the viewport grid, one measured wheel, the Details switch and the two panel regions. `Layout` supplies the header outside that grid. The phone stylesheet moves the form and footer into separate grid rows. The current global panel rules also affect other screens. See the [proposal](proposal.md) and [workspace requirements](specs/aroma-tasting-layout/spec.md).

## Approved reference

The user chose **B · Hanging scrolls, revision 1** (`pages-prototypes-paper--b`, export `B` in `Pages/Prototypes/Paper`). These captures show Spring Mist with infusion 2 current, two groups, four stars and the same measurements. They are design references, separate from the regression boards.

| Language | Desktop, 1440 × 900 | Phone, 390 × 844 |
| --- | --- | --- |
| English | [Two hanging scrolls](references/paper-b-r1-en-1440.png) | [Collapsed Details and selections](references/paper-b-r1-en-390.png) |
| Ukrainian | [Two hanging scrolls](references/paper-b-r1-ua-1440.png) | [Wrapped shortcuts and selections](references/paper-b-r1-ua-390.png) |

Source checkout was `/Users/Andrii/Code/Pet/tea-taster` at `f1121fced353618ca3defbf0fca3b4ff4fe71c1d` with local, untracked prototype files. The temporary story is `frontend/stories/PaperPrototype.stories.tsx`. Its exclusive artwork helper is `frontend/stories/PaperPrototypeArt.ts`. Preserve the shared `frontend/stories/LiveFixture.tsx`, `springMist.ts` and their production imports. Only B remains in this review. Its four rendered views matched the attached captures pixel for pixel after pruning. Apply owns final cleanup after production verification.

## Goals / Non-Goals

Match the approved contrast, paper grain and framing with reusable theme variants. Keep all existing actions and layout measurements available to guests and members. The visual scope is the live tasting route including its header. Other routes, dialog interiors, wheel rendering, assignment editing and removal semantics remain independent.

## Decisions

1. **Opt in at the layout boundary.** Give the shared surface a paper treatment and the shared Panel a hanging-scroll variant. Have the live route select the treatment for header and content through Layout, including in LiveFixture. Global body or panel overrides would also reskin saved reviews, account menus and history. Keep page breakpoints, measurements and draft ownership in the feature. Retain the single mounted wheel across switches.
2. **Use local, deterministic materials.** Package a small repeatable transparent tile with faint pulp variation, fine grain and sparse curved fibers over the existing paper and panel colors. Prepare the weave, leaf and two washes as local decorative assets. The prototype generates its texture with a seeded canvas. Preparing the tile once avoids canvas work during rendering and ensures identical offline and first-load appearance. Use semantic roles for material, edges, shadows and shapes. Fall back to the existing readable surfaces if artwork is unavailable. Keep texture behind content and preserve all versioned color inputs.
3. **Anchor each frame to its own panel.** Separate stationary decoration from inner scrolling content. At desktop size keep each 270 px grid track, 14 px outer margin, 16 px gap and 6 px vertical inset. Slim shaded rollers at the top and bottom extend about 8 px past each side of the panel within available clearance. Use muted green diamond weave, light edge shading, square corners and a restrained shadow. A shared bar spanning the grid would cross the wheel. Make all decoration noninteractive and absent from the accessibility tree.
4. **Build the hierarchy from existing components.** Use Heading at the 19 px card size, centered above a small leaf between two fine rules. Keep field labels in the body family, with lightly filled fields, fine outlines and nearly square corners. Keep the rating beside its label, notes above the two-column brewing fields, and Save below a rule. Preserve sign-in, missing tea, inline creation, disabled and pending states. Use a ruled InfusionGroup variant with centered serif headings and centered wrapping ChipList rows. Keep tracking and its editable number above the scrollable tray. Preserve current text and celadon tint, empty guidance, untracked chips and focus after removal. Rely on component slots so chip markup and matrix changes can evolve independently.
5. **Spend only free space on the washes.** A flexible area with zero minimum height shows misty ridges and a muted sun above the member footer, and a valley with birds below the last group. Collapse each independently as real content grows. A fixed illustration behind text could obscure validation or add unwanted scrolling.
6. **Reduce decoration as the layout changes.** Use one frame around the visible region at intermediate sizes, below the wheel in portrait and beside it in landscape. Anchor to the region itself to avoid assuming a second column in portrait. At phone widths use the 44 px paper summary with slim green ends, a 358 px wheel at 390 × 844, and horizontal muted green rules on the active paper tray or expanded form. Omit rollers, weave, full titles and landscapes. Allow localized shortcuts to wrap and preserve the separate bottom action area, disclosure states and touch targets.

## Risks / Trade-offs

- A texture can lower contrast at small sizes. Check both locales at actual scale, including error text, focus rings, disabled controls and the wheel's inner lettering. Keep the grain as faint as the reference.
- Added borders or wrappers can shrink the measured wheel or clip a focused item. Test keyboard navigation, validation, the last chip, rotation and reduced viewport height. Keep the panel frame outside the scrollport and preserve phone grid placement.
- Other changes touch chips, matrix controls and wheel labels. Review those differences independently. The approved screenshots govern the paper, frames and hierarchy. Avoid reverting unrelated behavior to reproduce their fixture.

## Migration Plan

Ship shared variants with permanent typed component stories, followed by the live workspace integration and updated Live tasting and Selections stories. Include a deterministic production story reproducing the approved draft. Compare it to all four captures, verify the affected boards and browser journeys, then remove only the two temporary files after checking references. Keep these screenshots as the durable record. Rollback removes the live opt-in and its corresponding style and reference changes. No stored data migration is needed.
