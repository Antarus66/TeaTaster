# Tasks

## 1. Shared numbered checkbox

This group can start independently of the wheel changes. Coordinate shared exports and documentation with their owners. Use paths relative to `frontend/` below.

- [x] 1.1 Compose `InfusionColumnCheckbox` from the shared Checkbox under `src/design-system/molecules/brewing/`. Export it through the public entry, use existing tokens, document the controlled props in `Components.md` and verify the component type-checks without a tasting dependency.
- [x] 1.2 Add the approved instruction, action names and accessible selection counts to `src/shared/i18n/locales/{en,ua,cs}.json`. Verify locale parity and the exact Ukrainian text in [the design](design.md).
- [x] 1.3 Add typed component stories and tests for unchecked, mixed, checked, hover and keyboard focus. Verify a single 44 × 44 px or larger target, native mixed state, localized names and exactly one correct callback from the number, checkbox, touch, Space and Enter. Inspect these stories before integrating the control.

## 2. Assignment matrix

After group 1 passes, the tasting owner integrates the header and staged edits in `src/features/tasting/components/AssignInfusions/`. Keep its stories and journeys with this work.

- [x] 2.1 Derive each column state from the retained editable rows. Update their staged picks in a single operation. Test unselected, partial and full columns, sorted unique assignments, manual corrections, removed rows, hidden assignments, a single row and infusions 1 and 20.
- [x] 2.2 Place the instruction and five sticky numbered controls in the populated dialog. Verify alignment and reachable cells when scrolling, occupancy dots across all four ranges, incomplete guidance, Confirm availability and focus on Cancel after the last removal. Verify no header or instruction in the empty state.
- [x] 2.3 Update the permanent Assign infusions stories including First Enable, Partial, Crowded and Empty. Add an interactive example matching B2 and a resume case. Verify localized text, mixed-state changes, keyboard focus and the selected column after switching ranges and languages.
- [x] 2.4 Extend `browser/tasting/tracking.spec.js`, separating body checkbox counts from header counts. Run through a disposable seeded gateway. Test the actual tracking toggle, fill, clear, corrections, row removal, Cancel, Escape, backdrop and Confirm plus reload. Verify no premature draft write, no current-infusion switch, preserved hidden assignments and strengths, and unrated new occurrences.
- [x] 2.5 Extend and run the matrix journeys in `browser/account/language.spec.js` and `browser/visual/phone.spec.js`. Verify retained selections after relabeling, selection of offscreen rows by tapping a number, and independent cell edits at phone sizes.

## 3. Combined checks and handoff

Integrate group 2 before comparing the production examples. Keep the approved prototype available until the comparison and all checks pass.

- [x] 3.1 Run `npm run storybook`. Compare permanent component and dialog stories with [B2 on desktop](evidence/desktop.png) and [B2 on phone](evidence/phone.png). Check English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. Record focus, target sizes, scrolling, wrapping and any visual differences using `verification/README.md`.
- [x] 3.2 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys together on the integrated revision. Record the owner, boundaries, four quality decisions, TypeScript findings, commands, results and gaps. Resolve failures without replacing unrelated baselines.
- [x] 3.3 During Apply, check references and local edits, then remove only the three temporary files listed in [the handoff](design.md#handoff-and-verification). Rebuild and recheck the catalog. Verify the temporary ID is gone, permanent stories pass, unrelated examples remain and review evidence is retained.

## Verification record

### B2 review

- Ran `npm run storybook` on port 6047. Inspected Unchecked, Mixed, Checked and Keyboard in `Molecules/Infusion column checkbox` and Editing, First Enable, Partial, Column Selection, Resume, Empty and Crowded in `Pages/Live tasting/Assign infusions`. The permanent B2 example is `pages-live-tasting-assign-infusions--column-selection`.
- In Chromium, the Ukrainian dialog matched both approved image crops with pointer focus. The 568 × 482 desktop and 366 × 704 phone crops each had zero changed pixels. Keyboard activation adds a visible focus outline. The tab stop stayed on the numbered control, and removing the final row moved focus to Cancel.
- Compared the live B2 and permanent examples in English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. With matching keyboard focus, all desktop crops and the Ukrainian 390 crop were identical. The English and Czech 390 crops differed at 10 and 21 swatch edge pixels respectively. The 320 crops differed at 15 range button edge pixels each. The geometry and text matched. No reference images were replaced.
- All five labels measured at least 44 × 44 CSS pixels. The instruction fit on one desktop line and wrapped on phones. The 48 px sticky header remained aligned through scrolling, including the final column in 16–20. No horizontal overflow or overlapping actions. Axe reported no WCAG 2.0 or 2.1 A/AA violations in the nine dialogs.

### Ownership and review

- The design system owns `InfusionColumnCheckbox`, a label around the shared native Checkbox. The tasting feature owns the editable rows, range, staged picks and focus after removal. Tracking still owns confirmation. No changes to the draft format, API, backend, wheel or design tokens.
- **Readability.** A single typed state describes the header. Each translated name includes the absolute infusion number, selected count, total and action.
- **Predictability.** The label, pointer, touch and Space use native activation. Enter triggers the same action once and ignores key repeats. Header state follows the current picks.
- **Cohesion.** The pure matrix helper derives counts, occupancy and incomplete rows together. The dialog keeps focus, range and local edits in one place. This explains the function length warning. The separate row and checkbox components handle repeated controls.
- **Coupling.** The same immutable update handles one cell or a list of editable IDs. Removed rows stay absent and hidden picks survive. No persistence occurs before confirmation.
- **TypeScript.** Reviewed the state union, typed callbacks, `Draft['picks']` and nullable DOM refs. The shared control has no dependency on tasting. Type checking and lint passed.

### Integrated verification

- Used isolated copies of base `e08f7720` plus this change from `/Users/Andrii/Code/Pet/tea-taster` on `main`. Compared source contents against the checkout. Concurrent wheel edits caused a development API 500 and a temporary wheel build error, so the disposable gateway used the base API, matching seeded database and changed frontend. No other worktree edits or user data were modified.
- Ran `npm run browser -- browser/tasting/tracking.spec.js browser/account/language.spec.js browser/visual/phone.spec.js browser/visual/responsive.spec.js -g "matrix|column edits on resume|offscreen rows|switch infusions from the tray|repeat, toggle and remove|live markers follow|language persists through reload"` through the seeded gateway. All 11 journeys passed. Covered the tracking switch, manual corrections, cancellation by all three routes, reload, retained intensities, unrated new assignments, language changes, rotation and a tap selecting eight rows including those outside the phone viewport.
- `npm run verify:design` passed the 667 unit tests. One unrelated profile hover comparison timed out in the catalog. Its Playwright `--last-failed` rerun and all 19 boards passed. Earlier runs also encountered test timeouts and transient tooltip contrast reports on the sign-in stories. Reduced Vitest concurrency without changing test assertions, timeouts, thresholds or baselines.
- `npm run verify:frontend` passed end to end on the same sources, including both design checks (`verify:code` and `verify:render`), 667 unit tests, 628 catalog checks, 19 boards, the Next.js build and continuity. Architecture reported 183 advisory warnings. The 169 browser journeys in continuity are discovery counts. The 11 gateway journeys above were executed. Unrelated concurrent wheel changes were outside this isolated run.

### Prototype removal

After the B2 comparison above, checked references, ownership and the three original file hashes in the source checkout. Removed only `frontend/stories/InfusionColumnPrototype/InfusionColumnPrototype.stories.tsx`, `frontend/stories/InfusionColumnPrototype/ColumnAction.tsx` and `frontend/stories/InfusionColumnPrototype/column.module.css`. Kept LiveFixture and both approved reference images. Updated the review links to the permanent story.

- Compared the local indexes on ports 6024 and 6047 (619 to 618 entries each) and the isolated static index (565 to 564). Only `pages-prototypes-infusion-column--b-2` disappeared. Both PNG hashes were unchanged. Reopened the permanent examples and confirmed the Ukrainian desktop and phone crops still match exactly.
- Permanent story IDs are `molecules-infusion-column-checkbox--{unchecked,mixed,checked,keyboard}` and `pages-live-tasting-assign-infusions--{editing,column-selection,resume,partial,first-enable,empty,crowded}`.
- After removal, `npm run verify:design` passed lint, type checking, 667 unit tests, 627 catalog checks and 19 visual boards. In the shared checkout, 12 targeted Vitest cases passed across the checkbox, assignment matrix, tracking and assignment controls. The 11 gateway checks and full frontend build used the same production sources before removing the three Storybook-only files.
