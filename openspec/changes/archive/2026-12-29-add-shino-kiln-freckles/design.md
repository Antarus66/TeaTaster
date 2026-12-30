# Design

## Context

The [proposal](proposal.md) changes the Shino tower wherever the viewer is authorized to see it. Today `ProfileScene/useStage.ts` uses `usePaintedPetals` for both Shino projections. The gallery calls it separately in `StyleGallery/WheelPreview/WheelPreview.tsx`. The prototype substitutes a surface for one review fixture. Production needs a renderer that accepts the stage’s actual measurements, placement, transitions and inspection state.

### Selected revision

The user selected **H · Kiln freckles** on 29 December 2026. Its stable ID is `tea-views-shino-solid--h` in Tea views → Shino solid. The source checkout is `/Users/Andrii/Code/Pet/tea-taster-shino-warm`, branch `codex/shino-warm-blossom`, based on `835fe30b`. The study is a local working-tree change. The following captures preserve the chosen appearance independently of that branch.

| Reference | What to compare |
| --- | --- |
| [English desktop, 1440 × 900](evidence/desktop-en.png) | Opaque silhouette, six creases, shallow saucer and right-hand inspection panel |
| [Ukrainian phone, 390 × 844](evidence/phone-ua.png) | Fitted artwork above the controls and panel, level numbers, legibility of freckles |
| [Glaze detail](evidence/kiln-freckles.png) | Fine branching cracks, warm firing stains, irregular small dark marks and rust halos |

The retired study in `frontend/stories/ShinoSolidPrototype/` owned `body.ts`, `surface.ts`, `glaze.ts`, `crazing.ts`, `ceramic/ridges.ts`, `ceramic/saucer.ts` and `ceramic/Saucer.module.css` in its folder. Retain the shared [Tieguanyin fixture](../../../../frontend/stories/profile/shino.ts) and gallery tree. The fixture has 7, 8, 7, 8, 7 and 6 outer occurrences. The approved pose uses All, Table, Names off and Infusions on. Its review heading and sample tea are story context only.

## Goals / Non-Goals

- Preserve H’s proportions, material, interaction targets and measured positions across existing contexts. Use the same theme, localized controls and camera.
- Keep the stock design ID, artwork version, wheel publication, scoring, data access, sharing and saving intact. Do not introduce an editable 3D wheel, a new style choice, a separate palette or a second inspection model.
- Keep the 2D Painted Petals and Full wheel renderers. Preserve the existing static history profile and unrelated wheel studies.

## Decisions

### Measurement and geometry

Use `sceneGeometry` in `wheels/rendering/scene.ts` as the sole input for bearings, radii, heights and point identity. It already resolves the pinned Shino tree, defaults an unset score to level four for plotting and compresses long sequences. Preserve the original recorded value for the panel. Keep the live versus review placement from `useStageModel`. Filtering changes emphasis only.

Build a pure Shino-local geometry function over readonly planes. Order a copy of each nonempty contour by bearing around a common seam. Include every measured bearing as a vertex. Interpolate the remaining arc with restrained fluting that vanishes at the measured tips. Join successive contours with curved walls, flaring gently at each measured height. Seal the base and the lobed crown with consistent winding. Maintain positive radius and bound relief for low strengths. No independent glass sheets or dark bands around whole infusions.

A skipped group contributes no ridge. Stretch the neutral wall across its actual interval. Trace links retain the existing consecutive-observation rule. With zero drawable groups show the empty state. With one group use a low closed relief at that group’s height. One or two points on any contour need an inferred return arc with no additional marks. These sparse cases extend the selected example. Avoid normalizing by a zero height or indexing an absent group.

### Glaze, marks and wheel

Use the existing Three.js dependency in a lazy Shino module. A deterministic local fracture texture and surface shading produce branching hairlines, tiny pores, uneven warm whites, iron stains and changing highlights. Keep the clay opaque. Use the same material family and lighting on a separate revolved saucer with a shallow well, rolled lip, curved underside and foot. The first ridge stays visible above the near lip in the reset pose.

Bind one freckle to each measured surface position, keyed by aroma and group. Give it a broken brown center and a diffuse rust edge. Keep decorative specks subordinate. Use local surface coordinates and depth testing so rotation changes the visible marks and highlights without sliding the pattern. Avoid interpolating candidate IDs across triangles. Bound each mark to its local neighborhood and verify very close bearings, including the wrap seam. Keep every occurrence addressable even when two marks visually merge.

Project only the localized published Shino sections onto the curved face. The study clones rendered SVG from the page. Production should share the Shino section drawing and its inputs to produce the decal for both stage and gallery. This avoids dependence on a hidden DOM sibling or a fixed label set. Refresh on publication, language and visible emphasis changes. Suppress the flat background only while the matching 3D base is ready. Reuse shared color tokens for controls and preserve published colors and fonts.

### Staging and inspection

- Reuse the stage frame, standard camera, reversible lift, zoom, reset, arrow keys and pointer handling. Transition from the existing 2D profile to the ceramic during lift. Align measurements throughout, including interruption. Reduced motion goes directly to the destination.
- Keep `ProfileWorkspace`, `ProfileScene` and `ProfilePanel` interfaces stable. Use one draw per pose, independent of plane number. The prototype’s first-plane callback and fixed model cannot handle a missing first infusion. Use the shared projection pass for labels, hints, focus and tracing without painting default dots over the resting freckles.
- Resolve the initial Names setting for Shino 3D only. Keep explicit choices through re-renders, camera resets and locale changes. The generic `initial` in `shared/models/profile/interaction.ts` starts with both controls on. Preserve other views and distinguish a user toggle from an untouched default.
- Resolve visible hits against the surface depth before distance ranking. Keep original panel records for hidden points. A selected trace, cell or infusion can use the existing inspection overlay to identify obscured measurements. Retain separate accessible numbers, the read-only table, touch targets, focus and manual return to All.
- Run the same renderer in the eligible 3D phase of the existing gallery journey with its own fixed example. Cancel on leave, blur, close or motion change. Keep the phone preview still. The catalog’s Shino row and production `organisms-profile-scene--shino-tower` must work independently of the prototype.

### TypeScript and ownership

Keep data flow one way from readonly `Geometry`, `ProfilePoint`, `ProfileState` and the stage frame to a Shino-owned drawing surface. Model unavailable, empty, single and multi-group states explicitly. Use the existing selection union and event dispatch. Handle optional numbers and recorded strengths without assertions that depend on the fixture. Restrict resource creation and disposal to effects. Ignore stale decal loads after a change or unmount and release textures, geometry, material, listeners and renderer on teardown.

| Quality | Decision |
| --- | --- |
| Readability | Separate contour math, material and wheel projection from stage events. Give the point placement tests data-level assertions. |
| Predictability | Use one published geometry and deterministic texture coordinates across camera, labels and language changes. |
| Cohesion | Keep ceramic code, tests and typed examples with Shino. Keep camera and inspection semantics in their existing owners. |
| Coupling | Consume existing drawing and model contracts. Share camera alignment through the projection owner if necessary. Avoid importing another design’s private helpers or Storybook fixtures into production. |

Verify a standalone drawing against H and the geometry cases before connecting stage and gallery. Coordinate the shared files named in [Impact](proposal.md#impact) with the Sea of mist work. The Shino-only module has no dependency on that design.

## Risks / Trade-offs

- **Opaque clay hides rear marks.** Preserve table and keyboard access, test overlapping hits and keep selected occurrences explicit.
- **Large textures and long tastings can slow rotation.** Reuse buffers and textures, bound resolution and sampling, and avoid rebuilding the mesh on hover. Check repeated mount, resize and disposal on phone and desktop.
- **GPU or decal failure can leave a blank scene.** Retain available controls, data and Full wheel. Surface the existing localized unavailable message for a failed projection. Return a failed gallery preview to its still. Test recovery without losing selections.
- **The mockup covers one review.** Verify single, empty, sparse, dense, long, live, saved and shared cases independently. Compare geometry numerically and review material visually across devices.

## Migration Plan

Ship through the normal frontend build. No data migration or catalog republish is required. Rollback restores the prior Shino 3D dispatch, Names default and gallery phase together. Keep the selected story until its permanent replacement is linked, reviewed and verified. The final Apply task removes only the temporary study and its exclusive registration, retaining these captures.
