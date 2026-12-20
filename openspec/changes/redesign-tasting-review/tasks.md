# Tasks

Start section 1 independently. Own Result, ReviewWheel, detail and share routes. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Review selection model

- [x] 1.1 Build immutable tracked and untracked fixtures with the saved wheel, duplicate labels, retired colors, repeated Lemon, sparse numbers and partial readings. Verify the fixtures against the private and public result shapes.
- [x] 1.2 Implement a pure per-ID index, ordered card model, repeat list and selected highlight set. Add unit tests for All, infusion 3, identical translated labels and a missing wheel.
- [x] 1.3 Project brewing summaries, optional metadata and absence states. Verify the two spring examples and untracked records produce correct values and units without mutating input data.

## 2. Private and public review views

- [x] 2.0 Verify prerequisites — `build-atomic-components` 2.3, `migrate-frontend-to-design-system` 1.3, `align-ukrainian-tasting-copy` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 2.1 Compose Result and ReviewWheel against the layout slots from the migration handoff using the responsive grid and one fitted historical renderer. Add tests for default All, individual selection, persistent cards, read-only chips and missing-wheel retry.
- [x] 2.2 Connect private actions and inline corrections to the full group set. Verify filtered editing, cancellation, failure, archived tea, draft replacement and sharing with scoped owner tests.
- [x] 2.3 Connect the public route with the language-only header and focus revalidation. Verify public-only requests, no mutation controls, trash and restoration, and publish both integrated views with localized compact and desktop states.

## 3. Review stories and browser checks

- [ ] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Publish review stories for boards 4, 8 and the detailed half of 19 plus untracked, partial, missing, public and narrow variants. Verify the pressed card and visible brewing rows agree with highlighted IDs.
- [ ] 3.2 Run browser/review.spec.js, share.spec.js and the owner review journeys against the disposable stack. Compare saved records and draft storage before and after read-only exploration and check both locales.
- [ ] 3.3 Check 1440 × 900 panel and wheel bounds, 390 × 844 and 320 × 568 reflow, landscape rotation, focus and retained zoom. Confirm linked cards preserve occurrences and the pinned catalog with the story and browser reports.
