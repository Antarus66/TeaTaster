# Proposal

## Why

Finding a tasting by date currently means paging through records or entering a date range. An open month beside history lets members see when they tasted tea and recognize the right session before narrowing the list.

## What Changes

- Implement the selected **A · Sticky calendar beside the list**, revision 1, Storybook `pages-prototypes-history-calendar--a`. Keep the calendar open on the right below the filter bar on desktop and inline above the records on narrow screens. See the [approved views](design.md#selected-design).
- Open to the current local month. Support backward navigation and a quick return to this month. Mark every matching tasting day, distinguish today and show month totals.
- Preview a date’s times and tea names on hover or keyboard focus. Select a marked day by pointer, keyboard or touch to see its cards. Remove the Day chip to return to the filtered history.
- Wrap React DayPicker in the design system and match the selected paper surface, spacing, typography, focus and day states. Add permanent component and page stories, compare them to the selected views and verify the integrated behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-history` — adapt the member home frame and define monthly activity, previews, day selection and interaction with the existing seven filters and paginated list.

## Impact

- `frontend/src/features/history/` owns the calendar’s data and interaction with the timeline. `frontend/src/features/shell/components/Home/` scopes the wider frame to member history. Preserve guest home, collection, trash, draft actions and existing history links.
- `frontend/src/design-system/` owns the shared calendar and the new `@daypicker/react` dependency. Keep the vendor API inside that boundary. Include localized copy, typed stories, the frontend manifest and lockfile, browser journeys and visual review.
- The history service will reuse owner-scoped `GET /api/v2/tastings/` (`v2_timeline`) for a bounded month and for selected-day pages. Follow the advertised continuations independently of the visible list. Verify these reads through strict `npm run api:verify` against the development gateway. No backend, schema, persistence or authorization change is planned.

**Parallel implementation.** No known prerequisite change. The shared control and history service can proceed independently against the interfaces in [design.md](design.md). Integrate the screen after both pass their checks. This change owns the paths above for the calendar, its history stories and history journeys. Coordinate timeline contract fixtures and any generated files with `normalize-collection-memberships` and `deduplicate-sensory-descriptors`, which own their respective data changes. Keep their API work separate. `trace-consecutive-aromas-in-3d` and `add-sea-of-mist-profiles` own profile stories. Serialize any edits to the shared catalog tests, Storybook guide, design-system exports, lockfile and visual references. Leave the separate history cards study intact.
