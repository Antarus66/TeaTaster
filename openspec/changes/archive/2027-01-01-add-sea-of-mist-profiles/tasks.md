# Tasks

## 1. Establish the shared design-system inputs

The wheel registry and named editions are in place. Start in `frontend/src/design-system/wheels/designs/CloudyMountains/`. Keep the selected prototype in its original checkout. Run frontend commands from `frontend/`. Design-system paths below start at `src/design-system/`.

- [x] 1.1 Confirm the [B revision 1 story and four captures](design.md#selected-design). Record the checkout and rendering path. Use `src/design-system/wheels/catalog.test.ts` and `src/shared/models/wheel/publication/validation.test.ts` to verify stock, renamed, legacy and public revision 4 resolution. Cover a revisionless option, a mismatched contract, and another design sharing TeaWheel. Keep the existing identity, artwork version, tier and views.
- [x] 1.2 Prepare readonly groups in `CloudyMountains/profile/` from `sceneGeometry`, `sceneLabels` and the existing selection. Test detailed bearings, missing strength versus explicit four, repeated points, actual level spacing, untracked live and review placement, empty data and all four selection kinds. Switch between two publications of the same style and verify each retains its own pinned points and colors.
- [x] 1.3 Define the private drawing inputs and palette. Add the `mist` camera key in `wheels/types.ts`, select it in `CloudyMountains/definition.ts` and map it in `wheels/rendering/scene.ts`. Test B’s pose through `sceneCamera` and preserve every other camera. Run the registry guard in `verification/architecture/checks/wheels.test.mjs`. Verify the metadata entry stays lightweight and public component contracts stay stable. If tokens change, run `npm run tokens`, include generated CSS and check Foundations.

## 2. Draw the two views

After group 1, the plan and volume helpers and their tests can proceed independently under `CloudyMountains/profile/`. Keep each directory within the seven-file limit. Leave shared scene, preview and story wiring to group 3.

- [x] 2.1 Draw the five guides, translucent central wash, scalloped returns and curled ink crests. Test a lone pick, adjacent notes across the angular seam and the six-infusion reference. Verify decreasing a weaker Jasmine score changes fullness while the maximum anchor stays fixed.
- [x] 2.2 Build one filled, rounded body per populated infusion with no holes, loops or narrow strands. Paint the 2D crest motifs, ink and mineral washes on the surface. Verify the isolated body and its painted details through rotation and tilt. Test the reference and edited examples, one aroma, missing and inner-only levels, and twenty infusions. Verify rounded side thickness, changing occlusion and open gaps at several orbit angles. Assert adding and removing a pick restores the original geometry.
- [x] 2.3 Isolate the optional volume module and bound its buffers and redraw work. Test reuse during orbit, invalidation after edits, full detail at rest and cleanup on interruption. Confirm flat profiles and stills neither load the relief nor allocate its buffers.

## 3. Connect the shared scene and preview

After group 2, use one frontend writer for shared integration. Coordinate `ProfileScene`, `useStage` and `ProfileDisk` with `add-tasting-history-profiles`. Serialize shared painter, registry and story edits with `trace-consecutive-aromas-in-3d`. Preserve in-progress work in those files.

- [x] 3.1 Replace the Cloudy Mountains contour path in `profile/projection/paint.ts` with one whole-model pass. Verify the shared markers, annotations and hit targets appear exactly once, with no generic folds or washes. Keep the 32-point `CloudyMountainsProfile` and `CloudyMountainsTower` assertions in the typed scene stories. Add permanent [39- and 44-point examples](design.md#5-verify-the-selected-shape-independently-of-the-workspace) and check alignment, colors, names and the landscape.
- [x] 3.2 Exercise All, infusion emphasis, row and point traces, cells, coincident targets, plan isolation, panel continuity, level controls, keyboard and touch, orbit release, zoom, reset and independent toggles. Verify empty, untracked, sparse and dense stories retain accessible controls and live guidance. If consecutive traces are integrated, keep their single pass behind the points and preserve gaps.
- [x] 3.3 Use projected unfold and lift for direct switches, reversal and reduced motion. Separate tower failure and retry in `ProfileScene` and `useStage` from the Glazed Cup loader. Add typed examples and tests for a failed load, failed draw, stale completion and retry after edits. Keep selection, panel, plan and Full wheel usable. Confirm Glazed Cup recovery still works.
- [x] 3.4 Exercise `organisms/StyleGallery/WheelPreview/journey.ts` with its fixed sample, shared camera and painter. In `CloudyMountainsLivePreview` and hover tests verify both shapes and the return while state stays on profile. Cover cancellation, late loading, failure, touch, keyboard and reduced motion. Confirm no draft reads, edits or personal requests and no changes to other designs.
- [x] 3.5 Update `src/design-system/wheels/README.md`, `src/design-system/Components.md` and `stories/README.md` with the owner, supported states, inspection behavior and permanent stories. Verify the documented IDs in the running catalog and confirm production imports contain no prototype or story dependencies.

## 4. Verify the integrated views

After group 3, update dependent stories and journey tests. Coordinate overlapping workspace stories, documentation and checks with `refine-tasting-scroll-panels` and `add-tasting-history-calendar`.

- [x] 4.1 Enable `interactive` on the existing Cloudy Mountains row in `stories/wheelCatalog/data/editions.ts`. Preserve the original destinations and link the three retained prints from the Storybook guide. Extend `.storybook/wheels/readingPane.spec.mjs` to check the locked wheel, 136 fixture choices at full size, 39 points in each projection, keyboard orbit, unmount and recovery. Run `npm run build-storybook` and `npm run test:storybook -- wheels/`. Keep the pinned prints, digests and continuity IDs intact.
- [x] 4.2 Run `npm run storybook`. Exercise live, owner `CloudyProfile`, public `SharedCloudyTower`, gallery and `pages-wheel-catalog--reading-pane` stories. Compare both projections to B and all four captures at equivalent framing on 1440 × 900 desktop and 390 × 844 phone in English and Ukrainian. Check Czech, 320 px controls, focus, clipping, low-angle thickness and rotated overlap. Record IDs, captures, differences and resolutions per `verification/README.md`. Change baselines only for reviewed visual changes.
- [x] 4.3 Measure reference and dense scene orbit, settling and repeated open and close on desktop and phone. Record frame times and memory. Verify responsive input, cancellation on resize or exit and no idle redraw. Where history previews are integrated, run `organisms/ProfilePreview/parity.test.ts`, inspect the deferred All still and filtered 2D inspector, and run `browser/history/history.spec.js`. Confirm no 3D initialization there.
- [x] 4.4 Run the affected gateway journeys in `browser/tasting/editions/mountains.spec.js`, `browser/tasting/{intensity,availability}.spec.js` and `browser/profile/{styles,profile-live,profile-review,profile-parity}.spec.js`. Use controlled local data for four choices including Tea Room, three choices and a renamed wheel. Check edits reshape both views, reload, pinning, changed default, disabled picker, unavailable publication, read-only owner and anonymous inspection, revocation and preview isolation. Record any gaps.
- [ ] 4.5 From `frontend/` run `npm run verify:design` and `npm run verify:frontend`. Record architecture, TypeScript, unit, catalog, board, build and continuity results, owner and boundaries, readability, predictability, cohesion, coupling and any gaps. Confirm shared-story and production parity before cleanup.

## 5. Retire the selected study

Only after group 4 passes, the Apply owner handles the exclusive files listed in [Selected design](design.md#selected-design) in the source checkout.

- [ ] 5.1 As the final Apply task, recheck local changes and references, remove only the verified temporary `CloudStudiesPrototype` entry and its eight exclusive dependencies, and preserve shared fixtures, unrelated studies and this change’s evidence. Reopen Storybook, verify only `pages-prototypes-cloud-studies--b` leaves the index, recheck the permanent stories and rerun `npm run verify:design` and `npm run verify:frontend`. Record results and any deferred cleanup.
