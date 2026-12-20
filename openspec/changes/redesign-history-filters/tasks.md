# Tasks

Start section 1 independently. Own history filter module and browser/filters.js. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Staged filter model

- [x] 1.1 Extract tentative filter state and option helpers without changing the route. Add tests for the seven existing query keys, stable IDs and historical aroma options.
- [x] 1.2 Implement clear, discard, trim and Apply transitions. Test that staged changes leave the applied query and page untouched and that Apply removes blank fields together.
- [x] 1.3 Validate inclusive calendar bounds and reversed dates. Verify local calendar strings and the viewer zone against the existing API query contract and date-boundary fixtures.

## 2. Filter editor and sheet

- [x] 2.0 Verify prerequisites — `build-atomic-components` 2.3, `migrate-frontend-to-design-system` 1.3, `align-ukrainian-tasting-copy` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 2.1 Build the seven-field panel with labels, prefill, paired dates and actions in the extracted filter module. Verify keyboard form order, dismissal and localized validation with component tests.
- [x] 2.2 Add the phone sheet with focus management, scroll containment and reflow across the breakpoint. Test backdrop, Escape, Close and rotation with unsaved edits.
- [x] 2.3 Connect the single commit callback and applied bar and update browser/filters.js to use field names. Verify combined Apply sends one resulting search, resets paging and preserves unrelated criteria on individual removal.

## 3. Filter stories and browser checks

- [ ] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Publish board 11 and 15 stories, applied and overflowing labels, invalid dates and pending edits. Verify field placement on desktop, keyboard access at 320 px and dismissal on phones.
- [ ] 3.2 Run the filter journeys with all seven criteria, retired choices, changed language, rapid requests and more than 20 results. Confirm a superseded response cannot replace the applied query.
- [ ] 3.3 Run browser checks for applying, canceling, staged Clear and immediate Clear all on desktop and phone. Confirm focus returns, applied values survive rotation and the single-line bar keeps its end actions visible.
