# Design

## Context

The [proposal](proposal.md) extends the Cloudy Mountains design already in the [wheel registry](../../../frontend/src/design-system/wheels/README.md). The frontend at `d41d9aef` separates a named publication from its rendering contract. The original study predates that split. No migration is pending.

The live and review stage and the gallery preview already share `wheels/rendering/scene.ts` and `profile/projection/paint.ts`. Cloudy Mountains still uses the standard camera and generic folded contours there. Register B’s camera and replace just that design’s contour pass. Keep the existing disk, interaction and publication resolution.

### Selected design

The user chose **B · Sea of mist, revision 1** for both projections. The reviewed story [`pages-prototypes-cloud-studies--b`](http://127.0.0.1:6024/?path=/story/pages-prototypes-cloud-studies--b) kept its ID when it moved from `Pages/Prototypes/Cloud studies` to `Tea views/Cloud studies`. Open export `B` there. These captures preserve that decision independently of the running catalog.

| Reference | What to compare |
| --- | --- |
| [Desktop, English, 1440 × 900](references/desktop-en.png) | One scalloped bank around visible hills. Compare the curled tips, blue-green washes, lightly outlined points and six distinct clouds above the tilted rim. |
| [Phone, Ukrainian, 390 × 844 viewport, full page](references/phone-ua.png) | Legible silhouettes, centered drawing, separated levels, unclipped translated names and reachable controls at phone width. |
| [Rotated 3D, English](references/rotated-en.png) | Orbit and tilt reveal the upper surfaces, overlapping lobes, shaded recesses and curling tails. Check the tilted wheel against the level anchors. |
| [Changed picks, English](references/edited-en.png) | Jasmine recedes, Coffee grows from the roast sector and Moss extends toward the rim. Compare both drawings to the original at the same camera pose. |

The study draws on the curling outlines in the [Dunhuang cloud diagrams, Figure 5](https://idp.bl.uk/blog/a-silk-road-oasis-ancient-dunhuang-and-its-timeless-links-to-modern-southeast-asia/). Retain the original illustration work from B and the existing Morning mist painting. No manuscript scan or new remote asset is needed.

Source checkout at selection was `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, base `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602`. The prototype is local and untracked. The commit alone cannot restore it. Keep the following files together in the original checkout until comparison and verification finish.

- Entry under `frontend/stories/CloudStudiesPrototype/` is `CloudStudiesPrototype.stories.tsx`.
- Exclusive dependencies there are `Studio.tsx`, `Studio.module.css`, `ScoreTable.tsx`, `Plate.tsx`, `model.ts`, `art/ink.ts`, `art/clouds.ts` and `art/render.ts`.
- Keep the shared `frontend/stories/profile/glazedCup.ts`, production `WheelPreview/spring.ts`, wheel assets and all independent prototypes. Only the selected study remains in this review. Its eventual removal belongs to the final Apply task.

## Goals / Non-Goals

**Goals.** Match the selected drawings in the [profile requirements](specs/tasting-profiles/spec.md) and [gallery preview](specs/tasting-styles/spec.md). Keep one set of measured points, one camera basis and one inspection model. Ensure changing actual picks changes the illustrated shapes even if the outermost reading stays the same.

**Non-goals.** The desktop comparison places two drawings beside a sample editor. On the phone they stack above that editor. These arrangements let the reviewer compare artwork. Preserve production’s Full wheel, Taste profile and Taste evolution 3D tabs, one active view, workspace header, existing responsive panel and live guidance. Exclude Compare, the letter seal, prototype text, editable score selectors and sample reset from the app. Preserve all wheel identities, appearance overrides, localized data, permissions and persistence.

## Decisions

### 1. Extend the registered design and prepare observations once

**Ownership.** Add `profile/` beside `wheel/` in [CloudyMountains](../../../frontend/src/design-system/wheels/designs/CloudyMountains/definition.ts). Keep the shared cloud inputs, illustration palette, plan and volume helpers and their tests there. Split plan and volume into subdirectories as needed for the seven-file limit. Keep the `@/design-system/wheels` registry lightweight. Its metadata must remain importable without loading painters, React, canvas resources or stories. Leave the existing face adapters, landscape and wheel interaction unchanged.

**Resolution.** Use `resolveDrawing` and `familyDrawing` from `@/shared/models/wheel` through the existing appearance and gallery paths. Preserve the `cloudy-mountains` style, artwork and preview keys, TeaWheel composition, free tier, revision 4, artwork version 1 and all three views. Keep standard geometry and published pigments.

- A modern named edition can have a different name, key and publication ID. Resolve the validated style, composition, tier and artwork version with the revision when supplied. Preserve options without a revision, supported legacy descriptors and anonymous revision-only reads. Unknown or inconsistent contracts stay unavailable.
- Use each publication’s pinned tree, labels, colors and picks. Never infer the drawing from a name, leaf count, composition or shared vocabulary. Never cache observations by design ID alone. Another design using the same collection keeps its own artwork.
- Tasting owns draft edits. Review and sharing supply the permitted result. A public view must work without session or draft providers. Keep `ProfileWorkspace`, `ProfileScene`, `ProfilePanel` and `WheelPreview` public inputs stable.

**Scene inputs.** Reuse [sceneGeometry, sceneLabels and sceneCamera](../../../frontend/src/design-system/wheels/rendering/scene.ts). The stage’s `useStageModel` supplies live or review placement. The gallery supplies its fixed sample. Build the following readonly groups from the resulting `Geometry`, localized labels and `Selection`.

- Group references to each `ProfilePoint` by aroma for the plan and by original plane for the tower. Preserve optional number, recorded strength, effective level, detailed angle, radius and position. Use the profile model’s radius for scores. The design radius of 494 belongs to the Full wheel.
- Place the entire permitted model before filtering. Infusion one lies on the wheel. Heights use the actual number minus one times the existing step. Untracked data keeps its unnumbered placement, `wheel` for live and `raised` for review. Only picked, unscored outer notes use the existing level-four fallback.
- All uses all observations. A group isolates its plan and emphasizes its tower level with the others subdued. An aroma traces its occurrences. A cell focuses one occurrence. Keep distinct table entries for coincident points. Empty and inner-only selections add no geometry. Decorative curls never create observations or hit targets.

### 2. Draw one continuous bank from above

Sort the strongest visible point of each aroma in angular order, closing the final gap across zero. Draw a smooth inward return between neighboring bearings, add small scallops to the edge, then layer fine double contours and tapering curls. Leave the central wash thin enough to see the landscape. A lone aroma forms an isolated plume. Skip empty banks. Avoid overlaying a separate opaque shape for each infusion, which would bury the center and repeated points.

Use B’s crest scale as the reference in model units, `9 + 2.25 × strongest level + 0.31 × sum of visible levels`. This changes the breadth and ornament while the measured anchor stays on its exact radius. Fit decoration within the available rim and avoid covering names at high density. Preserve the five guides, pinned colors and separate measured dots. Keep B’s illustration pigments local to the shared drawing and use semantic tokens for interface text, controls, paper and focus.

### 3. Give each infusion thickness and a changing silhouette

After reviewing B in production, the user requested one solid body per infusion without loops, holes or lines of cloud. This refinement supersedes the spiral tails in the original 3D captures. Keep the 2D crests. Build each 3D bank from overlapping rounded volumes that all contain the center of the original plane. Orient their long axes toward the readings. Let the score determine reach and thickness, and form broad scallops around the rim. Limit vertical extent relative to the actual step for long tastings so an absent level stays open. Do not shift the underlying points or fuse different infusions into a continuous column.

Use the selected study’s orthographic projection with ray–ellipsoid intersections and a depth buffer for the visible surface. Smooth local joins, shade from surface normals, apply a subtle paper grain and outline the outer silhouette. Carry the overhead drawing’s scallops, open ink curls and pale highlights over the visible surface. Anchor them in the infusion’s coordinates. Preserve continuous shading beneath the brushwork. The paint cannot cut holes in a cloud, span different infusions or form detached geometry. A second 3D engine would duplicate the projection and add a dependency. Render the relief into a bounded offscreen buffer and composite it under the common markers, so the transparent center, disk and overlays survive. Retain the ability to inspect hidden observations through the panel.

Use the production projection’s basis, scale, center, lift, wheel matrix and marker transform for every pass. Reuse prepared solids during orbit. Coalesce redraws, bound and reuse buffers, reduce sampling during motion and restore detail at rest. Stop drawing when settled. Scope relief resources to the lifted scene and eligible active previews. Invalidate stale work on edit, resize, failure, publication change or exit.

### 4. Integrate once across the scene, preview and stills

**Camera.** Add a `mist` preset to the `Design.camera` union in `wheels/types.ts`. Select it only in `CloudyMountains/definition.ts`. Map it in `wheels/rendering/scene.ts` to B’s home pose (azimuth −0.81, tilt 0.235 radians, zoom 1). Use `sceneCamera` for entry, reset and the gallery. Preserve standard, Citrus and both Glazed Cup camera paths. Keep camera choices out of feature components.

**Drawing.** In [the shared painter](../../../frontend/src/design-system/profile/projection/paint.ts), remove Cloudy Mountains from generic contours and dispatch its design-owned painter once per frame before generic grids, washes and folds. The per-plane `ProfileSurface` callback cannot merge crests across infusions or resolve occlusion across the full scene. Pass the whole model to the cloud painter. Use `frame.project` and `frame.mark` for alignment. Return to the common `drawPoints` and `drawAnnotations` passes with one ordered `Mark[]` for `hitTest`. Use the point styling hook for B’s outlines. Keep a single accessible canvas, level controls, hints, camera reset, independent Names and Infusions toggles and localized Table and Infusions panels.

**Motion and recovery.** Drive the transition with `frame.unfold` and `frame.lift`. Fade the overhead bank into rising volumes and reverse from the current pose. Reduced motion goes straight to the requested pose. Keep the plan usable without loading the volume code. Load the relief only on a tower request or an eligible moving preview. Ignore late completions after cancellation and release per-view resources. In `ProfileScene` and `useStage`, separate tower-only failure and retry from the Glazed Cup `flowing` loader. Cloud failures must reach localized tower recovery without starting Glazed Cup’s WebGL layer or disabling the entire projection. Preserve selection, the panel, Full wheel and plan. Retry with the current tree and picks. Preserve the unavailable state for a missing publication.

**Gallery.** Keep `StyleGallery`’s existing preview, family and composition mapping. In `WheelPreview/journey.ts` the state stays at `view: 'profile'` even at the top of the lift. The shared painter must follow the projected frame in both directions. Keep the six-infusion `spring.ts` sample isolated from draft and account data. On failure, leave, close or loss of motion eligibility, stop the clock and restore the stationary wheel. Touch and keyboard retain the existing selection controls.

**History.** Coordinate with `add-tasting-history-profiles` where present. Use the complete saved tree it reconstructs, including unpicked leaves that determine the bearings. Its deferred `ProfilePreview/Still.tsx` draws All through the shared flat pass and `ProfileDisk`. Keep that path free of tower initialization. Its inspector reuses `ProfileScene` in review mode with optional group isolation. Leave history fetching, data and UI to its owner.

**Tracing.** Serialize shared painter and story edits with `trace-consecutive-aromas-in-3d`. That change owns any trace lines and their adjacency rules. Preserve its pass behind the points when integrated, with no cloud-generated links across missing levels.

### 5. Verify the selected shape independently of the workspace

Use the existing typed `ProfileScene` story harness with `cupSamples.reference` for the six-infusion, 39-observation comparison. Keep the existing 32-point Cloudy Mountains checks and the gallery’s own fixed fixture. Substituting either for the approved reference would change the silhouette. For the 44-point edited reference keep all other rows unchanged and use these effective strengths. A dash means no pick.

| Aroma | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Jasmine | 3 | 2 | 1 | 2 | — | — |
| Coffee | 4 | 5 | 5 | 4 | 3 | 2 |
| Moss | 2 | 3 | 2 | 4 | 5 | 5 |

Keep permanent typed profile and tower stories beside the production scene and update affected live, owner, shared and hover compositions. Preserve `organisms-profile-scene--cloudy-mountains-profile` and `organisms-profile-scene--cloudy-mountains-tower`. Compare the four captures at equivalent framing with production controls. For the rotated capture turn Names off while leaving levels visible. Also test both controls on by default. Check English and Ukrainian on desktop and phone, Czech labels, compact controls, keyboard and touch, empty and dense states, gaps, reduced motion and failure recovery.

**Permanent catalog.** The current Cloudy Mountains row in [editions.ts](../../../frontend/stories/wheelCatalog/data/editions.ts) shows static prints in `pages-wheel-catalog--reading-pane`. Enable its existing `interactive` option so [Scene.tsx](../../../frontend/stories/wheelCatalog/Scene.tsx) shows the locked wheel and real projections with `editionSample('cloudy-mountains')` and the 39-point fixture. Keep the single row, the live and review links and existing story destinations. Preserve all three original JPEGs and their pinned digests in `.storybook/wheels/originals.json`. Keep the old prints accessible from the Storybook guide. Permanent examples must work independently of the temporary study.

### Frontend review

- **Readability.** Name the observations, crests and billows separately so an ornamental edge cannot be mistaken for a score.
- **Predictability.** Identical pinned points and selection produce identical geometry. Camera and language changes affect presentation alone.
- **Cohesion.** Keep both painters, illustration pigments and their tests together. Keep shared projection, controls and interaction in their existing owners.
- **Coupling.** The renderer receives prepared inputs and has no feature, transport, fixture or Storybook dependency.
- **TypeScript.** Use explicit readonly drawing inputs, discriminated selections, guarded optional values, absolute imports and typed story metadata. Keep side effects in the scene and preview lifecycle. Avoid unchecked assertions, global mutable caches and duplicate profile types.

## Risks / Trade-offs

- Dense clouds can obscure points → keep markers and focused annotations legible, retain panel inspection and test sparse and twenty-infusion cases.
- A software depth pass can stall phone gestures → measure orbit and settling on desktop and phone with the reference and dense cases. Compare frame times and memory across repeated entry and exit. Check idle and canceled previews stop drawing.
- Shared stage changes can bypass the flat still or draw markers twice → test the shared pass through the stage, gallery and available history consumers. Coordinate overlapping edits with the owners in the proposal.
- The previous guest gateway run saw three choices while the existing journey expects four → use a controlled local fixture with Tea Room enabled for that journey. Exercise the three-choice configuration separately and record any remaining gap without weakening assertions.

## Migration Plan

Ship the two drawings together through the existing frontend build after verification. No data migration or catalog republish is needed. A rollback restores the standard camera, contour dispatch, preview and static catalog row together while preserving stored observations and original prints. Deployment remains outside this change.
