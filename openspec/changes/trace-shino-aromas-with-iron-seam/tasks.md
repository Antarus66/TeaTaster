# Tasks

## 1. Extend the shared Shino kiln

The kiln owner can start from the existing trace resolver in main. Finish this shared design-system work before integrating the scene.

- [x] 1.1 Feed typed, read-only consecutive pairs into the kiln. Cover zero pairs, multiple runs, changing strengths, empty numbered layers and the 20-infusion limit using the existing geometry fixtures. Verify the Almond fixture yields 1–2, 2–3 and 3–4.
- [x] 1.2 Implement the approved exterior iron seam in the production glaze. Verify actual freckles remain distinct and the trace follows narrowed and bulging sections. Compare front and rear renders against [the selected reference](design.md#context), including an identical rear view with the fully hidden seam on and off.
- [x] 1.3 Update cached rendering and disposal. Test clearing and switching aromas at the same camera pose, live rescoring, removal, and renderer recovery. Verify camera movement reuses the material.

## 2. Integrate the existing inspection controls

After group 1, the profile owner connects the material to the scene and coordinates changes to the common painter. Other wheel renderers continue using their existing trace paths.

- [x] 2.1 Route selected Shino 3D pairs to the kiln exactly once. Exercise table, selector, visible freckle, single cell, infusion and All in production-component tests. Verify the overhead profile, untracked data, isolated points and non-Shino traces retain their current behavior.
- [x] 2.2 Extend typed production Storybook coverage for the Shino scene and affected live/review compositions. Update the component and story guides. Use the real theme and deterministic fixture to compare selected/cleared, gap, empty and recovery states, label visibility, focus, rotation and zoom on desktop and phone in English and Ukrainian.
- [x] 2.3 Exercise live edits, save/reload and authorized shared review through the relevant gateway journeys in `frontend/browser/profile/` and `frontend/browser/tasting/`. Verify pinned measurements, keyboard and touch inspection, and that tracing itself does not mutate the tasting.

## 3. Verify and replace the temporary story

After group 2, one owner verifies parity and handles the Shino 3D catalog entry.

- [x] 3.1 From `frontend/`, run `npm run storybook`, `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys. Record comparison captures, story IDs, tested locales and widths, TypeScript and architecture review, and remaining gaps. Review visual differences against the approved A captures.
- [x] 3.2 Link the verified permanent destination from Shino → 3D before retiring the temporary one. Check references, remove only the four exclusive study files listed in the design, and update the catalog and continuity expectations. Rebuild Storybook and run `npm run test:storybook -- wheels/`. Verify the permanent link, search and rotation on desktop and phone, then rerun the frontend checks and record the results.

## Verification

- `npm run storybook` rendered the production scene, live tasting and shared review. The [desktop and phone comparison](design.md#production-comparison) records the approved fixture, poses and rear pixel equality.
- `npm run verify:design` and the subsequent `npm run verify:frontend` passed. Each ran 823 unit tests, 892 Storybook checks and 19 visual boards. The frontend build and continuity check passed with the replacement story. TypeScript, formatting and lint passed. The architecture scan reported 216 advisory warnings and no errors.
- The rebuilt wheel catalog passed all 23 wheel checks. A concurrent standalone pass timed out on the Cloudy Mountains preview. The standalone rerun and both complete suites passed. Shino search, the permanent 3D link, locale and rotation were checked at 1440 × 900 in English and 390 × 844 in Ukrainian.
- The isolated gateway passed the live, parity and review profile journeys, the Shino save/reload and phone journeys, and the Shino edition journey. The latter removed the middle occurrence, restored a changed strength and compared saved measurements before and after owner and shared inspection.
- The permanent stories are `organisms-profile-scene--iron-seam`, `pages-live-tasting--iron-seam` and `pages-review--shared-iron-seam`. Controlled recovery, empty, untracked, names, infusion and selection cases remain in the profile scene suite. Visual comparison used Chromium WebGL with software rendering.
- After integrating the 3D infusion-column All control from PR #42, the rebuilt Storybook passed all 28 wheel and aroma-trace journeys. Both the column and the panel reset the kiln’s selected spans.
- The full frontend run with the shared infusion controls passed 824 unit, 894 Storybook and 19 board checks. An unrelated registration-focus test passed on its isolated rerun and in the full rerun. After Linux CI exceeded the original 30-second budget for the rear-pixel and recovery test, a single half-turn drag replaced fifteen separate renders. The rebuilt 28-case catalog and trace suite passed, including the unchanged pixel and retry assertions.
