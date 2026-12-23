# Tasks

## 1. Build the two independent design system components

Tasks 1.1–1.2 own landscape files and can run alongside 1.3–1.4, which own new panel files. Use the [agreed interface](design.md#decisions) and separate stories and tests. Leave shared exports and existing styles to the integration owner.

- [x] 1.1 Prepare the ten named local illustrations under the design system, retaining the original hills and bird valley. Document asset origins and compare each at 320 × 112 with the approved gallery for orientation, transparency, proportions and fading.
- [x] 1.2 Add the typed standalone `Landscape` and its story. Test all keys, stable rendering, proportional resizing and missing artwork. Verify that only the requested image loads in isolation and that it cannot intercept input, enter the tab order or produce a broken image indicator.
- [x] 1.3 Build `ScrollPanel` around the existing paper treatment with one root, stationary rollers, an accessible localized title, toolbar, content ref, optional decoration and footer. Add typed examples documenting full and compact use. Test that omitting slots reserves no rows and switching presentation preserves edits and focus.
- [x] 1.4 Implement the flexible closing space using a sample decoration and test short and overflowing panels side by side. Verify the last item, focus ring and footer remain reachable, scroll extent matches the undecorated crowded panel and shortening content restores the decoration independently.

## 2. Integrate and verify the public components

After both parts of group 1 pass, one owner updates shared design system files, permanent stories and catalog tests. Coordinate any edits to `Scroll.module.css` with `compact-tasting-details` before touching it.

- [x] 2.1 Export both components and the scene type through the design system entry point and contracts. Update `Components.md` and the existing Scroll story with public examples. Typecheck a standalone consumer with no tasting provider, private styles or extra roller markup and check that plain `Panel` still renders unchanged.
- [x] 2.2 Verify shared color, typography and spacing roles in the real theme. If token definitions change, run `npm run tokens` from `frontend/`, include generated CSS and update the Foundations overview. Check freshness with `npm run tokens -- --check`.
- [x] 2.3 Build the permanent bilingual Spring Mist comparison using the ten labeled scenes and an initial sail. Extend `.storybook/catalog.spec.mjs` to check selection, caption, keyboard and touch, phone navigation wrapping at both ends, and the same scene disappearing and returning across two, six and two infusions.
- [x] 2.4 Inspect the shared stories with `npm run storybook` in English and Ukrainian at 1440 × 900 and 390 × 844. Check empty, validation, disabled, long-label, overflow and undecorated states. Run `npm run verify:design` and resolve shared component regressions before migrating consumers.

## 3. Migrate the live tasting workspace

Group 3 requires the verified public API from group 2. Serialize shared route, style, story and test edits with `compact-tasting-details`, preserving its latest verified form and tracking arrangement.

- [x] 3.1 Migrate `new-degustation.tsx`, Save, Tracking and the selection tray to the public panel slots. Remove duplicate roller markup, frame positioning in `Phone.module.css`, obsolete pseudo-element art and private scroll imports. Check the live and selection stories for mountains above member Save, birds below choices, guest guidance and no live scene controls.
- [x] 3.2 Extend live fixtures and tests for independent scrolling, error focus, disabled and pending Save, current infusion reveal and removal of the final chip. At 1440 × 725 verify that crowded panels have no extra gap above Save. Check Details toggling preserves draft values and phone form submission.
- [x] 3.3 Update responsive checks and document the live defaults alongside the panel examples. At 1440 × 900 verify an 840 px wheel centered at (720, 474). At 390 × 844 check a 358 px wheel, 44 px Details control and no landscape or rollers. Exercise 320 × 568, 740 × 360, 768 × 1024 and 1024 × 768 with rotation and reduced height, checking active frames, wheel identity, edits and reachable controls.

## 4. Compare the integrated result and retire the study

After group 3, the integration owner verifies the complete workspace before removing the selected prototype.

- [x] 4.1 Compare the permanent gallery and panels against all four [Option A references](design.md#approved-reference) and the original Storybook example. Record story IDs, both locales, both sizes and any differences, including current theme reflow. Review boards 1, 10, 12, 13, 16 and 18 per `frontend/verification/README.md` and explain any intentional baseline changes.
- [x] 4.2 From `frontend/`, inspect the integrated stories with `npm run storybook`, run `npm run verify:design` and `npm run build`, then run the relevant app, language, phone, responsive, tracking, save and token browser journeys against the disposable mock OAuth environment. Record results and any coverage gaps.
- [x] 4.3 After the comparison and verification pass, Apply must check for unrelated edits and remaining imports, then remove only `frontend/stories/LandscapePrototype.stories.tsx`, `frontend/stories/LandscapePrototype.module.css` and `frontend/stories/LandscapePrototypeArt.ts` from the source checkout and any working copies created for this change. Preserve shared fixtures, permanent assets and references. Rerun `npm run verify:design`, confirm the prototype ID is absent from the rebuilt index, reopen the permanent stories and record the results.

## Apply verification

Checked in `/Users/Andrii/Code/Pet/tea-taster` on top of the compact tasting layout at `d47ccf4`. Production illustrations are independent local assets. The page supplies just `hills` and `valley` after measuring a non-phone viewport. No scene selection controls or preference storage are included in the live route.

### Comparison

- Compared `organisms-ink-landscapes--closing-wash` with `pages-prototypes-landscape--a` (A, revision 1) at 1440 × 900 and 390 × 844 in English and Ukrainian. All four full-page comparisons matched pixel for pixel under the current theme. All ten scenes, the caption, keyboard and touch selection, wrapping phone navigation and the two/six group toggle passed.
- Compared with the four [saved images](design.md#approved-reference). Lora changes text metrics and wrapping from the original Georgia captures. Full phone gallery heights are 1173 px in English and 1174 px in Ukrainian, originally 1171 px. With the original heading font temporarily restored in the comparison browser, both desktop references matched exactly. The phone samples matched through the painting, with differences in the controls and tiles below it shared by the prototype and permanent gallery.
- Reviewed boards 1, 10, 12, 13, 16 and 18 for validation, empty and crowded selections, wheel placement, footer spacing and translated phone controls. Corrected the phone tray gap and aligned the ink fade with the original free space. All 19 board checks passed without changing references.
- Checked `atoms-landscape--standalone`, `organisms-scroll-panel--comparison`, `organisms-scroll-panel--compact` and `organisms-scroll--mounted`, `--compact` and `--crowded`. Removing the image from the crowded example preserved the scroll extent, including without a footer. The standalone component requested just its named image and displayed no broken-image indicator on failure.
- Live coverage includes `pages-live-tasting--hanging-scrolls`, `--guest`, `--pending`, `--desktop-validation`, `--english`, `--ukrainian`, and `pages-selections--workspace`, `--empty`, `--crowded` and `--overflow`. Verified independent scrolling, error focus, disabled Save, current group reveal, chip removal and unchanged wheel geometry.

### Integrated checks

- Ran `npm run storybook` and exercised the stories in Chromium. A live workspace request trace recorded only hills and valley at 1440 × 900 across infusion changes and no landscape requests at 390 × 844 across Details toggles. The production JavaScript contains no gallery labels.
- `npm run build` passed. All 36 journeys in app, language, phone, responsive, tracking, save and tokens passed against the isolated mock OAuth project on port 8357. Rotation, touch and reduced height were simulated in Chromium.
- Rebuilt the catalog after an unrelated prototype disappeared during an initial coverage check. All 156 catalog checks passed on the rebuild.
- An intermittent board 16 comparison differed on seven chip-edge pixels by one channel level. Repeated the test on an unmodified export of `d47ccf4`. Five of six control runs showed the same seven pixels. The actual, expected and difference PNGs were byte-identical between the control failure and the integrated failure. Kept the original references and tolerances.
- The integrated `npm run verify:design` passed with 61 unit tests, 156 Storybook checks and all 19 boards before prototype removal.

### Prototype cleanup

Verified all three checksums against the source checkout before removal and found no remaining imports or other owners. Removed only `frontend/stories/LandscapePrototype.stories.tsx`, `frontend/stories/LandscapePrototype.module.css` and `frontend/stories/LandscapePrototypeArt.ts`. Kept the shared Spring Mist fixture, design system assets, comparison screenshots and unrelated studies. No separate working copy of the selected study was created.

Both the refreshed development index and rebuilt static index excluded the retired prototype. Reopened nine permanent stories at both viewport sizes in both languages, including the gallery, standalone artwork, both panel comparisons, all three Scroll stories, live Hanging scrolls and Selections Workspace. The four gallery captures still matched revision 1 under the current theme. The final `npm run verify:design` passed lint, types, 61 unit tests, the static build, 155 Storybook checks and 19 visual boards.
