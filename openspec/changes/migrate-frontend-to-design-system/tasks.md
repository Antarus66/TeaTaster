# Tasks

Start section 1 independently. Own Layout, Timeline container, route composition, global CSS, session, dialogs and library. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Route and view boundaries

- [x] 1.1 Extract HistoryFilters, HistoryResults and MemberHeading from Timeline and the member branch of index while retaining the applied query and fetch owner. Add tests for callback contracts, initial rendering and query retention.
- [x] 1.2 Separate shared metadata, layout slots and overlay interfaces from route-specific result, phone and tray presentation. Verify the existing app still renders private and public results, desktop controls and draft recovery.
- [x] 1.3 Document the file ownership boundaries from design.md in a frontend integration note with controlled inputs and example fixtures. Run focused history, review and live rendering tests before handing off feature modules.

## 2. Shared shell, portals and templates

- [ ] 2.0 Verify prerequisites — `define-design-tokens` 2.3, `build-atomic-components` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 2.1 Use the interfaces handed off at 1.3 to migrate shared header, drawer, language and profile, guest preview and listing templates to the library. Verify desktop geometry, first pick, conditional email, Escape, return focus and guest access with route tests.
- [ ] 2.2 Move account, retry, draft conflict, Share dialog, matrix, tea management, Trash and confirmation views to shared components. Include isolated examples and tests for cancellation, inline editing, archive, restore and purge.
- [ ] 2.3 Publish shared panel layouts, metadata controls, wheel wrapper and toolbar without changing saved artwork. Verify the live reference dimensions, portal theme and public header bypass with responsive and print tests.

## 3. Legacy cleanup and route checks

- [ ] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `redesign-tasting-review` 2.3, `redesign-mobile-tasting` 2.3, `redesign-history-filters` 2.3, `refine-history-cards-and-empty-results` 2.3, `refine-infusion-selection-states` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [ ] 3.1 Integrate feature views and register production stories for shared organisms, templates and remaining page states. Confirm the migrated module inventory and themed overlays render in the catalog.
- [ ] 3.2 Remove legacy route rules, obsolete label implementations and unused CSS after checking imports and replacing old test coverage. Verify validation focus and shared browser/responsive.spec.js selectors against the new DOM.
- [ ] 3.3 Run lint, typecheck, unit and production builds plus the applicable guest, account, collection, draft, save and Trash browser journeys. Confirm no styling regressions across both locales and identify any skipped integration runs.
