# Tasks

## 1. Shared range control

This group can start independently using the current controlled range API. It owns shared range styles, control tests, documentation and the typed control story.

- [x] 1.1 Update `InfusionRanges` presentation in `frontend/design-system/components.module.css` using existing tokens. Update `Components.md` and `AssignmentControls.stories.tsx`. Check RangeButtons in both languages for a pale active surface, muted inactive labels, hover, visible focus, occupancy dots and separate targets of at least 44 × 44 px.
- [x] 1.2 Verify `frontend/tests/assignmentControls.test.jsx` and the story cover controlled range changes, one pressed state, simultaneous occupied descriptions and direct pointer and keyboard activation. Extend coverage where missing and run the focused tests.

## 2. Dialog and permanent coverage

After group 1, integrate the header and guidance together in `frontend/components/AssignInfusions.tsx` and its CSS module. Coordinate tests and story launch steps with `compact-tasting-details` per [Impact](proposal.md#impact).

- [x] 2.1 Place the complete range group beside the title on desktop and below it on phones. Update the typed production stories in `frontend/stories/AssignInfusions.stories.tsx` with the [approved staged fixture](design.md#approved-reference). Check first enable, partially assigned, complete, empty and crowded states in both languages, including the sticky number header and reachable actions.
- [x] 2.2 Remove visible row prompts, retain accessible descriptions for incomplete rows and use one muted footer status. Update `frontend/tests/Tracking.test.jsx` to verify the hint and Confirm state on assignment, clearing, switching ranges and removal. Verify hidden restored picks and the empty state still work.
- [x] 2.3 Extend affected journeys in `frontend/browser/{tracking,language,phone,responsive}.spec.js` as applicable. Run them to check the footer against the draft notice color, row visibility, keyboard and touch targets, selections spanning 1 and 20, translated layout, cancellation and confirmed persistence.

## 3. Combined verification and cleanup

After group 2, the integration owner verifies the complete dialog before removing the temporary files.

- [x] 3.1 From `frontend/`, run `npm run storybook` and compare the permanent dialog with `pages-prototypes-infusion-navigation--b` and the four saved captures at 1440 × 900 and 390 × 844. Inspect 320 × 568 and short landscape in both languages. Check no horizontal overflow or overlapping targets, run `npm run verify:design` and affected browser journeys, review differences per `verification/README.md` and record results and gaps.
- [x] 3.2 Once comparison and verification pass, check references and local edits in the source checkout. Remove only `frontend/stories/InfusionNavigationPrototype.stories.tsx` and `frontend/stories/InfusionNavigationPrototype.module.css`. Preserve the shared fixture and saved captures. Rerun `npm run verify:design`, confirm the temporary ID is absent from the refreshed catalog, reopen the permanent stories and record removals, story IDs and results here.

## Verification record

On main at d47ccf4, the compact details change had already moved assignment to automatic entry. The delta retains that contract. The production Partial story matched B pixel for pixel at 1440 × 900, 390 × 844 and 320 × 568 in English and Ukrainian. Checked first enable, completion, empty, crowded, partial and short landscape behavior. Eight affected browser journeys passed. Touch checks used emulation.

Concurrent changes in the shared checkout produced catalog load failures and unrelated visual differences. Repeated verification on an isolated copy of d47ccf4 with the assignment changes. All 60 unit tests, 142 catalog checks and 19 board checks passed. An earlier separate crowded-board run differed by seven pixels and matched the unmodified commit byte for byte. No baseline changes.

Verified file ownership and removed only frontend/stories/InfusionNavigationPrototype.stories.tsx and frontend/stories/InfusionNavigationPrototype.module.css from /Users/Andrii/Code/Pet/tea-taster and the isolated verification copy. Kept the shared fixture and all four references.

After cleanup, both the refreshed development catalog and isolated static index omitted `pages-prototypes-infusion-navigation--b`. Verified `molecules-assignment-controls--range-buttons`, `molecules-assignment-controls--cells-and-removal` and `pages-live-tasting-assign-infusions--{editing,partial,first-enable,empty,crowded}`. Reopened the five dialog stories and exercised the staged fixture again. The production build passed. The isolated post-cleanup verify:design run passed lint, type checking, 60 unit tests and 141 catalog checks. 18 of 19 boards passed. Board 16 reproduced the same seven one-level color differences on a serial rerun. Its actual PNG matched the clean d47ccf4 render byte for byte (SHA-256 46b24ea56a3cccfb8465b72e06e412a5864e2b780270ac4eef52d28d0c45bc57). This pre-existing intermittent mismatch remains unresolved.
