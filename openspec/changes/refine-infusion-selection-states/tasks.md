# Tasks

Start section 1 independently. Own groups projection, AromaList and tray. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Temporary group projection

- [x] 1.1 Add a display-only selection projection beside models/groups.ts. Test empty 1, empty 20 with recorded gaps, untracked state and localized numeric group order.
- [x] 1.2 Test removal of the final current choice, reassignment, retained occurrences elsewhere and hidden assignments on tracking toggle. Confirm Metadata.submission excludes the temporary number and measurements.
- [x] 1.3 Publish the temporary item type, disclosure inputs and event payloads for the phone owner with a tested six-group fixture. Verify exactly one current group and counts 4, 6, 8, 6, 4 and 3.

## 2. Scrollable selection tray

- [ ] 2.0 Verify prerequisites — `build-atomic-components` 2.3, `migrate-frontend-to-design-system` 1.3, `align-ukrainian-tasting-copy` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 2.1 Render current empty guidance in AromaList through the shared group components. Verify the prompt appears only for tracked empty numbers and is replaced on first pick without a duplicate heading.
- [ ] 2.2 Bind removable chips, optional phone disclosures and keyboard focus recovery. Test duplicate IDs across groups, inactive removal and translated reordering with preserved assignments.
- [ ] 2.3 Constrain the tray, keep controls outside the scrolling region and reveal a newly active heading. Verify scroll position stays local, the last chip is reachable and the current marker follows the selected number.

## 3. Density and removal checks

- [ ] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Publish board 10, board 16 and overflow stories. Check empty guidance, localized counts, current emphasis, disabled empty Save and the populated active state.
- [ ] 3.2 Run desktop tracking, print and responsive tray scenarios at both reference and short heights. Verify fixed SVG bounds, accessible last-chip removal, matrix edits and preserved highlights.
- [ ] 3.3 Exercise long translated labels, all rings and infusion 20 with keyboard and touch. Confirm unchanged payload keys and correct scroll and focus behavior after deleting a group.
