# Tasks

Start section 1 independently. Own history results module and member heading. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Card and recovery fixtures

- [ ] 1.1 Create the board 19 same-tea data with three recorded groups and a repeat in 1 and 3. Test that 16 occurrences yield 15 distinct IDs without conflating equal labels.
- [ ] 1.2 Prepare card inputs for long names, all rings, missing producer and rating, localized dates near midnight and version-specific colors. Verify the display projection consumes only timeline summaries.
- [ ] 1.3 Define the result-state selection and recovery callbacks. Test loading, failed, unfiltered empty, filtered zero and populated states independently and document expected actions in fixtures.

## 2. History results and member heading

- [ ] 2.0 Verify prerequisites — `build-atomic-components` 2.3, `migrate-frontend-to-design-system` 1.3, `align-ukrainian-tasting-copy` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 2.1 Implement the extracted member heading and narrow action layout. Test conditional Resume and both Start affordances with and without a guarded draft.
- [ ] 2.2 Compose the history results and read-only record variant with the compact date and link sizes. Test all chips wrap, offer no actions, and add no per-card requests.
- [ ] 2.3 Add the centered no-match panel and connect clear and draft-aware start callbacks. Verify reset, cancellation and pending or failed search behavior using the shared result contract.

## 3. Card stories and recovery checks

- [ ] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3, `redesign-tasting-review` 2.3, `redesign-history-filters` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Publish boards 2, 14 and 17 and compose board 19 using the production card and review groups. Check 15 distinct chips on the record and both Lemon occurrences in detail.
- [ ] 3.2 Update scoped no-results and card assertions in history.spec.js. Run combined filter, correction, replacement and paging journeys against the disposable stack, verifying date precision and colors on both routes.
- [ ] 3.3 Measure the 880 px desktop column, 390 px compact cards and 320 px reflow with long Ukrainian content. Verify keyboard recovery, accessible ratings, optional fields and no horizontal document scroll.
