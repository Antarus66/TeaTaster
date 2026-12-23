# Tasks

## 1. Shared form styling and coverage

This group can start independently of wheel work. Coordinate any edits to LiveTasting.stories.tsx with refine-wheel-lettering.

- [x] 1.1 Check Components.md, the token guide and Scroll stories. Confirm the existing 8 px gap and 10 px and 18 px tokens, then scope the tracking spacing and footer border changes to the wide member form in Scroll.module.css. Check 18 px on each side at 781 px height and compact tracking at 780 px, with no footer rule at either height.
- [x] 1.2 Verify the permanent typed Hanging scrolls story renders the approved state without prototype CSS. Add layout assertions for the divider and footer in the relevant browser or catalog tests and run them at standard and short desktop sizes. Confirm the phone and guest layouts retain their existing spacing.

## 2. Integration and cleanup

After group 1, use the permanent stories for comparison and keep the prototype available until verification succeeds.

- [x] 2.1 From frontend run `npm run storybook`. Compare Hanging scrolls and phone Details against B and the design captures in English, then inspect Ukrainian. Check Tracking off, Change infusion, Guest and Inline tea for focus, scrolling, errors and reachable Save where applicable.
- [x] 2.2 Run `npm run verify:design` and the relevant tracking and save browser journeys. Review visual differences under verification/README.md, record results and distinguish any unrelated failures without changing baselines merely to pass.
- [x] 2.3 After successful comparison and verification, check references and remove only frontend/stories/DetailsSpacingPrototype.stories.tsx. Confirm its ID is absent, reopen Hanging scrolls and the permanent phone stories, and record final results.

## Verification record

- Checkout `/Users/Andrii/Code/Pet/tea-taster`, base `02ffe87`. Captured B revision 1 before editing styles. Production Hanging scrolls matched B pixel for pixel in English and Ukrainian at 1440 × 900 and 390 × 844 with Details open. Guest captures also stayed identical. The older evidence differs only within the wheel after the lettering update.
- Checked Tracking off, Change infusion, Guest, Inline tea and Desktop validation. Confirmed 18 px on each side at 781 and 900 px high, compact spacing at 780 and 725, and no wide Save rule. Save stayed at y≈762 in the English reference.
- Reviewed boards 1, 10, 16 and 18 and updated only these left-panel changes. The previous right-panel discrepancy did not recur. Initial `npm run verify:design`, `npm run build` and 14 tracking, save and phone browser journeys passed using a disposable mock OAuth stack for the journeys.
- Removed only `frontend/stories/DetailsSpacingPrototype.stories.tsx` after the comparison and reference check. Shared fixtures remain in use.
- Confirmed the prototype ID was absent in the refreshed index. Reopened `pages-live-tasting--hanging-scrolls`, `pages-live-tasting--english`, `pages-live-tasting--ukrainian` and `pages-live-tasting--expanded`. The post-cleanup `npm run verify:design` passed including all 19 boards.
