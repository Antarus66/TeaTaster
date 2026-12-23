# Tasks

Paths and npm commands below are relative to `frontend/`. Before editing code, follow `frontend/AGENTS.md` and read the installed Next.js guidance for the affected pages. Use [B revision 1](design.md#approved-reference) for visual review. For every browser journey, use the [disposable Compose setup](../../../README.md) with mock OAuth and the actual gateway port.

## 1. Shared controls

This group can start alongside group 2 and owns the design system, its component stories and API documentation.

- [x] 1.1 Check the component API, token guide and existing stories. Add an opt-in centered treatment to `ReviewRow` using the shared serif heading, pressed and focus styles. Verify in `stories/ReviewControls.stories.tsx` that a label alone or a label with wrapping review chips and a `ReadingLine` forms one button at least 44 px high.
- [x] 1.2 Reuse the read-only `FlavorChip` and `ReadingLine` semantics and contain visually hidden reading labels within the scroll area. Exercise Enter, Space, click and touch on the row in both languages. Verify one activation, visible focus, announced measurements, no removable chips and no gap for absent readings.
- [x] 1.3 Add the spaced read-only star treatment to `Rating` and document both opt-in treatments in `design-system/Components.md`. Cover the accessible rating and unchanged default and editable states in typed molecule stories. If token definitions change, regenerate CSS with `npm run tokens` and check the Foundations overview.
- [x] 1.4 Inspect both control families in `npm run storybook` on desktop and phone, then run `npm run typecheck` and the relevant component checks. Confirm the current consumers still render their original defaults before group 3.

## 2. Saved choices and highlights

This group can start alongside group 1 and owns only `models/review.ts` and `tests/review-model.test.ts`.

- [x] 2.1 Derive localized display order from copies of each group's IDs, including untracked choices, with ID tie-breaking. Test English and Ukrainian ordering, repeated picks across groups, distinct same-label IDs, saved colors and unchanged input data.
- [x] 2.2 Cover the `projectReview` and `selectReview` contract with sparse groups through 20, partial and absent readings, untracked data and an invalid pinned wheel. Run `npm test -- tests/review-model.test.ts` and verify the full groups remain available while only the active number and selected IDs drive the filter.

## 3. Shared saved workspace

After groups 1 and 2 pass, one integrator owns `components/Result.tsx`, its layout, `ReviewWheel`, `pages/_app.tsx`, shared component tests and the permanent review stories.

- [x] 3.1 Opt the private result into the existing paper surface. Compose the scrolls, dividers, independent landscapes and measured historical wheel using shared components. Verify the 48 px header, 270 px panels and centered 840 px wheel at 1440 × 900. Check long content scrolls within each frame and other routes retain their existing surfaces.
- [x] 3.2 Render tea facts, local timestamp through seconds, optional labeled stars and multiline notes. Add the label-only All infusions reset, centered numbered rows with their own readings, and untracked presentation. Extend `tests/review.test.jsx` to check the pressed row, exact highlighted IDs, unchanged surrounding rows, missing fields, absence of entry controls, inert sectors and the missing-wheel Retry state.
- [x] 3.3 Implement the compact pane switch and phone sizing with `phoneWheel`. Verify a 358 px wheel at 390 × 844 with Details closed, visible switch focus, and preserved selection through pane changes, rotation and language changes. Test 320 × 568, 768 × 1024, 1024 × 768 and 740 × 360 for reachability and no page overflow.
- [x] 3.4 Keep `Result` on the existing `Display` input with separate optional primary and secondary action slots. Test both slots, secondary only and neither. Confirm one primary action below the active phone pane or in the wider Details footer, no empty footer and no session or draft dependency in the shared component.
- [x] 3.5 Update `stories/Review.stories.tsx` with typed production workspace examples using deterministic fixtures, including sparse, untracked, no readings, long text, 20 groups and missing wheel. Replace assumptions about the old disclosure markup with role and state assertions. Preserve the existing review board data and exact wheel checks. Run `npm test -- tests/review.test.jsx` and check the stories before both routes consume the new interface.

## 4. Owner review from history

After group 3, this group can proceed alongside group 5 and owns `pages/tastings/[id].tsx`, the Share trigger, owner tests in `tests/review-routes.test.jsx` and the history and review browser journeys.

- [x] 4.1 Wire Taste again to the existing readiness and draft replacement flow. Use quiet Edit metadata and Share actions and a localized, named trash icon with tooltip. Test active and archived teas, draft replacement and cancellation, explicit link creation, trash success and recoverable errors. Check browsing alone has no side effects.
- [x] 4.2 Put the existing `MetadataForm` in the shared labeled dialog. Verify all recorded groups are submitted once, including hidden groups, with busy protection, retained values on failure, retry and idle Escape or Cancel. Test unchanged observations, selected infusion, updated history rating and focus restoration to the opener or visible switch.
- [x] 4.3 Exercise an actual history link and direct navigation in `browser/history.spec.js` and `browser/review.spec.js`. Target actions by accessible name, return from phone Details before choosing another row and compare the saved record and local draft before and after browsing. Run the owner route tests and both journeys against the disposable setup.

## 5. Public review

After group 3, this group can proceed alongside group 4 and owns `pages/share/[token].tsx`, dedicated public tests and `browser/share.spec.js`. Leave shared test files with their named owners.

- [x] 5.1 Give the public branch its own paper surface, brand and language control outside the private providers. Use the same result with no action slots. Test both tracked and untracked views for anonymous and signed-in visitors, including no reserved action space, private navigation, owner identity, private requests or local draft access.
- [x] 5.2 Verify public-only loading, localized failure and revalidation on focus and `pageshow` through trash and restoration. Exercise filtering, pane changes, rotation and language switching in `browser/share.spec.js` with accessible owner-side trash targeting. Run the public tests and sharing journey against the disposable setup.

## 6. Production comparisons

After groups 4 and 5, the group 3 integrator owns combined page stories, catalog checks, language coverage and visual references.

- [x] 6.1 Use real production headers and action components in the permanent review stories with local deterministic data and no prototype imports. Exercise owner, archived and public access, correction focus and errors, loading and unavailable states. Check the typed stories in both languages and update the story guide for the permanent examples.
- [x] 6.2 Match B with the Spring Mist fixture, the `liveDraft` wheel and save mapping, four stars, notes, Lemon in both groups, 80 °C and 20 s in the first, and 85 °C, 150 ml, 4 g and 30 s in the second. Assert seven combined highlights and the exact four IDs for infusion 2, then reset and verify every chip and reading stays in place.
- [x] 6.3 Inspect the permanent stories with `npm run storybook` against all ten [reference images](design.md#approved-reference). Check live and saved alignment with identical wheel data, both languages, both filter states and expanded phone Details. Verify actual interactions, keyboard order, contrast and focus. Update the catalog and language checks where needed and record any differences.

## 7. Combined verification and cleanup

The integrator runs these checks after group 6 and owns any reviewed reference updates and removal of the temporary story.

- [x] 7.1 Run `npm run verify:design` on Node 24. Follow `verification/README.md`, preserve mismatch evidence and review boards 4 and 8 against the selected layout and board 19 for comparison behavior. Check live and unrelated boards for regressions. If needed, run `npm run build-storybook` and `TEA_CANDIDATES=1 npm run test:boards`. Accept only inspected, intended visual changes, document them and rerun verification to confirm a pass.
- [x] 7.2 Run `npm run build` and the combined journeys with the repository README's disposable Compose environment and mock OAuth. Use `MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8321 npm run browser -- browser/history.spec.js browser/review.spec.js browser/share.spec.js browser/language.spec.js browser/responsive.spec.js browser/phone.spec.js` with the actual gateway port. Record passes, skips, failures and remaining device coverage separately.
- [x] 7.3 As the final Apply step after successful production comparison and verification, recheck local edits and imports, then remove only `frontend/stories/SavedTastingPrototype.stories.tsx` from the repository root. Preserve shared fixtures and the change's reference images. Rerun `npm run verify:design` from `frontend/`, check the rebuilt catalog for the permanent stories and absence of `pages-prototypes-saved-tasting--b`, and record the stories checked, results and any gaps.

## Apply verification

- Checkout `/Users/Andrii/Code/Pet/tea-taster`, base `acab5b279fffeba101057359f6307f8c00ca90d7`. Compared `pages-review--saved-workspace` with B revision 1 in Storybook. All ten states matched pixel-for-pixel when captured side by side with the same browser, pointer and focus. The stored captures also showed transient hover, touch and focus differences. Checked `pages-review--filter-and-reset`, `--archived`, `--correction-failure`, `--twenty-groups`, `--partial`, `--missing-wheel`, `--untracked`, public states, `organisms-review-controls--centered`, `molecules--rating` and `foundations-paper--page-background`.
- Reviewed the revised paper canvas on boards 2, 3, 5–7, 11, 14, 15 and 17, the saved workspace on 4 and 8, the rating example and paper on 9, and localized review ordering and paper on 19. Preserved all live tasting baselines. Board 16 intermittently differs on chip edges. The seven-pixel variant reproduced on the clean checkout with an identical PNG checksum. No tolerance changes.
- The user extended the background to all pages during Apply. Verified the same original 512 px tile on app pages, 404 and the admin login through the disposable gateway. Django login and authenticated admin template tests passed with all five tests in `tea.tests`. The app build and all 29 Playwright journeys passed with no skips. Phone input was simulated without physical device testing.
- Before cleanup, `npm run verify:design` passed with 64 unit tests, 163 catalog checks and 19 visual boards including the unchanged board 16. The final implementation draws one full-page layer and checks that the texture decodes before taking board screenshots. Confirmed the selected story's original blob and no dependent imports. Removed only `frontend/stories/SavedTastingPrototype.stories.tsx` from the prototype files, retaining the shared fixtures and ten reference images.
- After removal, both the running and rebuilt indexes omitted `pages-prototypes-saved-tasting--b`. Reopened Saved Workspace, Filter And Reset, Public, Archived, Untracked, History and Page Background. The second `npm run verify:design` passed lint, types, 64 unit tests and 162 catalog checks, then reproduced the pre-existing seven-pixel difference on board 16. The captured image matched the clean checkout exactly. The full `npm run test:boards -- --workers=1` rerun passed all 19 comparisons with unchanged tolerances.
