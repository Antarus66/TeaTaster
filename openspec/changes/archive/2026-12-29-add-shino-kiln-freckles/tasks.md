# Tasks

## 1. Build the Shino drawing in the design system

Start independently under `frontend/src/design-system/wheels/designs/Shino/profile/`. Use the shared geometry as read-only input. Compare against the [selected revision](design.md#selected-revision) throughout.

- [x] 1.1 Define the typed geometry input and occurrence identity. Add regression tests using the existing Shino example that verify 43 measured anchors across six real heights, including every published angle and intensity radius.
- [x] 1.2 Build the closed fluted body and its glazed creases. Assert one connected, consistently wound surface with finite normals and exactly one ridge per nonempty measured group. Test one and two points, close bearings, the wrap seam, long tastings, gaps, no data and live versus review placement.
- [x] 1.3 Implement the warm crackle and kiln freckles. Test deterministic results, missing versus explicit level four, repeated notes, add, remove and rescore. Verify one fired mark per occurrence, stable neighboring positions and no targets on decorative texture.
- [x] 1.4 Build the saucer and its localized face using shared Shino wheel drawing inputs. Add a typed rendering example and inspect the lip, underside, foot, first ridge, lettering, light and silhouette at reset and rotated poses. Verify language changes, resize and resource disposal in component tests.
- [x] 1.5 Document the drawing contract and ownership in the design system guide. Run the focused rendering tests and compare the example against all three reference images before stage integration.

## 2. Integrate the shared stage and inspection behavior

After section 1, coordinate changes to `ProfileScene`, `profile/projection` and profile state with `add-sea-of-mist-profiles`. Keep the shared interfaces stable.

- [x] 2.1 Dispatch the ceramic surface only for Shino 3D. Verify reversible transitions, interrupted switches, reduced motion and first or missing groups. Assert that the flat backdrop does not duplicate the saucer and that Full wheel, Painted Petals and other designs remain unchanged.
- [x] 2.2 Initialize Shino 3D with Names off and applicable Infusions on. Test explicit toggles, keyboard and touch, label alignment, visible hit priority, camera reset, selection, clear and hidden point inspection using both panel tabs. Verify that inspection leaves the underlying tasting unchanged.
- [x] 2.3 Add tests for pending resources, lost or unavailable graphics, stale decal loads, recovery, repeated mount and unmount. Confirm the localized notice, available table and route back to Full wheel. Check rotation and resizing with a long tasting for unnecessary mesh or texture rebuilds.
- [x] 2.4 Update permanent typed ProfileScene stories including `organisms-profile-scene--shino-tower` with the selected fixture, sparse, empty, untracked, focused, error and phone states. Verify the 2D story separately and document the new default and controls.

## 3. Carry the artwork into existing consumers

After section 2, the gallery and tasting journeys can proceed independently in their own components and colocated tests. Serialize edits to shared browser suites and catalog data.

- [x] 3.1 Connect the existing WheelPreview fixed example to the same 3D renderer. Exercise its gallery stories and tests for hover, cancellation, failure, phone, keyboard and reduced motion. Assert no tasting lookup, edit or selection on preview.
- [x] 3.2 Verify the production live, owner and authorized public stories with the real stage. Update the Shino assertions in `frontend/browser/profile/styles.spec.js` and relevant parity and live journeys. Test a pinned save and reload, a changed default, live guidance and read-only access. Retain the 2D Painted Petals checks.
- [x] 3.3 Update the Storybook guide and Shino 3D catalog entry to expose the permanent example alongside H. Keep the existing Wheel and 2D destinations and unrelated archived studies. Verify alphabetical order, search, arguments, locales and direct links on desktop and phone.

## 4. Verify the combined change and retire the study

Wait for sections 1–3. One owner records combined evidence and performs the final catalog edit.

- [x] 4.1 Run `npm run storybook` from `frontend/`. Compare production with H in English and Ukrainian at 1440 × 900 and 390 × 844. Check Czech, narrow screens, zoom, rotation and a traced aroma. Save the comparison and review differences under the verification guide without blindly updating baselines.
- [x] 4.2 Run `npm run verify:architecture`, `npm run verify:frontend`, `npm run verify:design`, `npm run build-storybook` then `npm run test:storybook -- wheels/` and the affected gateway journeys. Record the owner, paths, four quality decisions, TypeScript review, results, exceptions and gaps. Resolve failures before sign-off.
- [x] 4.3 After the permanent replacement is verified from the same Shino row, remove only `frontend/stories/ShinoSolidPrototype/` and its exclusive H registration. Update catalog checks, retain shared fixtures and the change evidence, rerun the build, wheel checks and affected verification, and record the passing replacement URL and cleanup results.

## Implementation review

The frontend design system owns this change in `/Users/Andrii/Code/Pet/tea-taster-shino-warm` on `codex/shino-warm-blossom`. The branch uses the existing wheel catalog, tasting data and localized Shino wheel drawing. Live, review and public routes continue to supply their existing permissions and observations. No data migration, API or feature flag change is required.

- **Readability.** Separate the fluted mesh, crackle texture, glaze, saucer and scene lifecycle under `frontend/src/design-system/wheels/designs/Shino/profile/kiln/`. Keep the camera alignment in the shared projection module.
- **Predictability.** Derive each freckle from its actual observation. Test missing intensity, rescoring, close neighbors and 18 groups. Derive the initial Names setting from the view until the user toggles it. Ignore occluded point hits while retaining explicit label and panel access.
- **Cohesion.** Shino owns rendering and disposal. ProfileScene owns selection and camera controls. WheelPreview uses the same artwork with its fixed gallery example.
- **Coupling.** Load the WebGL renderer on demand, use the existing typed geometry and surface contract, and share the localized wheel ink through a scoped ref. Keep Storybook fixtures outside production.
- **TypeScript review.** Reuse ProfilePoint, ProfileState, Geometry and the typed surface callback. Use type-only imports for lazy dependencies. The canvas mock in the lifecycle test covers out-of-order loads and disposal. The architecture checker advises reviewing long rendering functions. The shader, mesh generation and render closure each keep their local calculations and resources together. No rule was disabled.

### Visual comparison before retirement

Compared `tea-views-shino-solid--h` and `organisms-profile-scene--kiln-freckles` on the same Storybook server with the six-infusion fixture, all 43 measurements, default camera, Names off and Infusions on. The canvas PNGs were byte-identical in each pair. The original [approved captures](design.md#selected-revision) remain available. No baselines changed.

| Viewport | Language | SHA-1 of both canvas captures |
| --- | --- | --- |
| 1440 × 900 | English | 88ba81314a32b0d461f5e033597c40de23314d07 |
| 1440 × 900 | Ukrainian | bb3f5fb6ed21f4f6804915a35936fe8037841a8c |
| 390 × 844 | English | 1acfbf182432871fc42e208ebf6756c8c5b10c65 |
| 390 × 844 | Ukrainian | 95560a644ad683c09efc48f6f051e59273fb0306 |

Verified rotation, zoom, reset, infusion selection, Moss tracing and Names. Opened the permanent example via the [Reading pane](http://127.0.0.1:6056/?path=/story/pages-wheel-catalog--reading-pane) by searching Kiln freckles under Shino → 3D at 320 and 1440 px in English, Ukrainian and Czech. All 32 wheel rows remained in alphabetical order. The first run exposed an obsolete trace test that clicked through the clay. The revised test verifies the hidden position has no tooltip, turns the piece to expose Moss on infusion 1, then clicks and checks all three trace segments.

### Combined verification

Before retirement, `npm run verify:architecture`, `npm run verify:frontend` (including production build and continuity) and `npm run verify:design` passed. Architecture reported 213 advisories across 1,046 sources, including the rendering functions discussed above. The full runs passed 790 unit tests, 826 Storybook checks and 19 visual boards. The static Storybook build and 17 wheel checks passed. Nine affected gateway journeys passed twice, covering live guidance, tracked and session parity through save, reopen and sharing, gallery behavior, pinned Shino after reload and phone input. The gallery and tasting routes use their existing data sources. Browser coverage used Chromium, including emulated phones and WebGL context loss. Physical device GPU performance was not measured.

### Retirement

Replaced `tea-views-shino-solid--h` under Shino → 3D with [Kiln freckles](http://127.0.0.1:6056/?path=/story/organisms-profile-scene--kiln-freckles). Removed only the eight study files listed in [Selected revision](design.md#selected-revision) under `frontend/stories/ShinoSolidPrototype/` and the temporary link in `stories/wheelCatalog/data/editions.ts` and `.storybook/wheels/originals.json`. Adjusted the catalog counts in `.storybook/wheels/originals.spec.mjs`. Kept `stories/profile/shino.ts`, the gallery tree, archived studies and the Wheel and 2D entries.

After retirement, the static build and all 17 wheel checks passed. Both the development and static indexes retain `organisms-profile-scene--kiln-freckles`, `organisms-profile-scene--shino-tower` and `organisms-profile-scene--shino-profile` and omit the temporary ID. Reopened the permanent example via the catalog on desktop and phone in all three languages and repeated all four byte comparisons successfully. A parity unit test timed out during concurrent inspection and two WebGL scenarios timed out during a parallel run. The complete default `npm run verify:design` rerun passed unchanged with 790 unit tests, 825 Storybook checks and 19 visual boards. No tests, time limits or visual baselines were relaxed.

### Integration with main

After updating the branch to `e95d0e04`, the source checks, 33 focused unit tests, static Storybook build, 21 catalog and projection checks, and nine gateway journeys passed. The updated Shino wheel retains the localized section ref used to draw the saucer.
