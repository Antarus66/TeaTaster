# Tasks

## 1. Shared paper and scroll components

- [ ] 1.1 Add deterministic local fiber, weave, leaf and landscape assets and opt-in paper surface styling in `frontend/design-system/`. Document the surface and show it alongside the unchanged default in a typed Foundations story. For token changes run `npm run tokens`, include generated CSS and verify `npm run tokens -- --check`. Check the paper at actual size with external requests blocked.
- [ ] 1.2 Compose the hanging-scroll Panel, compact paper treatment and ruled InfusionGroup from shared controls and semantic roles. Document the variants in Components.md and add typed stories for mounted and compact examples. Verify centered titles, keyboard focus, readable errors, active and empty states, long labels and collapsing landscapes in both languages.

## 2. Live tasting integration

- [ ] 2.1 Apply the shared treatment to the live Layout, header, details form and selection tray. Keep wheel measurement, tracking and form state with their existing owners. Add a permanent Live tasting story using the approved Spring Mist draft with infusion 2 at 85 °C, 150 ml, 4 g and 30 s. Verify the 840 px wheel centered at (720, 474), paired 270 px frames, independent scrolling and unobstructed Save at 1440 × 900.
- [ ] 2.2 Adapt the active panel for tablets and short landscape, then the summary, tray, expanded form and footer for phones. Extend responsive and phone browser assertions to verify the 358 px wheel at 390 × 844, 44 px touch targets, rotation, reduced height, preserved edits and no document scrolling at the sizes in the [spec](specs/aroma-tasting-layout/spec.md).
- [ ] 2.3 Update permanent Live tasting and Selections stories with interaction checks for guest, pending, disabled Save, inline tea validation, untracked, empty and crowded states. Exercise selection, infusion switching, removal and focus recovery. Verify long content displaces the art and the last chip and error remain reachable without moving the wheel.

## 3. Comparison and handoff

- [ ] 3.1 From `frontend/` run `npm run storybook`. Compare the production story to B revision 1 and all four [approved images](design.md#approved-reference) at their recorded sizes. Check grain, frame ends, typography, wrapping, contrast, original colors and keyboard interaction. Record the story IDs, differences and outcomes.
- [ ] 3.2 Follow `frontend/verification/README.md`. Build Storybook and inspect `TEA_CANDIDATES=1 npm run test:boards` for boards 1, 10, 12, 13, 16, 18 and any changed Foundations examples. Accept only individually reviewed intentional updates. Run `npm run verify:design`, `npm run build` and the app, tracking, responsive, phone, save and token browser journeys against the disposable mock OAuth environment. Record failures and skips separately and verify unrelated screens retain their styling.
- [ ] 3.3 After the production replacement passes comparison and verification, Apply must check references and local edits, then remove only `frontend/stories/PaperPrototype.stories.tsx` and its exclusive `frontend/stories/PaperPrototypeArt.ts` from the source checkout. Preserve shared fixtures and the approved references. Rebuild and recheck the catalog with `npm run verify:design`, confirm the temporary story ID is absent and the permanent stories still work, and record cleanup and verification results.
