# Tasks

## 1. Shared renderer

No external prerequisite. Serialize AromaCircle edits with intensity gesture work.

- [x] 1.1 Check the shared theme, versioned fill and wheel tokens against C3. Record pre-change visual differences and reuse existing styling.
- [x] 1.2 In AromaCircle derive the selected outer radius from the normal and dashed radii. Share one path between fill and emphasis. Verify 995 versus 980, fixed ring at 965, continuous stroke and unchanged inner choices.

## 2. Permanent coverage

Browser tests may be prepared independently. Run integrated checks after 1.2 and coordinate page story edits with profile views.

- [x] 2.1 Cover single and adjacent selections, hover, keyboard focus, deselection and read-only filters in typed production Live tasting and Review stories. Compare with C3 via npm run storybook in English and Ukrainian on desktop and phone.
- [x] 2.2 Verify extended-tip taps, mouse and keyboard toggles, long press, chip removal, infusion switching and immutable history in browser journeys.

## 3. Verification and cleanup

Complete group 2 before removing any preview.

- [x] 3.1 From frontend run npm run verify:design and relevant app, phone and review journeys. Inspect differences per verification/README.md and resolve regressions without accepting unrelated baseline drift.
- [x] 3.2 After production parity is verified, remove only frontend/stories/WheelBorderPrototype.stories.tsx during Apply. Recheck the catalog index, permanent stories and design verification. Record results and any gaps.

## Verification record

- Source checkout `/Users/Andrii/Code/Pet/tea-taster` at ba89e1a with concurrent local edits. Pre-change boards passed 19/19. The live C3 revision 3 wheel and production `pages-live-tasting--deep-grain` produced identical screenshots in English and Ukrainian at 1440 × 900 and 390 × 844. The shared paper treatment had changed since the proposal screenshots.
- Inspected seven affected boards (1, 4, 8, 12, 13, 16, 18) and updated only these references. All 19 passed. All 22 mock OAuth app, phone, intensity and review journeys passed. Pre-cleanup design verification passed through unit checks. The catalog passed 173 cases and the unrelated Action Row timeout passed on standalone retry.
- Removed only `frontend/stories/WheelBorderPrototype.stories.tsx` after comparison. Retained the shared fixture and proposal screenshots.
- After cleanup the live and built indexes excluded the prototype. Reopened `pages-live-tasting--deep-grain`, `pages-live-tasting--adjacent-selections` and `pages-review--filter-and-reset` in both locales and sizes. Concurrent grain changes affected only radii below 330 in the matched wheel captures. The outer segments remained pixel-identical.
- Shared catalog verification hit an Avatar failure. Repeated `npm run verify:design` in an isolated copy of frontend with the current workspace references after confirming their decoded pixels matched the isolated render. All 76 unit tests, 173 catalog checks and 19 visual boards passed. Phone input was simulated in Chromium.
