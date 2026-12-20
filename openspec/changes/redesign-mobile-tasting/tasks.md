# Tasks

Start section 1 independently. Own new-degustation, Tracking, Counter and Save presentation. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Phone state and sizing model

- [x] 1.1 Define the bounded shortcut window and next-number behavior in a pure helper. Test the 1–3 example, direct jumps, gaps and the upper bound without adding assignments.
- [x] 1.2 Model per-draft details visibility and expansion of inactive groups. Test that changing groups expands the current one and that inspecting another group preserves the active number.
- [x] 1.3 Define compact sizing, active panel and validation-focus behavior with fixtures for guests, pending drafts and keyboard resize. Verify transitions at 390 × 844, 320 × 568 and 740 × 360 without any API dependency.

## 2. Responsive workspace and save integration

- [x] 2.0 Verify prerequisites — `build-atomic-components` 2.3, `migrate-frontend-to-design-system` 1.3, `refine-infusion-selection-states` 1.3, `align-ukrainian-tasting-copy` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 2.1 Compose the live route with a Details summary, measured wheel, shortcut row and footer. Verify a single mounted chart and preserved edits on details expansion and rotation in component tests.
- [x] 2.2 Wire Tracking, Counter and the tray interface to controlled disclosures, the full stepper, tracking toggle and matrix. Test inactive removal, jump to 20, assignment cancellation and no phantom groups.
- [x] 2.3 Connect one Save form and associated footer to validation, pending, retry and guest sign-in. Test invalid hidden fields, off-screen measurements, empty picks, double activation and the exact uncertain payload before handing off phone integration.

## 3. Phone stories and recovery checks

- [x] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3, `refine-infusion-selection-states` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 3.1 Publish English and Ukrainian phone stories matching boards 12 and 13, including collapsed, expanded, pending and guest states. Measure the short-content reference wheel and 44 px actions.
- [x] 3.2 Run tracking, save and draft journeys with touch and keyboard through 320 × 568, 390 × 844, tablets and short landscape. Verify the last pick and any relevant error remain reachable without document scrolling.
- [x] 3.3 Exercise a reduced viewport and rotation during input, zoom and pending retry. Confirm retained work, no duplicate writes and unchanged desktop geometry. Record whether a real software keyboard was tested.

Chromium verification used mocked requests and touch emulation. Reducing the viewport to 320 × 330 while a field was focused simulated keyboard space. No physical device or real software keyboard was tested. The English and Ukrainian 390 × 844 stories showed a 358 px wheel and 44 px summary and save actions. At 1440 × 900 the Ukrainian validation story retained the 840 px wheel and 36 px save action.
