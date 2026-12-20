# Tasks

Start section 1 independently. Own core library exports and unit tests. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Public component contracts

- [x] 1.1 Define typed variants and public exports for the atoms listed in design.md. Verify type fixtures reject incomplete icon names, invalid variants and conflicting control states.
- [x] 1.2 Specify controlled props and callback payloads for fields, ratings, steppers, infusion groups, brewing and chips. Verify type fixtures disallow removal on read-only chips and require identity for live events.
- [x] 1.3 Define composition slots, documented examples and a public inventory for the catalog. Check the contracts compile without page, API or draft providers.

## 2. Tested atoms, molecules and layout primitives

- [x] 2.0 Verify prerequisites — `define-design-tokens` 1.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 2.1 Build the atom set and theme-backed overlay adapters with component tests for keyboard focus, disabled controls, form association, labels, accessible names and non-submit defaults.
- [x] 2.2 Implement FormField, Rating, NumberStepper, chip variants, ChipList, InfusionSelector, InfusionGroup, BrewingFields and BrewingSummary. Test clearing stars, bounds, visible units, long labels and occurrence-specific events.
- [x] 2.3 Release working surfaces, actions, records, alerts, empty states, menus, dialogs and layout primitives with the core exports. Run their isolated render and event tests and verify the inventory can be imported without a session.

## 3. Composition and interaction checks

- [ ] 3.1 Exercise nested panels, cards and dialogs with keyboard navigation, validation and dismissal. Verify focus restoration and that pressed cards contain no secondary focus targets.
- [ ] 3.2 Measure face dimensions, nonoverlapping touch targets and text wrapping using the compact control and chip examples in both languages. Verify adjacent actions remain individually operable.
- [ ] 3.3 Run npm run typecheck and the component suite. Compare documented examples to the public export set and confirm consumers require only the theme and locale.
