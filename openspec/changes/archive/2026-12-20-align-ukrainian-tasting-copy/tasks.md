# Tasks

Start section 1 independently. Own locale resources, formatting helpers and language tests. Run frontend commands from `frontend/`. Use the [proposal](proposal.md) for scope and the [design](design.md) for integration decisions.

Complete local sections in order. A task ending in .3 publishes the output of that section only after its checks pass. Make the tested changes available to dependents. Before crossing a dependency check, confirm all tasks through each named milestone are checked in the active or archived tasks.md and the tested output is present in this checkout. If anything is missing, leave the check open and pause only this section and its dependents. Planning completion alone does not count.

Use the [read-only scheduling check](../enforce-design-system-reuse/tasks.md#read-only-scheduling-check) from the repository root to see available work across all changes. Use separate working copies for concurrent builds and isolated test data for browser journeys. Integrate the named outputs before relying on their completion flags.

## 1. Locale keys, formatters and examples

- [x] 1.1 Inventory the new copy used by the review, phone, tray, filter and history views in a bilingual fixture. Verify each accessible name, message, action and interpolation has an English and Ukrainian example.
- [x] 1.2 Implement locale mapping for dates and plural forms with focused tests for en, ua, browser time zone, midnight boundaries and timestamps through seconds. Verify the stored language key remains unchanged.
- [x] 1.3 Publish additive namespaced keys and shared formatting helpers with type or parity checks for all new placeholders. Confirm consumers can use them independently before changing existing terminology.

## 2. Ukrainian resources and plural checks

- [x] 2.1 Update existing resources for guest guidance, editor, tracking, review, sharing and recovery using the glossary. Verify no old infusion term remains in application copy and no user or wheel data changed.
- [x] 2.2 Add tests for 0, 1, 2, 5, 11, 21 and 22 choices and localized group summaries. Run tests/language.test.js and confirm both languages preserve placeholders and avoid English fallback in Ukrainian.
- [x] 2.3 Update language.spec.js selectors and document the persisted language and formatter distinction. Verify language preference, blocked storage and switching back to English using the existing routes. Hand off expected translated control names to the feature test owners.

## 3. Bilingual integration checks

- [x] 3.0 Verify prerequisites — `add-design-system-storybook` 2.3, `migrate-frontend-to-design-system` 2.3, `redesign-tasting-review` 2.3, `redesign-mobile-tasting` 2.3, `redesign-history-filters` 2.3, `refine-history-cards-and-empty-results` 2.3, `refine-infusion-selection-states` 2.3. Confirm the corresponding outputs and passing checks before continuing.
- [x] 3.1 Verify board 13 and 18 stories, including compact notices, singular and plural groups, stars, removal actions, wheel and help text. Check that long labels fit at desktop and phone sizes.
- [x] 3.2 Run the bilingual integration journeys for tentative filters, active review, matrix edits, save errors, public links and previously stored drafts. Confirm the same values and IDs survive language changes.
- [x] 3.3 Check language persistence through reload, a second tab and public entry, including denied storage fallback. Record the passing locale and browser checks and confirm no translation keys are displayed.

All six language journeys passed in the disposable stack. The open matrix uses a programmatic language event to test a live rerender because the modal blocks pointer interaction with the header. Ukrainian phone and desktop fixtures passed at 390 × 844 and 1440 × 900.
