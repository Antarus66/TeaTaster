# Design

## Context

The [proposal](proposal.md) changes the two inspection views in the existing design system. The [behavior contract](specs/tasting-profiles/spec.md) adds to the shared projection requirements. Live tasting, owner review and public review already supply the pinned model to `ProfileWorkspace`. The current scene computes Flowing hues geometry, but its final painter receives only the style. Both the current and historical publications reach the same faceted drawing.

## Selected design

Both selections are **C, revision 1**. The captures use the same local Spring Mist tasting with All selected. They document the visual choices. Existing product behavior governs input, vocabulary and access.

| View | Storybook reference | English desktop, 1440 × 900 | Ukrainian phone, 390 × 844 |
| --- | --- | --- | --- |
| Taste profile | [C · Pearl trails](http://127.0.0.1:6024/?path=/story/pages-prototypes-glazed-cup--c) | [Top view](preview/pearl-trails-desktop-en.png) | [Top view](preview/pearl-trails-phone-ua.png) |
| Taste evolution 3D | [C · Glaze ribbons · 3D](http://127.0.0.1:6024/?path=/story/pages-prototypes-glazed-cup--c-tower) | [Lifted view](preview/glaze-ribbons-desktop-en.png) | [Lifted view](preview/glaze-ribbons-phone-ua.png) |

**Pearl trails.** Retain the muted family ring, fine white divisions and radial aroma names. Light catches the lip of a shallow ivory well. Each selected color pools under its outermost visible pearl, feathers inward and curls into the small common swirl. Preserve translucent overlap, fine grain and quiet reflections. Keep the colored pearls crisp with a pinpoint highlight, thin light rim and dark outline. The center has no spokes or hard facets.

**Glaze ribbons.** Tilt that same rim and well beneath the observations. Lift the pearls into softly translucent, twisting strips that broaden between points and taper toward the ends. A thin pale edge catches light as the camera moves. Keep the open space between disconnected observations, leader lines to exterior names, and a separate rail of numbered controls.

**Layout and states.** On desktop, keep the centered header tabs, scene at left, controls beneath it and scroll panel at right. On phone, keep the second header row, fitted scene, control strip and panel below. Preserve full labels at 320 px, independent panel scrolling and sufficient space for localized names and up to 20 levels. Keep zoom and reset in both views, with drag, keyboard orbit, Names and Infusions in 3D. A trace emphasizes all matching pearls. An occurrence highlights only that observation. An infusion isolates the plan and subdues other heights in 3D. Empty groups keep a quiet well and translated message. Untracked picks have no numbers or connectors.

### Reproducible reference

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, local `main` at capture base `d3e46181826eaf266a171a12f2d993d55bb0296c`. The temporary files are untracked in this checkout. Use the captures and matrix below if a separate worktree lacks them. The story lives at `frontend/stories/GlazedCupPrototype/GlazedCupPrototype.stories.tsx` with exports `C` and `CTower`. Its exclusive files under the same directory are `Study.tsx`, `Study.module.css`, `brew.ts`, `frame.ts`, `porcelain.ts` and `kiln.ts`.

Rebuild this fixture with the local Flowing hues tree, tracking enabled, empty brewing fields and the following recorded levels. A dash means the aroma is absent. The six infusions contain 39 observations and 29 adjacent pairs. Moss has no bridge from 3 to 5.

| Aroma ID | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| jasmine | 3 | 4 | 5 | 4 | 3 | 2 |
| bergamot | 3 | 4 | 3 | – | – | – |
| mown-grass | 4 | 3 | 2 | 1 | – | – |
| light-honey | 1 | 2 | 4 | 5 | 4 | 2 |
| moss | 2 | 3 | 2 | – | 3 | 4 |
| almond | – | 2 | 3 | 4 | 3 | 2 |
| pear | – | 3 | 4 | 3 | – | – |
| cinnamon | – | – | 2 | 3 | 4 | 3 |
| sandal | – | – | – | 2 | 3 | 4 |

Keep both stories available until Apply has compared verified production stories with the captures. Then remove only the temporary files listed here after checking ownership and references. Preserve the captures, shared fixtures, palette and unrelated work.

## Goals / Non-Goals

- Give the two views one material palette, projection geometry and inspection model. Keep the 2D plan independent of graphics hardware and the 3D dependency out of the initial wheel.
- Preserve the existing Full wheel, other publications, header, gallery access, localization and read-only review behavior. No new picker entry, setting, publication, service, stored field or feature flag is needed.

## Decisions

### Resolve the publication once

Use the existing `isFlowing` decision from `profile/styles/appearance.ts`. For Glazed Cup it recognizes `minimal`, `minimalist`, artwork version 2 and revision 3 when supplied. Public results can supply revision 3 alone. Pass the resolved appearance into the painter from both `ProfileScene/useStage.ts` and `StyleGallery/WheelPreview/journey.ts`. A name or style comparison would also capture the historical 144-aroma wheel. Retain the existing handling for unsupported pairs. Never look up the latest catalog to redraw a saved result.

### Establish one drawing contract

The frontend design system owns the scene, renderers and controls. The existing shared model owns the measurements. The tasting and review features supply route data and permissions. Keep `ProfileData`, `ProfilePoint`, `ProfileState`, `Selection` and the controller authoritative. No feature imports from Storybook.

- **Readability.** Branch at the resolved artwork boundary in `profile/projection/paint.ts`. Keep the old grid and folds on existing paths. Separate the Glazed Cup pigment calculation, ribbon geometry, and scene lifecycle into small named modules under `frontend/src/design-system/profile/`. Follow the seven-file folder limit.
- **Predictability.** Feed both renderers read-only points, pinned colors, selection and the same `Projection` frame. Derive visible points, strongest visible point per ID and adjacent pairs by ID and actual number in pure helpers. Compute pairs before applying emphasis. Check both endpoints against selection. Keep the two input points as the source of each pair.
- **Cohesion.** Keep wheel transforms, zoom, labels, frame timing, hit testing and input with `ProfileScene` and its existing projection helpers. Keep texture creation, drawing and resource disposal with their renderers. Reuse shared theme tokens, `AromaCircle`, `ProfilePanel`, `CameraControls`, `InfusionMarkers`, `Alert` and `Button`. Keep versioned pigment colors in the artwork. No new control or theme token is anticipated.
- **Coupling.** The 2D renderer and gallery consume numeric geometry and a generated well texture. Only the lazy 3D module imports the Three.js runtime. Give the scene a narrow typed render and dispose interface. Keep effects confined to the browser lifecycle. Use explicit type imports and project aliases, narrow optional values and failures, and avoid unchecked assertions or `any`.

Before the renderers diverge, test resolution for current, historical, public and unrelated wheels. Verify `profileGeometry(data, true)` retains the wide `flowingLayout(tree, false)` angles on every screen. Radius is level × 171 / 5 with a display default of 4. Numbered height is (number − 1) × min(85, 425 / max(1, last − 1)). Keep the existing unnumbered plane. Assert 39 points, 29 pairs, and six numbered planes in the reference sample, including the Moss gap. Neither selection nor camera changes can rescale these measurements.

### Paint the well and lift the ribbons

Generate the top view with a local 2D canvas. In wheel coordinates, use the strongest **visible** point per ID to bound the pigment only. Curve a soft, uneven band inward from its measured endpoint. Mix overlapping colors with deterministic grain and a lighter recessed center. Draw pearls from the full occurrence list above the pigment. Cache the well by visible inputs, palette and bounded resolution. Reuse it through hover, zoom and orbit. Avoid a full pixel-by-aroma scan on every frame, especially for dense tastings.

Request Three.js only on entry to the Glazed Cup tower. Mount a separate transparent, pointer-inert WebGL2 canvas between the disk and the existing 2D marks layer. A canvas already initialized for 2D cannot also own the WebGL context. Use the generated well as an sRGB texture on the shallow dish, with soft lighting, restrained clear coat and a narrow pale trim. Shape a double-sided strip between adjacent points with fixed endpoints, gentle lateral movement and a wider twisting middle. Use the same geometry to place the reflective edge. Keep decorative vertices outside picking and label placement.

Derive the orthographic camera from the existing projection basis, center, scale and lift. Use the same frame for the disk transform, texture, ribbons, pearl centers, leaders and pointer targets. Check alignment at rest, mid-lift, after rotation, resize and reset. Crossfade the flat well into its lit surface during the existing reversible lift. Maintain the visible pose while loading, ignore late completions after navigation and honor reduced motion without playing intermediate frames. Redraw only on changes. Bound pixel density, reuse resources across camera changes and dispose of textures, meshes, materials, listeners and the renderer when leaving the tower or replacing the scene.

### Preserve inspection and recovery

Keep `useProfileController` and the production hit test. The study's direct point-to-cell shortcut is only a mockup. A point, row or selector traces an aroma. A populated cell focuses one observation. Keep nearest eligible hits within 22 CSS px in plan, 20 in 3D and 24 for touch, with focused coincident hits taking priority. Suppress selection while moving or releasing a drag. Retain the active tab and working infusion across switches. The table always exposes obscured observations.

On failed import, unavailable WebGL2, initialization error or context loss, release the failed layer and use the shared localized failure and retry controls. Scope a tower failure to that view and tasting. The current scene-wide failure state would also block the 2D plan. Keep the panel, Full wheel and plan available. Retry with current data, discarding stale work. Substituting a generic wheel would misalign the bearings.

The existing parity journey reads one canvas. Give the interactive 2D layer an unambiguous selector and keep the exact marks comparison. Independently compare the finished composite at a fixed camera and viewport to catch a missing well or ribbon layer. Signal 3D readiness only after the current scene has drawn its first complete frame.

The existing wide-screen hover preview uses its fixed example with lightweight projected shapes from the same ribbon geometry. Avoid a WebGL context per tile. Preserve stop-on-leave, static touch, keyboard and reduced-motion behavior, premium samples and zero tasting requests.

## Risks / Trade-offs

- **Visual drift across GPUs** → Compare structure, hue, highlights, legibility and point alignment with the four references. Use numeric geometry tests for accuracy and review texture differences manually.
- **Slow dense sessions or repeated mounts** → Check sparse and dense 20-infusion samples, idle frames, bounded texture work, cleanup and repeated switches. Inspect the built chunks and initial wheel requests against the existing performance budget.
- **Local dependency leakage** → The study uses ignored `frontend/node_modules/.cup-story` and symlinks. Declare and lock `three` and development `@types/three` compatible with the study's 0.188.0 versions. Verify a clean install, distribution notices and local-only assets. Preserve the source checkout's working prototype until comparison.
- **Shared edits** → No known prerequisite change. One integrator owns shared projection wiring, gallery composition and the dependency files. Coordinate any root notice edit with `protect-proprietary-source-code`. Keep the shell and deployment checks with their owners as detailed in the [proposal](proposal.md#impact).

## Migration Plan

Ship through the normal frontend build after checking permanent typed `ProfileScene`, `ProfileWorkspace`, gallery, tasting and review stories against both selected views. Include English, Ukrainian and Czech, phone and desktop, keyboard, touch, reduced motion and failure recovery. Run the design and frontend checks and affected gateway journeys. Review visual differences under `frontend/verification/README.md`. A frontend revert restores the prior painter. No saved data, API or wheel publication migration is involved.
