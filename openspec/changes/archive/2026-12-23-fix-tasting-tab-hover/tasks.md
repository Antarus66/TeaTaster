# Tasks

## 1. Shared header tabs

No other change is required. The style and documentation work can start alongside the Playwright regression test, which uses the existing tab roles.

- [x] 1.1 Update the header placement in `frontend/design-system/ProfileControls.module.css` using the existing theme and [approved styling](design.md#decisions). Check the transparent 44 px target, 7% inset wash, unchanged selected state and visible keyboard outline. Document the header and panel distinction in `frontend/design-system/Components.md`.
- [x] 1.2 Cover the [hover scenarios](specs/atomic-components/spec.md) with production `Tabs` in `frontend/stories/ProfileControls.stories.tsx` and `frontend/.storybook/profile-controls.spec.mjs`. Use real pointer hover on each tab, including its padding. Confirm the inactive face changes while the baseline and pixels below it stay identical. Check exit, selected hover, click, keyboard navigation, reduced motion, touch and unchanged panel tabs. From `frontend/`, run `npm run build-storybook` followed by `npm run test:storybook -- profile-controls.spec.mjs` and confirm the checks pass.

## 2. Compare the integrated views

After group 1 passes, reuse the existing page stories and shared fixtures. Keep the approved prototype available throughout this comparison.

- [x] 2.1 From `frontend/`, run `npm run storybook`. Compare the permanent Profile controls, Live tasting and Review Spring Wheel stories plus Review Shared Profile with [A revision 1](design.md#approved-reference). Check all three tabs in English and Ukrainian at 1440 × 900 and 390 × 844, then check 470/471 px and 320 px for clipping or movement. Record the story IDs, results and any gaps.
- [x] 2.2 Run `npm run verify:design` and the live, review and parity [profile browser journeys](../../../../frontend/verification/README.md#integration-checks) on the disposable stack. Verify view switching, focus and read-only review. Inspect unexpected differences without replacing baselines to pass checks.

## 3. Retire the temporary story

Apply owns cleanup after group 2 confirms the production match.

- [x] 3.1 Check for references and local edits, then remove only `frontend/stories/TastingTabHoverPrototype.stories.tsx`. Preserve the shared fixtures and approved screenshots. Confirm the prototype ID is absent from both catalog indexes, reopen the permanent stories, repeat `npm run verify:design` and record results and any remaining gaps.

## Apply verification

- Source checkout `/Users/Andrii/Code/Pet/tea-taster`, main at `c5fe95a` with concurrent changes. The static Storybook build and all seven focused Profile controls tests passed. The touch check targets the header and leaves the panel’s independent tint intact.
- Compared `pages-prototypes-tasting-tab-hover--a` revision 1 with `molecules-profile-controls--header-hover`, `pages-live-tasting--spring-wheel`, `pages-review--spring-wheel` and the public review. Used `pages-review--shared-profile` for its fixed Ukrainian locale and switched `pages-review--shared-tower` to Taste profile for English. All three header hovers matched the saved Explore header pixels on the page stories at 1440 × 900 and 390 × 844. Hover styles matched across all examples, with no tab movement or clipped labels at those sizes or 320, 470 and 471 px. Phone and touch checks used Chromium emulation.
- Before cleanup, `npm run verify:design` passed lint, types, 141 unit tests, token and build checks, 268 catalog checks and all 19 visual boards without baseline edits. All 10 live, review and parity journeys passed on disposable Compose project `teatabhover` with mock OAuth. Verified the 140 ms ease-out, immediate selection, reduced motion and keyboard focus.
- After the comparison, confirmed the selected file still matched its recorded local digest and had no external code references. Removed only `frontend/stories/TastingTabHoverPrototype.stories.tsx`. Shared fixtures and the approved screenshots remain available.
- After cleanup, the live and rebuilt indexes omitted the prototype and retained the permanent examples listed above. A supplementary live check observed an inactive hover and a retry timed out waiting for a tab. With an explicit wait for pointer hover, the full five-width comparison passed against both catalogs in both languages, including all page header pixels at the reference sizes. The final `npm run verify:design` passed with 144 unit tests, 267 catalog checks and 19 visual boards. Concurrent work changed the unit test count. No baselines changed.
