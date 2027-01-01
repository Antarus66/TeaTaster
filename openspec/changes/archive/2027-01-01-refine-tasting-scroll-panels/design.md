# Design

## Context

The [proposal](proposal.md) changes a shared component. The [live layout](specs/aroma-tasting-layout/spec.md) needs Celadon silk on two scrolls. [Saved tasting workspace](../../../specs/tasting-wheel/spec.md#requirement-saved-tasting-workspace) explicitly requires woven bands. The same component also frames the tracing controls in Taste profile and 3D. A global restyle would change all four contexts.

### Selected design

**C · Celadon silk** is the current selection for both live panels. Use the existing `Organisms/Scroll panel/Celadon Silk` appearance with muted green silk rollers and slim brass rings. Compare [the selected desktop study](references/c-en-desktop.png) with the live Hanging scrolls story. The sheet, wheel and compact views stay unchanged.

### Earlier reference for A

**A · Rolled paper, revision 1** of the flat paper study. The user chose the rendered Storybook story `Pages/Prototypes/Scroll materials → A` (`pages-prototypes-scroll-materials--a`). The subtle grain and fine side rules keep the sheet flat. The narrow ivory rolls and short natural wood ends carry the only relief. The wheel remains the focal point.

| Selected render | Desktop · 1440 × 900 | Phone · 390 × 844 | Phone · Details open |
| --- | --- | --- | --- |
| English | [Both panels](references/a-en-desktop.png) | [Selections](references/a-en-phone.png) | [Details](references/a-en-phone-details.jpg) |
| Ukrainian | [Both panels](references/a-ua-desktop.jpg) | [Selections](references/a-ua-phone.jpg) | [Details](references/a-ua-phone-details.jpg) |

The dimensions above are CSS pixels. PNGs are at CSS size. JPEGs are 2× visual references. Use fresh, lossless captures on the same host and scale for pixel checks. The [upper roll](references/rollers/paper-head.webp) and [lower roll](references/rollers/paper-foot.webp) preserve the exact transparent artwork for implementation. Keep these references independent of the runtime bundle.

The source checkout is `/Users/Andrii/Code/Pet/tea-taster` on `main` at `a5e5825a8afd43c554bc2a77b93ca6d785a48779` with local changes. The selected study is untracked. Its only exclusive files under `frontend/stories/ScrollMaterialsPrototype/` are `ScrollMaterialsPrototype.stories.tsx`, `Materials.module.css`, `rollers/paper-head.webp` and `rollers/paper-foot.webp`. Keep them available through comparison, including if Apply uses a different checkout.

The study wraps the real `LiveWorkspace` through the shared `frontend/stories/tasting/LiveFixture.tsx`. It uses the same local Spring Mist draft as `pages-live-tasting--hanging-scrolls`, with Tea Room, infusion 2 of 2 active, 85 °C, 150 ml, 4 g and 30 s. It demonstrates appearance and local interactions. It does not exercise persistence, authentication or every wheel. Its wrapper and global selectors approximate the finish and are disposable.

## Goals / Non-Goals

- **Goals** — Make the [shared finish](specs/atomic-components/spec.md) usable in any bounded scroll, keep the same content area for all appearances and prove the [permanent catalog examples](specs/component-catalog/spec.md) work independently of the study.
- **Non-goals** — Changing the default scroll, ordinary panels, review or projection styling, wheel geometry, grain strength, interaction logic, breakpoints, text or saved data. No user preference, feature flag, animation or new renderer.

## Decisions

### 1. Give the design system one optional property

Extend `ScrollPanelProps` in `frontend/src/design-system/contracts.ts` with `appearance?: 'woven' | 'rolled-paper' | 'pale-bamboo' | 'celadon-silk'`. Omission and explicit `'woven'` give the same result. Keep the existing public export. A single literal union keeps the sheet and both rolls together. Separate sheet and roller switches would permit unreviewed combinations.

The component in `frontend/src/design-system/molecules/scroll/ScrollPanel/` consumes the property and scopes the finish to its own frame. Keep the existing named `Panel variant="scroll"` section, ref, tab order, hidden-title behavior, slots and decorative sibling. Preserve the same mounted controls through finish and compact changes. Neither the underlying `Panel` nor `ScrollSummary` needs a new property.

| Frontend decision | Application |
| --- | --- |
| Readability | Each live call site names the finish. Keep the rendering rules together with the scroll. |
| Predictability | Compact mode takes precedence. Style changes do not replace the section or trigger scrolling, loading state or callbacks. |
| Cohesion | The design system owns the finish, local artwork, CSS, documentation, tests and typed component stories. The feature owns placement and draft behavior. |
| Coupling | The shared component accepts existing slots without knowing about tasting data, routes or wheel types. Callers need no asset paths, markup knowledge or private CSS. |

**TypeScript review.** Reuse the existing props and ref types, including `compact`, `hideTitle`, `tabIndex`, `className`, toolbar, footer, decoration and children. Keep Storybook args typed with `Meta` and `StoryObj`. No new React effect, viewport listener, mutable state, type assertion or asynchronous work is needed.

### 2. Paint the frame without changing layout

Use a local modifier in `ScrollPanel.module.css` beside the existing frame and sheet rules. Reuse positioning from `styles/scroll.module.css`. Scope the finish to noncompact scrolls above 570 px. Keep default selectors intact. The study's `.workspace .panel` overrides would leak page structure into the component.

- Keep the scrolling section's transparent 24 px block borders, 1 px side allocation, insets, gaps and overflow. Clear the woven background, edge shading and box shadow for this finish. Paint a stationary layer behind it, inset by `--tt-space-8` vertically, with 1 px `--tt-color-card-rule` sides, `--tt-paper-texture` and a solid `--tt-color-panel` base. Isolate the frame so this layer stays behind its own content.
- Use the same ruled sheet for A, B and C. B pairs pale bamboo with a narrow sage edge. C uses muted green silk with slim brass rings. Only the two artwork URLs vary. Put the three pairs of local WebPs in `frontend/src/design-system/assets/paper/rollers/`. Use the existing absolutely positioned, pointer-transparent, accessibility-hidden roller span. Paint each image once at its own end, centered at 100% width and 32 CSS px height including transparency. At the reference width the artwork spans 286 px over a 270 px sheet. Retain the 8 px side clearance, reduced to 5 px in the existing intermediate layout. Keep the original lighting in each image and disable the extra shadow filter.
- CSS backgrounds reserve no additional space. A failed layer exposes the remaining layers and readable base without an image icon. Reusing the exact artwork preserves detail more closely than gradient approximations. A static surface needs no Three.js scene or render loop.

### 3. Opt in at both live call sites

After the shared checks pass, set `appearance="celadon-silk"` on `detailsPanel` and the scroll returned by `selectionsPanel` in `frontend/src/features/tasting/components/LiveWorkspace/LiveWorkspace.tsx`. Cover every category destination, guest, member and pending state. Keep `ScrollForm`, `ScrollTray`, tracking, guest sign-in, Save and the decorative hills and valley in their current slots. Leave `Result`, `ReviewSelections` and `ProfilePanel` on the default.

| Layout | Expected result |
| --- | --- |
| At least 1121 px wide and 491 px high | Both panels match. At 1440 × 900 their bounds are (14, 54, 270, 840) and (1156, 54, 270, 840). The 840 px wheel stays centered at (720, 474) below the 48 px header. |
| Other widths above 570 px | Only the active control area shows rolls. Keep the current switch, portrait and landscape positions and independent scrolling. |
| Up to 570 px or explicit compact mode | Suppress the finish artwork and retain green rules. On phones keep the existing summary, hidden panel titles, accessible names and omission of landscapes. At 390 × 844 the collapsed view keeps the 358 px wheel. |

Editing Notes, revealing tea fields or errors, switching infusions, setting intensity and removing chips must keep the wheel fixed at the same layout. The washes yield independently to content. Verify keyboard focus, touch targets, the last chip, member Save, guest sign-in and pending restrictions. Returning from a projection restores the active group.

## Risks / Trade-offs

- **A moving reference** → Both stories use the real workspace. Capture the selected study and the original production example before integration. Compare permanent renders to those frozen images, since two running stories could share the same regression.
- **Clipping or inconsistent spacing** → Compare equal-content frames, focus rings, scroll extents and endpoint clearance at wide, intermediate and compact sizes. Exercise long translated text, overflowing groups, missing backgrounds and resize with unsaved edits.
- **Unrelated visual changes** → Expect live board differences only on 1, 10, 16 and 18 within panel decoration and its former shadows. Review actual diffs on both supported hosts. Protect the wheel, controls, phone boards 12 and 13, reviews 4 and 8 and all other boards. The macOS paper alternates for 1 and 18 depend on whole frames. Reassess them and the Linux wheel checks under the [verification guide](../../../../frontend/verification/README.md) with unchanged tolerances.

## Migration Plan

1. Preserve the comparison evidence. Build and verify the shared component, documentation and permanent `Organisms/Scroll panel` examples first. Compare Woven, Rolled paper, Pale bamboo, Celadon silk and Compact using the same content, including a plain panel alongside.
2. Adopt the finish in both live panels together. Verify `Pages/Live tasting/Hanging scrolls` and the existing Selections examples, compare all reference states and run the combined checks in [tasks.md](tasks.md). Coordinate shared catalog and reference edits as described in the [proposal](proposal.md#impact).
3. During Apply only, after parity and verification, remove the four exclusive study files, retain shared fixtures and the references above, rebuild the catalog and repeat checks. Record any gaps.
4. To roll back, remove both live opt-ins together and restore their corresponding reviewed references. The default remains available without migrating data.
