# Tasks

## 1. Shared paper and scroll components

- [x] 1.1 Add deterministic local fiber, weave, leaf and landscape assets and opt-in paper surface styling in `frontend/design-system/`. Document the surface and show it alongside the unchanged default in a typed Foundations story. For token changes run `npm run tokens`, include generated CSS and verify `npm run tokens -- --check`. Check the paper at actual size with external requests blocked.
- [x] 1.2 Compose the hanging-scroll Panel, compact paper treatment and ruled InfusionGroup from shared controls and semantic roles. Document the variants in Components.md and add typed stories for mounted and compact examples. Verify centered titles, keyboard focus, readable errors, active and empty states, long labels and collapsing landscapes in both languages.

## 2. Live tasting integration

- [x] 2.1 Apply the shared treatment to the live Layout, header, details form and selection tray. Keep wheel measurement, tracking and form state with their existing owners. Add a permanent Live tasting story using the approved Spring Mist draft with infusion 2 at 85 °C, 150 ml, 4 g and 30 s. Verify the 840 px wheel centered at (720, 474), paired 270 px frames, independent scrolling and unobstructed Save at 1440 × 900.
- [x] 2.2 Adapt the active panel for tablets and short landscape, then the summary, tray, expanded form and footer for phones. Extend responsive and phone browser assertions to verify the 358 px wheel at 390 × 844, 44 px touch targets, rotation, reduced height, preserved edits and no document scrolling at the sizes in the [spec](specs/aroma-tasting-layout/spec.md).
- [x] 2.3 Update permanent Live tasting and Selections stories with interaction checks for guest, pending, disabled Save, inline tea validation, untracked, empty and crowded states. Exercise selection, infusion switching, removal and focus recovery. Verify long content displaces the art and the last chip and error remain reachable without moving the wheel.

## 3. Comparison and handoff

- [x] 3.1 From `frontend/` run `npm run storybook`. Compare the production story to B revision 1 and all four [approved images](design.md#approved-reference) at their recorded sizes. Check grain, frame ends, typography, wrapping, contrast, original colors and keyboard interaction. Record the story IDs, differences and outcomes.
- [x] 3.2 Follow `frontend/verification/README.md`. Build Storybook and inspect `TEA_CANDIDATES=1 npm run test:boards` for boards 1, 10, 12, 13, 16, 18 and any changed Foundations examples. Accept only individually reviewed intentional updates. Run `npm run verify:design`, `npm run build` and the app, tracking, responsive, phone, save and token browser journeys against the disposable mock OAuth environment. Record failures and skips separately and verify unrelated screens retain their styling.
- [x] 3.3 After the production replacement passes comparison and verification, Apply must check references and local edits, then remove only `frontend/stories/PaperPrototype.stories.tsx` and its exclusive `frontend/stories/PaperPrototypeArt.ts` from the source checkout. Preserve shared fixtures and the approved references. Rebuild and recheck the catalog with `npm run verify:design`, confirm the temporary story ID is absent and the permanent stories still work, and record cleanup and verification results.

## Review of revision 1

Compared `pages-live-tasting--hanging-scrolls` in the integration checkout
with `pages-prototypes-paper--b` in the source checkout and the four
[approved images](design.md#approved-reference). Ran both catalogs with
`npm run storybook`. The English and Ukrainian views at 1440 × 900 keep the
840 px wheel centered at (720, 474), 270 px frames, centered dividers,
readable fields and an unobstructed Save. At 390 × 844 the wheel is 358 px,
the paper summary is 44 px tall and Ukrainian shortcuts wrap above the tray.
The static fiber tile preserves the grain. Minor differences from the
reference include roller shadows and wash edges. The wheel retains the
regular subcategory weight from the integrated wheel update. The source
checkout also had independent chip work during comparison.

Reviewed `foundations-paper--surfaces`, the mounted, crowded and compact
`organisms-scroll` stories, and the English, Ukrainian, expanded, guest,
pending and desktop validation examples under `pages-live-tasting`. Checked
workspace, empty, untracked, crowded and overflow under `pages-selections`.
Keyboard selection, switching infusions and removing Lemon returned focus to
the next chip. Errors, the last chip and Save remained reachable. Verified
both regions in each language at 320 × 568, 390 × 844, 740 × 360,
768 × 1024 and 1024 × 768 with no document overflow. Touch and reduced
keyboard height were simulated in Chromium.

Reviewed Storybook candidates for boards 1 and 18 (validation and wrapping),
10 (empty), 12 and 13 (phone), and 16 (crowded). Only those six changed.
The other 13, including Foundations, matched the existing PNGs byte for byte.
A first comparison flagged one antialiased pixel at (25, 178) on board 18.
Moved the existing rounding checks with the validation outline and number
control, keeping the same pixel counts and channel limits. Confirmed an
adjacent one-level difference still fails. Regression checks also caught
undersized touch controls and a gap above Save after the landscape vanished.
Both were corrected in the shared scroll styles.

## Verification and cleanup

In `/Users/Andrii/Code/Pet/tt-scroll-r1/integration`, `npm run verify:design`
passed lint, types, generated tokens, 51 unit tests, 111 catalog checks and
19 board comparisons. The production build passed. All 68 browser journeys
passed on the disposable mock OAuth gateway, including the 29 app, tracking,
responsive, phone, save and token checks. No skips. Django passed 25 tests,
the migration checks and schema validation.

After approval of the scrolls, the user requested removal of pick counts.
The headings now retain the infusion number and current marker. Reviewed
the updated examples in English and Ukrainian on desktop and phone. Verified
the whole-chip removal behavior from main alongside the scrolls. Reviewed
the combined chip layout on boards 1, 12, 13, 16 and 18.

Apply checked the two original files against the review hashes and confirmed
that no other source imported the temporary artwork. Removed only
`frontend/stories/PaperPrototype.stories.tsx` and
`frontend/stories/PaperPrototypeArt.ts` from
`/Users/Andrii/Code/Pet/tea-taster`. Kept both shared fixtures, the
permanent stories and all four approved revision 1 screenshots.

Both refreshed Storybook indexes and the rebuilt static catalog excluded
`pages-prototypes-paper--b`. Reopened `pages-live-tasting--hanging-scrolls`
in both languages and sizes and verified keyboard and touch removal.
Rechecked `foundations-paper--surfaces`, `organisms-scroll--mounted`,
`organisms-scroll--compact`, `pages-selections--repeated-choice`,
`pages-selections--unnumbered` and `pages-selections--crowded`.
Post-cleanup `npm run verify:design` passed with 53 unit tests, 119 catalog
checks and 19 visual boards. The production build and all 68 browser journeys
passed on the combined checkout with no skips.
