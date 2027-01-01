# Tasks

## 1. Preserve the selected renders

No other change is required. This group reads the original checkout and writes only comparison evidence. It can run alongside isolated component work if the source being captured stays unchanged.

- [x] 1.1 From `frontend/` with Node 24, run `npm run storybook` and open `pages-prototypes-scroll-materials--a` and `pages-live-tasting--hanging-scrolls`. Confirm the same measured draft and compare the two local WebPs byte for byte with the [selected artwork](design.md#selected-design).
- [x] 1.2 Before changing the rendered workspace, capture both stories losslessly at the same browser scale, language and viewport. Match the six selected states, record panel and wheel bounds and save the original Woven, saved review and tracing examples for comparison.

## 2. Extend and verify the shared scroll

The design system owns `frontend/src/design-system/` and the component cases in `frontend/.storybook/catalog.spec.mjs`. Complete this group before live integration. Coordinate shared documentation and catalog edits with the changes listed in the [proposal](proposal.md#impact).

- [x] 2.1 Add the optional typed finish to `contracts.ts` and the existing `ScrollPanel`. Extend `ScrollPanel.test.jsx` to verify default and explicit Woven, Rolled paper, slot order, accessible name, ref identity, focus and retained edits across finish and compact changes. Run `npm run typecheck` and the component tests.
- [x] 2.2 Place the approved strips under `assets/paper/rollers/` and implement the scoped styling in `molecules/scroll/ScrollPanel/` using the existing theme and roller dimensions. Verify the default and plain panels remain unchanged. Check that the component imports no story assets or feature styles. If tokens change, run `npm run tokens`, include generated CSS and update Foundations.
- [x] 2.3 Add a typed Rolled paper example beside Comparison and Compact in `ScrollPanel.stories.tsx`. Inspect the production examples in Storybook with equal content, optional artwork, more fields, long labels and compact mode in English, Ukrainian and Czech. Confirm equal scroll extents and unchanged focus and footer access.
- [x] 2.4 Add catalog browser checks for stationary, noninteractive rolls, compact precedence even at desktop width, and missing top, bottom, both rolls or paper texture. Verify the solid fallback, unchanged bounds, keyboard access, touch targets and no broken image or extra announcement. Run the new cases and axe against the built catalog.
- [x] 2.5 Document the prop, default, clearance, compact behavior and asset ownership in `Components.md` and `assets/paper/README.md`. Check the example against the public export. Run `npm run verify:architecture` and `npm run verify:design` from `frontend/` and confirm no live screen has changed before adoption.

## 3. Adopt Rolled paper in live Full wheel

After groups 1 and 2, the tasting feature owns both uses in `LiveWorkspace.tsx`, its page stories and related browser assertions. Serialize shared catalog edits with group 2 and concurrent history and profile work.

- [x] 3.1 Opt both Tasting details and Selections into the shared finish in one change. Verify the same frame on each visible panel for guests, members, pending saves and each category destination. Check saved, public and tracing panels against their originals and confirm no page CSS or wheel changes.
- [x] 3.2 Extend the permanent typed `Pages/Live tasting/Hanging scrolls` example and relevant checks in `frontend/stories/tasting/` and `frontend/.storybook/catalog.spec.mjs`. Document them in `frontend/stories/README.md`. Inspect Guest, Pending, Inline Tea, Desktop Validation, Expanded and Selections Workspace, Empty, Crowded and Overflow with local data. Confirm the examples load without the study wrapper.
- [x] 3.3 Compare the permanent story to the frozen A captures and the original workspace. Verify both 270 × 840 panels and the 840 px wheel centered at (720, 474) at 1440 × 900. Check tall and short divider spacing, unchanged wheel artwork and labels, backgrounds, tips, landscape fades and keyboard focus at the original bounds.
- [x] 3.4 Exercise 768 × 1024, 1024 × 768, 740 × 360, 390 × 844 and 320 × 568. Cross 570/571 and 1120/1121 px widths and 490/491 and 780/781 px heights. Check one active frame where applicable, roller-free phone states, the 358 px collapsed wheel at 390 × 844, reachable actions and no page scroll or lost edits on rotation.
- [x] 3.5 Exercise Notes, New tea, validation, tracking, switching infusions, setting intensity, removing a chip and returning from both projections. Verify independent scrolling through the last group, unobstructed focus and errors, correct guest sign-in and member Save behavior, and pending restrictions. Cover English, Ukrainian and Czech with keyboard, pointer and touch.

## 4. Review the integrated change and retire the study

After group 3, one owner reviews visual references and the continuity inventory under `frontend/verification/`. Host captures can run independently. Merge only reviewed changes and keep catalog cleanup last.

- [x] 4.1 Follow the [visual guide](../../../../frontend/verification/README.md). Build Storybook and run `TEA_CANDIDATES=1 npm run test:boards` on macOS arm64 and Linux x64. Inspect all 19 comparisons. Allow only the approved panel decoration differences on 1, 10, 16 and 18. Check the wheel, controls, phone and review boards against their originals and retain evidence of any mismatch.
- [x] 4.2 Update only reviewed references, applicable checksums and documented evidence. Recheck the macOS whole-frame pairs for 1 and 18, retiring obsolete alternates or retaining only measured pairs with matching tests. Verify Linux wheel comparisons, run `node --test verification/visual/reference-host.test.mjs` and `npm run test:boards` with normal tolerances. Review permanent story IDs, tests and board hashes in the continuity inventory separately. Keep prototype IDs out of permanent coverage.
- [x] 4.3 Run `npm run verify:design` and `npm run verify:frontend` from `frontend/` and `npm run verify:journeys` against the disposable mock-OAuth gateway. Check the print, phone, responsive, save, tracking, intensity, live profile, review and share journeys. Record results and separate pre-existing failures from regressions. Use a clean verification copy without the temporary study if its extra ID prevents checking the permanent inventory.
- [x] 4.4 During Apply only, after permanent parity and verification, check for remaining imports and unrelated local edits. Remove only `ScrollMaterialsPrototype.stories.tsx`, `Materials.module.css`, `rollers/paper-head.webp` and `rollers/paper-foot.webp` from `frontend/stories/ScrollMaterialsPrototype/`. Preserve `LiveFixture.tsx`, the production artwork and this change's references. Rebuild and recheck Storybook, confirm the study ID is absent and permanent examples still pass, rerun the combined checks and record removed paths, stories, ownership, the four quality decisions, TypeScript review, results and any gaps.

## 5. Add the selected B and C alternatives

- [x] 5.1 Replace the provisional finish prop with one typed appearance, share the sheet and add both roller pairs, component tests, documentation and selectable Storybook examples.
- [x] 5.2 Migrate both live panels together, retain A and verify all appearances, compact behavior and the live integration.

## 6. Use Celadon silk for live tasting

- [x] 6.1 Select C for both live panels, update the integration checks and review desktop roller differences on both hosts. Verify compact mode and keep Woven as the shared default.

## Apply evidence

- The design system owns the optional typed finish, scoped CSS, local WebPs and component tests. LiveWorkspace selects it at both call sites. The literal prop makes each choice readable. Compact precedence and a stable section keep behavior predictable. Styling and artwork stay together. The component has no dependency on the tasting feature. TypeScript review found no new effects, casts or state.
- Source checkout `/Users/Andrii/Code/Pet/tea-taster`. The unmodified production example and study were captured before integration. Both source WebPs matched the selected files exactly. An isolated copy of `a5e5825a` plus the shared change passed all 19 original visual boards. The focused component suite passed both unit tests and four catalog checks, including failed artwork requests.
- In the integrated workspace the permanent `pages-live-tasting--hanging-scrolls` matched both selected desktop renders pixel for pixel. English and Ukrainian keyboard, touch, validation, edit retention, infusion, removal, responsive and axe checks passed on desktop and phone. Equal-size isolated comparisons found zero changed channels on compact Selections, the default panel comparison, private and public review, Taste profile and 3D tracing.
- Verified 27 live examples across English, Ukrainian and Czech on the source checkout. Guest, pending, inline tea, desktop validation, expanded Details, Workspace, Empty, Crowded and Overflow all use the shared finish. Overflow reaches the final chip of infusion 20.
- Reviewed all 19 boards on macOS arm64 and Linux x64. Only 1, 10, 16 and 18 changed, with zero changed pixels across the center region from x=300 through 1139. Both normal pixel comparisons passed 19/19. The emulated Linux run needed longer browser waits. Updated only these references and their digests, removed obsolete whole-frame paper alternates and kept wheel tolerances. The four reference-host tests passed.
- The initial isolated frontend verification on `a5e5825a` passed the production build, continuity checks, 669 unit tests, 632 catalog checks and 19 boards. Concurrent history and wheel edits affected the shared checkout. The initial gateway expected Flowing hues where the default was Shino. Repeated verification on `d41d9aef` with its corresponding fixture updates and this change. With three Vitest workers all 707 tests passed. Of 695 catalog cases, 692 passed together and the Ukrainian provider tooltip, glaze drag and desktop hover cases passed on focused rerun. All 19 macOS boards passed again.
- The production build passed on `d41d9aef`. The disposable mock gateway passed 162 of 170 journeys together. All eight failures passed on focused runs, including account switching, language persistence, passive labels, wheel ordering, two intensity retry paths, publication and Ukrainian full-height layout. Some retries used longer browser timeouts. The profile styles test now waits for the selected wheel to appear and checks both live finishes before taking its draft snapshot. No production save or wheel behavior changed.
- After parity, reference checks and the source import search, removed the four exclusive paths under `frontend/stories/ScrollMaterialsPrototype/` listed in task 4.4. The typed permanent stories, shared LiveFixture, production images and approved design references remain in place.
- Post-cleanup verification on the source checkout confirmed the study ID is absent in both the development and static indexes. Reopened `organisms-scroll-panel--rolled-paper`, `organisms-scroll-panel--comparison`, `organisms-scroll-panel--compact` and `pages-live-tasting--hanging-scrolls`. Both locales passed the desktop and phone interaction and axe checks again. All 19 board comparisons passed independently, as did the reference host tests and register check.
- The final shared `npm run verify:design` passed lint, type checking and 775 unit tests. It exited with 727 of 736 catalog checks passing. Profile preview contrast passed on rerun. The wheel catalog changed during the run in `b0ed4be2` (21 to 32 entries). Rebuilt the static catalog and reran the affected tests, including all original wheel and reading pane cases. Both focused runs passed (13/13 and 9/9 with overlap). Every failed case passed on rerun. The combined design and gateway runs did not each pass in one invocation.

### Additional appearances

- Replaced the provisional `finish` prop at all scroll call sites. One optional literal union makes the choice explicit. The design system keeps each roller pair together and shares the ruled sheet. LiveWorkspace still chooses Rolled paper twice. Omission gives Woven and compact mode suppresses artwork for every value. No data or preference change.
- Regenerated the original study artwork from its seeded source and verified both paper WebPs byte for byte. Compared both roller areas against A, B and C at 1440 × 900 in the live fixture. All roller pixels matched. The A and B full captures matched exactly. C differed by 30 pixels inside Selections, outside the rollers.
- Verified the Storybook selector in the manager through all four values with an edited field. Rolled Paper, Pale Bamboo and Celadon Silk passed checks for both images, overflow, focus and compact mode at desktop and phone widths in English, Ukrainian and Czech. All three passed the missing-artwork and axe checks on the development server. Both component tests passed. The isolated gateway journey verified two visible Rolled paper panels on Shino, Cloudy Mountains and Citrus.
- Formatting for changed sources, lint, type checking and the static Storybook build passed. All 10 focused static catalog checks passed, including Comparison, Compact, Rolled Paper, Pale Bamboo, Celadon Silk, Hanging scrolls, public coverage and three image failure tests. The aggregate frontend run stopped at a formatting test timeout. All 45 architecture checks passed on rerun with a longer timeout. The aggregate design run passed 773 of 777 unit tests. Four wheel tests timed out and passed on focused reruns (17 parity tests plus 9 Result and ScrollPanel tests). The full catalog and board suite were not rerun for this extension.

### Celadon silk selection

- The live workspace explicitly selects the existing typed `celadon-silk` value on Details and Selections. The design system continues to own the shared sheet, compact behavior and both roller images. The default, component API and review consumers stay unchanged.
- The 1440 × 900 Hanging scrolls capture matched the selected C reference pixel for pixel. On boards 1, 10, 16 and 18, all 21,534 changed pixels per macOS board and 21,536 per Linux board were inside the roller strips. Updated only those desktop references and their digests for this switch. Both Linux phone captures were unchanged. The four reference host tests and board digest checks passed.
- English and Ukrainian desktop and phone interaction checks passed, including focus, notes, infusions, removal, validation, resizing and axe. The gateway journey passed with both Celadon silk panels on Shino, Cloudy Mountains and Citrus. All 10 targeted catalog checks passed. The macOS comparison passed 18 of 19 boards together and the History comparison passed on retry.
- The frontend check passed architecture and stopped at Prettier in unrelated `browser/history/historyFilters.spec.js`. All files edited for this switch passed formatting. Lint, type checking and all 777 unit tests passed in the design run.
- All six Linux comparisons passed against the reviewed references. The full catalog passed 805 of 807 checks together. Both header hover checks passed on focused rerun at 1440 and 390 px. The combined design command exited at the catalog stage, so the visual board results above come from separate runs.

### Later integrated verification

The history-profile candidate was based on `5163e468`, a descendant of the
Celadon silk implementation `c67348b0`. The scroll component and tasting
feature sources did not change between those revisions or in the history
integration through `cf36d488`. Its [post-retirement verification](../2027-01-01-add-tasting-history-profiles/verification.md)
records a full passing `npm run verify:design`, `npm run verify:frontend`,
and all 173 `npm run verify:journeys` cases on the integrated candidate.
The earlier targeted Celadon silk, viewport and gateway evidence above remains
the specific comparison for this change; the later full runs resolve the
combined-run gaps recorded at the original checkpoint.
