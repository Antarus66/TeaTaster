# Tasks

## 1. Establish the shared design-system renderer

No open change blocks this group. Reference checks and geometry tests can start independently in separate test files.

- [x] 1.1 Pin the six-infusion A revision 1 comparison in the profile artwork tests. Reproduce the draft downgrade at multiple mid-drag poses and record the held and released frame sizes and pixels at desktop and phone densities.
- [x] 1.2 Test observation-driven volumes with sparse, dense, session, missing-level and edited tastings. Verify solid silhouettes, preserved bearings, point radii and level heights.
- [x] 1.3 Implement the selected mesh, ink edge, lighting and filtered crest mask in Cloudy Mountains profile/volume. Remove the side strip and draft downgrade. Test top, horizon, underside and oblique side masks with contrasting textures.
- [x] 1.4 Verify lazy creation, draw, resize and disposal through the typed relief adapter, including repeated calls, stale loads and context loss. Confirm no resolution change or deferred sharpening during motion.

## 2. Integrate both callers

After 1.4, coordinate the shared type update once. ProfileScene and StyleGallery work can then proceed independently within their directories.

- [x] 2.1 Connect the production stage using existing projection, tokens, controls and overlay ordering. Test reversible lift, mouse, touch, arrow keys, zoom, reset, selection dimming, tracing, empty groups, failure and retry. Preserve the plan and public permissions.
- [x] 2.2 Connect the gallery journey to the same renderer. Check the existing sample, hover cancellation, reduced motion, phone stills, failure recovery and resource release.
- [x] 2.3 Update Components.md and typed permanent ProfileScene and gallery stories with real components and deterministic fixtures. Cover the selected pose, edited readings, focus, empty and unavailable states in English and Ukrainian on desktop and phone.

## 3. Verify and retire the study

After both integrations, one writer owns shared catalog data, checks and review evidence.

- [x] 3.1 From frontend run `npm run storybook`. Compare production against the selected story and six references. Verify identical held and released cloud detail, zero side and underside image contribution, aligned inspection and sustained movement. Record performance and any visual differences under the verification guide.
- [x] 3.2 Link the verified permanent story in Cloudy Mountains → 3D before retirement. Preserve all unrelated entries and locale arguments. Run `npm run build-storybook` then `npm run test:storybook -- wheels/`. Verify search, alphabetical order and direct links on desktop and phone.
- [x] 3.3 Run `npm run verify:design`, `npm run verify:frontend` and gateway journeys for browser/tasting/editions/mountains.spec.js and browser/profile/styles.spec.js. Record ownership, boundaries, four quality decisions, TypeScript review, scenario evidence, exceptions and gaps. Validate this change strictly.
- [ ] 3.4 After acceptance, coordinate PR #26 and remove only the temporary MistRotationPrototype files, exclusive checks and links wherever integrated. Keep shared fixtures and the permanent drag regression. Rebuild and recheck catalog links, coverage continuity and affected suites. Record final results and any deferred branch cleanup.

## Implementation review

The Cloudy Mountains design-system profile owns the relief. ProfileScene, the StyleGallery journey and the scrolling SampleWheel use the same lazy renderer. The last caller also had a delayed redraw after rotation. All three now release the surface when it leaves use. The full wheel, flat plan, stored data, permissions, camera limits and shared controls retain their existing contracts.

- **Readability.** Geometry, crest masking, lighting and compositing have separate functions. The height, slope and elevation ramps follow A revision 1. The wrapped strip is gone.
- **Predictability.** Motion and rest use the same drawing buffer, capped at twice CSS density. The camera uses the existing projection. Selection reuses the meshes and draws subdued banks at 18% before the selected ones.
- **Cohesion.** Each populated infusion uses its measured lobes and plane height. Closely spaced levels scale the joins and mask heights together. The eight-level Dian Hong sample and six-level review fixture remain distinct.
- **Coupling and TypeScript.** The callable Relief accepts the current selection on each draw and exposes disposal. The factory accepts the typed model, labels and failure callback. Callers need no Three.js objects or casts. Resources are created on first paint and released on failure, cancellation and replacement.

## Verification record

- On Chromium at 1280 × 850, the old relief fell from 1493 × 1105 to 360 × 266 during drag. At 390 × 844 and 2× density it fell from 748 × 1480 to 182 × 360. The new stage held 1008 × 746 and 748 × 1480 respectively through three poses. Mouse and touch screenshots matched release exactly in English and Ukrainian.
- At matched stage dimensions, all 16 cloud-layer comparisons against the selected prototype matched pixel for pixel across four poses, two locales and two viewports. Production retains its own controls and responsive layout. Substituting red and blue crest canvases changed 190,933 pixels from above and 50,434 obliquely, with no changed silhouette pixels. The horizon and two underside views had zero differences. Extreme views used the renderer directly.
- Thirty consecutive drag updates per fixture took 684–949 ms per run in local Chromium with Metal. The six-infusion, dense (129 readings), sparse, session, edited and single-infusion fixtures each kept one buffer size on desktop and phone. These are local input timings. Physical phones and other GPUs were not measured.
- Checked lift reversal, keyboard orbit, zoom, reset, infusion selection, context loss and retry. The gallery restored the still wheel on failure and leave, restarted on hover and kept stills with reduced motion and phone layout. Six gateway journeys passed across mountains, styles and responsive guest views.
- In Tea views / Wheel catalog / Reading pane, checked alphabetical order, search and Cloudy Mountains → 3D → Ink rim on English desktop and Ukrainian phone. The permanent stories are Organisms / Profile scene / Ink rim and Pages / Tasting wheels / Ink Rim Preview. After bringing in main, the rebuilt catalog passed all 17 wheel checks and all four mist artwork checks.
- [Prototype PR #26](https://github.com/Antarus66/TeaTaster/pull/26) is superseded. Its disposable stories, exclusive checks and catalog links were never integrated on main or this branch. No temporary frontend references remain here. Keep the shared fixtures and the permanent orbit and artwork tests. The separate prototype branch remains available for review and can be retired independently.
- Both `npm run verify:design` and `npm run verify:frontend` passed. The final run covered 804 unit tests, 858 Storybook tests, 19 visual boards, production build and coverage continuity. No visual baselines changed. Strict OpenSpec validation passed.

## Archive review follow-up

PR #26 was later merged as `2882ec75`. The integration tree contains `frontend/stories/MistRotationPrototype/`, its catalog entry in `frontend/stories/wheelCatalog/data/editions.ts`, and `frontend/.storybook/wheels/mistRotation.spec.mjs`. The earlier note that these were never integrated describes an older branch state. Recheck ownership, permanent replacement and catalog references, then complete task 3.4 through Apply before archiving.
