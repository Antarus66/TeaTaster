# Design

## Context

The [proposal](proposal.md) adds one visual cue to the existing [tasting profile behavior](specs/tasting-profiles/spec.md). `ProfileWorkspace` already synchronizes `ProfileScene` and `ProfilePanel`. A row, selector choice or plotted point selects one aroma across the whole tasting. A cell targets one occurrence. Some wheel designs already draw surfaces between layers for other purposes.

The [wheel architecture](../../../frontend/src/design-system/wheels/README.md) in `d41d9aef` separates the named wheel, its published collection and its drawing. A design can serve many publications. A collection supplies the actual arrangement of selections. A saved tasting keeps its publication even when the current menu changes. The implementation uses this separation throughout.

### Selected Storybook reference

The user selected **A · Fine lines, revision 2**, story `pages-prototypes-aroma-links--a`, export `A` in `Pages/Prototypes/Aroma links`. The chosen view shows Moss in Spring Mist with a break at infusion 4. The following captures preserve the decision independently of the local server.

| Reference | What to compare |
| --- | --- |
| [Desktop, English, 1440 × 900](references/desktop-en.png) | Three Moss segments, measured marks, scene beside the inspection panel |
| [Phone, Ukrainian, 390 × 844](references/phone-ua.png) | Same gap, scene above the panel, reachable zoom controls and localized table |
| [Lemon, two missing infusions](references/lemon.png) | Separate 1–2 and 5–6 segments |
| [All, no active trace](references/all.png) | No fine line on any aroma |

Source checkout during final review was `/Users/Andrii/Code/Pet/tea-taster` on `main` at `c98bfaa5`, with local changes. The temporary study lives in the working tree outside that commit. Its exclusive files under `frontend/stories/AromaLinksPrototype/` are `AromaLinksPrototype.stories.tsx`, `Study.tsx`, `Study.module.css`, `surface.ts` (fixture and surface adapter) and `lines.ts` (line appearance). Keep these until Apply verifies permanent coverage. Preserve shared profile fixtures and the captures above.

## Goals / Non-Goals

- Keep the existing desktop and phone layouts, table scrolling, keyboard controls, touch targets, camera and localized inspection text. Use existing theme values, wheel inks and versioned aroma colors.
- Keep the prototype's title, style picker, initial Moss selection, scope caption, locked reference wheel and extended fixture confined to Storybook. Production starts with its normal selection. Add no switch, new page state, playback, persistence or network request.

## Decisions

### Follow the resolved wheel from the workspace to the stage

| Existing owner | What the trace consumes |
| --- | --- |
| [Publication resolver](../../../frontend/src/shared/models/wheel/publication/edition.ts) and [appearance](../../../frontend/src/design-system/profile/styles/appearance.ts) | Keep the existing validation of edition and revision, including public results with only the wire revision. Use the effective `style` and `face` supplied by the workspace, including supported live overrides and recovery. No second decoder or lookup by menu position, wheel name, stock key or leaf count. |
| [Scene adapters](../../../frontend/src/design-system/wheels/rendering/scene.ts) | Reuse `useStageModel`'s geometry and localized labels. They already account for the complete pinned tree, live versus review placement, Shino angles, family layouts and Citrus pigment. Keep `sceneCamera` and the current frame. |
| [Wheel metadata](../../../frontend/src/design-system/wheels/index.ts) | Read the existing `DesignId` and design metadata. Keep `catalog.ts`, definitions and the public entry free of drawing functions, artwork imports and WebGL dependencies. |
| [Projection painter](../../../frontend/src/design-system/profile/projection/paint.ts) | Accept an optional private trace input from the interactive stage. It carries measured pairs and resolved ink. The painter owns projection and draw order. Other callers omit that input. |

Keep the original publication in the draft and preserve the workspace's selection reset when identity changes. A different tree, drawing or revision invalidates derived points and pigments even when two named wheels share a style. Resolving a translated name, current default or canonical vocabulary alias could silently move a saved mark.

### Derive visibility from the existing selection

Use `data.tracking && state.view === 'tower' && selection.kind === 'aroma'` and draw only on raised frames. In this union, `aroma` already spans all infusions. `all` clears the trace. `cell` has an ID but is scoped to one number, and `group` inspects one infusion. Combining two mutually exclusive selections would suppress every line. The label switch `state.infusions`, working infusion and hover state have no role in this decision.

Derive the trace inside `useStage` from the current model, selection, tracking, view and appearance. Keep hooks unconditional. Preserve the controller's switching, clearing and manual inspection behavior, reduced motion and failure/retry paths. Avoid a separate effect or persisted trace that could go stale on edits.

Keep the eligibility check out of the shared bounds and geometry hooks. The history still and inspector use overhead profiles. The gallery's fixed hover animation can reach full lift with no trace. Neither gets a line or an extra tower load. An interactive catalog scene can exercise the same selection behavior as a review. A custom surface such as the approved study already owns its drawing. Preserve that override without painting a second line, while keeping production Shino's painted petals on the shared path.

### Pair the existing measured observations

Extract the numeric adjacency rule in [Glazed Cup's contract](../../../frontend/src/design-system/wheels/designs/GlazedCup/profile/contract.ts) into a pure helper in `frontend/src/shared/models/profile/geometry/`. Export it through `@/shared/models/profile`. Index measured outer points by actual infusion number and the exact published `ProfilePoint.id`. For each point at n, use its counterpart at n − 1 if present. Return readonly pairs of existing points. Ignore unnumbered points. The shared model has no wheel renderer, React, vocabulary service or Storybook dependency.

Select only pairs for the traced ID. Glazed Cup can decorate the same pairs with its own `active` field for ribbon emphasis. That field also applies in the overview and cannot establish eligibility. Reuse prepared pairs when available. Do not infer adjacency from filtered rows or the presence of a wash. A wash can span planes with different aromas. Preserve the existing level 4 fallback, unscored status and measured coordinates.

### Resolve ink inside the rendering layer

Use a private typed adapter under `frontend/src/design-system/wheels/rendering/` alongside `scene.ts`. Use the resolved artwork from `wheelDesigns[style]` and distinguish the `flowing` face as the [existing face adapters](../../../frontend/src/design-system/wheels/rendering/faces.tsx) do. Check coverage exhaustively against the artwork union. Reuse shared treatments where appropriate and keep specialized colors with their design under `wheels/designs/`. No duplicate publication table, new registration or per-wheel-name branch is required.

Resolve the active leaf's pigment from `sceneLabels`. Supply the stroke with readonly light, edge and center colors. The approved treatments are Shino paper and iron, Lotus folio's muted vein, Ink currents' ink edge, Ripple pools' blue and cream, and Mountain fan's warm crease. Keep the same geometry for the four designs outside the preview, using their existing inks and verifying them in permanent stories.

### Paint the approved line once per pair

Project the two endpoints through `frame.mark` for every frame so rotation, resize, zoom and transitions follow the actual marks. Reuse the current render loop. Restore the canvas state before labels and keep the hit list unchanged.

The reference uses one straight stroke built from three aligned passes. With a unit of `1.28 × max(0.66, frame.scale)`, reserve a radius of three units around the lower mark. Multiply each opacity by `frame.lift²`.

| Pass | Width in units | Opacity |
| --- | ---: | ---: |
| Light outline | 3.4 | 0.74 |
| Dark edge | 1.7 | 0.90 |
| Pigment center | 0.65 | 0.80 |

| Draw path | Where the line belongs |
| --- | --- |
| Shared planes | Draw the segment ending at each upper plane before that surface and its marks. Keep lower marks clear. Preserve the Shino glaze and petals, Ink currents washes, raised Ripple stones, folds, contours and Cloudy Mountains artwork. |
| Citrus | Pass the same eligible pair into the isolated segment mesh. Replace only the optional emphasized tip stroke in `paintSegmentMesh` with the shared fine stroke. Keep the mesh, leaf tips, perimeter and overview surface, including layers without a common aroma. |
| Glazed Cup | Only the resolved `flowing` face uses the glazed path. Draw after `paintBase` and before `paintPearls`. Preserve the existing ribbons, reflective edges, WebGL loader, disposal and recovery. The original 144-aroma Minimalist shares the `minimalist` style but uses the ordinary projection and its own ink. |

### Ownership and TypeScript review

| Quality | Decision |
| --- | --- |
| Readability | Use a named eligibility check and test it separately from drawing. |
| Predictability | Narrow the selection union explicitly. Return no pairs for ineligible data. Use readonly point references and typed wheel inks. |
| Cohesion | The profile model pairs observations, the rendering adapter resolves design inks, and the shared projection paints them. |
| Coupling | Keep public workspace, scene, panel, state and controller contracts intact. No feature or shared model imports study code or a wheel's private implementation. Use the existing narrow metadata entry. |

Verify pairing first, then the private trace input, ink resolution and shared painter. One owner integrates common projection, stage, adapter and story changes. Coordinate shared files as described in the [proposal](proposal.md). Wheel-specific changes in disjoint folders can then proceed independently. Keep the seven-file limit. The `ProfileScene` folder is already full.

## Risks / Trade-offs

- A trace can look continuous across missing data. Compare actual number pairs for Moss, Lemon and isolated Coffee, including sparse data ending at 20.
- Fine strokes can disappear under artwork or double an existing path. Compare the chosen captures and dedicated renderers at multiple camera angles and sizes. Verify one logical segment per pair and zero residual lines after clearing.
- A stock-only fixture can hide collection mistakes. Exercise all registered designs, plus Lotus folio, Ink currents, Ripple pools and Mountain fan on both `TeaWheel` and `TeaRoom`. Use real compatible sample trees. Compare named, historical and revision-only public results against their own pinned marks. Preserve the catalog's one row per design and its archived destinations.
- The prototype covers five designs and a review layout. Add typed production stories for `ProfileScene`, `ProfileWorkspace`, styled projections, live tasting, owner review and authorized sharing. Check English and Ukrainian on desktop and phone plus Czech layout, accessible inspection, reduced motion and unavailable 3D. Verify through the gateway before retiring the study.

## Migration Plan

Ship the verified frontend with the existing data and access contracts. Roll back the drawing change and its private inputs together if needed. No stored records, wheel versions or server configuration need migration.
