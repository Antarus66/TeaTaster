# Tasks

See the [implementation and verification record](verification.md) for the visual comparison, code review and test evidence.

Run npm commands from `frontend/`. Use the [selected views](design.md#selected-design) for visual review and the [history delta](specs/tasting-history/spec.md) for behavior.

## 1. Shared React DayPicker calendar

This group can start independently of group 2. It owns the frontend package files and `src/design-system/` calendar, exports, documentation, tests and stories. Serialize shared dependency and catalog edits with the changes listed in [Impact](proposal.md#impact).

- [x] 1.1 Check the component API, tokens and adjacent stories. Add a compatible `@daypicker/react` dependency and lockfile entry. Confirm installation, peer compatibility and that imports stay in the design system.
- [x] 1.2 Implement and document the controlled `ActivityCalendar` in `Components.md`. Compose the shared panel, heading, buttons and tooltip with semantic tokens and CSS Modules. Verify the public props expose no vendor or history types with `npm run typecheck`. If a token is added, run `npm run tokens` and review generated CSS and Foundations.
- [x] 1.3 Add colocated tests and typed stories covering Monday-first navigation, year rollover, return to this month, today, empty and selected dates, capped dots with exact counts, loading, failure and retry. Verify controlled callbacks, focus, arrow keys, Enter, Space, Escape and hoverable previews with long content.
- [x] 1.4 Inspect the shared stories via `npm run storybook` at phone and desktop sizes in English, Ukrainian and Czech. Confirm grid names, focus indicators, tooltip placement, touch activation and disabled future navigation. Run the component tests and `npm run verify:architecture` before screen integration.

## 2. Complete monthly history reads

This group can start independently of group 1 against the existing timeline contract. It owns the history models, types, service and their tests, plus history cases under `verification/openapi/cases/` and `verification/api/live/`. Coordinate generated artifacts and use an isolated development gateway.

- [x] 2.1 Derive inclusive month and day bounds and group real start instants in the viewer’s zone. Test month intersections, a disjoint range with no read, all seven criteria, repeated teas, local midnight, daylight saving transitions, leap February and a year boundary.
- [x] 2.2 Reuse the history query conversion, feature type aliases, runtime validation and `followTimeline`. Return a typed readonly projection of ID, start and tea name. Test that 41 matches on nine dates require three month pages via advertised links and no extra tea-type or detail requests. Record the measured transfer size.
- [x] 2.3 Reject invalid rows, duplicates, looping or missing continuations, inconsistent totals and later-page failures. Test that incomplete reads never publish partial data, superseded reads stop and retry restarts at page one.
- [x] 2.4 Add independent timeline examples and strict gateway cases for bounded months, paging and selected days. Verify `v2_timeline` method, parameters, both 200 media types, row fields, controls, totals, exclusion of other owners and trash, invalid zone (400) and denied access (403). Document the cases and expected request counts.
- [x] 2.5 Run `npm run api:generate` and `npm run api:check` against the development API. Confirm no unexpected schema, alias, validator or feature-flag changes. Investigate drift before proceeding and keep generated output machine-produced.
- [x] 2.6 After regeneration, run `npm run api:test`, `npm run typecheck`, `npm run verify:architecture`, `npx vitest run src/features/history src/shared/http --environment jsdom` and strict `npm run api:verify` for history on the same candidate with a fresh isolated database. Check `test-results/api-contract.json` for revision, source and generated pair fingerprints, operations, statuses, media and fields. Record sanitized results and block integration on failures, stale evidence, missing cases or skips.

## 3. Member history integration

Start after groups 1 and 2 pass. This group owns `src/features/history/` hooks and components, the member branch of `src/features/shell/components/Home/`, calendar copy, `stories/shell/History.stories.tsx` and `browser/history/`. Keep shared controls and timeline service contracts stable.

- [x] 3.1 Connect a client-local month and optional selected day to the owner-keyed timeline. Test the transition table in the design, including filter drafts, changed past Through, page resets, clearing a day and keeping the list page when browsing without a selection.
- [x] 3.2 Implement independent month and list loading, retry and refresh behavior. Test stale successes and failures, Strict Mode, owner changes, logout, save, trash, restore and an emptied selected day. Confirm no activity persists across accounts.
- [x] 3.3 Integrate the shared control under the full-width filter bar with the responsive member frame, Day chip, matching count and paginated cards. Verify sticky scrolling at 960 px and above, single-column flow below 960 px, short-phone reveal and unchanged draft, guest, collection and trash controls.
- [x] 3.4 Localize dates, times, navigation, counts, previews, selection, retry and accessible labels in English, Ukrainian and Czech. Test plural forms, repeated sessions, long names and language changes without resetting state or fetching activity again.
- [x] 3.5 Update permanent typed history stories and date-aware local fixtures to render production components with the selected December clock, empty and six-week months, dense days, focus, hover, selection, filters and independent errors. Verify the Storybook index and update the story guide for the permanent coverage.
- [x] 3.6 Add gateway journeys for month navigation, a day beyond the first page, hover, keyboard and touch, paging a day with more than 20 tastings, clearing and retry. Scope list pager selectors and distinguish bounded reads in `historyFilters.spec.js`. Run the affected history, private list and filter journeys and retain assertions on list frequency, draft cancellation, owner isolation, review and restore.

## 4. Combined review and prototype retirement

Start after group 3 passes. This group owns review evidence and the five temporary files listed in the design. Coordinate any shared visual baseline or catalog edit before changing it.

- [x] 4.1 Run `npm run storybook` and compare the permanent stories with `pages-prototypes-history-calendar--a` revision 1 and all four saved captures. Check the three 19 December entries, 1440 × 900, 390 × 844, 320 × 568, both sides of 960 px, rotation, the first visible tea and date, scrolling and tooltip clipping. Record story IDs, locales, differences and resolutions.
- [x] 4.2 Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` against the disposable gateway as applicable. Inspect affected boards under `verification/README.md` and document intentional differences. Preserve unrelated baselines. Record owner, boundaries, readability, predictability, cohesion, coupling, TypeScript and effect review, exceptions, checks and gaps.
- [x] 4.3 During Apply, only after the replacement passes review, check local edits and references. Remove only `HistoryCalendarPrototype.stories.tsx`, `Calendar.tsx`, `Day.tsx`, `Calendar.module.css` and `journal.ts` inside `frontend/stories/HistoryCalendarPrototype/`. Preserve shared fixtures, the other studies and this change’s captures. Verify the temporary ID is absent and permanent stories still work. Rerun `npm run verify:design`, `npm run verify:frontend`, `npm run verify:journeys`, `npm run api:check`, `npm run api:test` and strict `npm run api:verify` for history on the final candidate. Record current evidence and withhold sign-off for missing or failing checks.
