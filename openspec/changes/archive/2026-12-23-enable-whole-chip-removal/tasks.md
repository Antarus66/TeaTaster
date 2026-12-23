# Tasks

## 1. Shared removable chip

- [x] 1.1 Compose one non-submit Button with a Chip face and a decorative trailing X in the shared live FlavorChip and FilterChip paths. Update Components.md and the atomic tests. Verify one named button per removable chip, identical localized title and accessible name, a single callback with the correct arguments, no form submission and inert review/history chips.
- [x] 1.2 Implement token-based sizing and states in the design system. Update the typed Molecules stories for FlavorChip and FilterChip with resettable examples. Check label, padding and cross clicks, Enter and Space, whole-face hover, pressed and focus states, and a centered SVG before and during hover including wrapped text. Check non-overlapping 44 px touch targets and compact 26 px short faces.

## 2. Live selections and history filters

- [x] 2.1 Verify SelectionTray with the new control and adjust integration only as needed. Extend tray tests and Pages/Selections or Pages/Live tasting stories. Prove that unnumbered removal clears the selection, removing Lemon from infusion 1 preserves it in 2, counts and highlights update, keyboard focus recovers and removing the final active pick shows empty guidance.
- [x] 2.2 Pass the displayed criterion and value into the localized removal action in HistoryFilters and adapt the strip layout to the button root. Update HistoryFilters and Pages/History examples and replace nested-button selectors in browser/historyFilters.spec.js and browser/responsive.spec.js. Verify one page-one refresh, unchanged remaining criteria, focus return, a reachable last label and no accidental removal on horizontal swipe at 320 px.

## 3. Integrated verification and cleanup

- [x] 3.1 From frontend run `npm run storybook`. Compare the permanent molecule, selection and filter examples with Option A revision 1 in English and Ukrainian at 1440 × 900 and 390 × 844. Confirm original colors, gap and wrapping, visible focus, localized titles and one action per chip. Verify saved history and review examples remain read-only.
- [x] 3.2 Run `npm run verify:design` and the relevant app, tracking, phone, history, historyFilters and responsive browser journeys using the documented disposable setup. Inspect affected visual differences per verification/README.md, accept only reviewed changes and report results and any skipped checks separately.
- [x] 3.3 After the permanent examples pass comparison and verification, remove only frontend/stories/RemovableChipsPrototype.stories.tsx if present. Rerun `npm run verify:design` and confirm the permanent examples remain indexed and every temporary removable-chip story is gone.

## Verification record

- Compared Option A revision 1 (`pages-prototypes-removable-chips--a`) in the main checkout at `19300f3` with production stories in English and Ukrainian at 1440 × 900 and 390 × 844. Live choices and the matching applied filter agreed on titles, colors, spacing, dimensions and centered cross. Verified wrapping, keyboard activation, focus recovery, pointer and touch removal, retained repeated choices and read-only saved choices. At 320 px a horizontal swipe preserved all seven filters in each language and the last filter was removable.
- Before cleanup, `npm run build` and `npm run verify:design` passed (53 unit tests, 116 catalog checks and 19 visual boards). Reviewed and updated boards 1, 2, 3, 7, 9, 11–14 and 16–18. All 29 app, tracking, phone, history, historyFilters and responsive journeys passed on disposable mock OAuth Compose. Phone checks used Chromium touch emulation.
- Removed only `frontend/stories/RemovableChipsPrototype.stories.tsx` after verification. Its three temporary options had no exclusive fixture files.
- After cleanup in `/Users/Andrii/Code/Pet/tea-taster` on main at `b101d52`, both the live and rebuilt indexes excluded all `pages-prototypes-removable-chips--*` IDs. Reopened `molecules--flavor-chip`, `molecules--wrapped-flavor-chip`, `molecules--filter-chip`, `pages-selections--repeated-choice`, `pages-selections--unnumbered`, `pages-live-tasting--english`, `pages-live-tasting--ukrainian`, `organisms-historyfilters--applied`, `organisms-historyfilters--overflow`, `organisms-historyfilters--remove-one`, `pages-history--desktop`, `pages-history--remove-last-filter` and `pages-review--all-infusions`. The final `npm run verify:design` passed lint, types, token checks, 53 unit tests, 113 catalog checks and all 19 visual boards.
