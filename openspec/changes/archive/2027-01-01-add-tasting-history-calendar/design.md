# Design

## Context

See [the proposal](proposal.md) and [the history requirements](specs/tasting-history/spec.md). Member home currently places a keyed `Timeline` under `MemberHeading` in an 880 px listing. The list reads 20 records at a time. The existing private timeline supports inclusive local bounds, all seven criteria and server-provided page links. Its page total describes the query, so a single unbounded page cannot establish which dates have activity.

## Selected design

The user chose **A · Sticky calendar beside the list**, revision 1, then requested React DayPicker. The selected Storybook entry is `Pages/Prototypes/History calendar`, export `A`, ID `pages-prototypes-history-calendar--a`. These captures preserve that revision independently of the catalog.

| Desktop at 1440 × 900 | Phone at 390 × 844 |
| --- | --- |
| [English, open month](references/desktop-en.png) | [Ukrainian, open month](references/phone-ua.png) |
| [English, hover on 19 December](references/desktop-hover-en.png) | [Ukrainian, selected day](references/phone-selected-ua.png) |

Source checkout was `/Users/Andrii/Code/Pet/tea-taster`, HEAD `a5e5825a8afd43c554bc2a77b93ca6d785a48779` at proposal review. The prototype is local to the working tree. Its five exclusive files in `frontend/stories/HistoryCalendarPrototype/` are `HistoryCalendarPrototype.stories.tsx`, `Calendar.tsx`, `Day.tsx`, `Calendar.module.css` and `journal.ts`. Keep them available through replacement verification. The shared `@stories/review/springMist` fixtures and other prototype folders remain in place.

The study uses a custom table, in-memory filtering and a fixed 29 December 2026 clock. Reproduce the 13 tastings on nine dates in permanent fixtures, including three sessions on 19 December. Use the captures as the visual reference when replacing the table with DayPicker. Production uses the viewer’s clock, actual start instants, account boundaries and paginated reads.

## Goals / Non-Goals

**Goals**

- Keep the selected composition and provide equivalent mouse, keyboard and touch access. Keep the existing filter editor, results, paging and draft actions recognizable and usable.
- Keep the calendar usable while the list loads and keep history usable through a failed activity request. Scope all private data to the current member.

**Non-goals**

- No date-range picker, scheduling, new history route, persistent preferences, new feature flag or changes to public views, trash management, backend storage or API shapes.
- No redesign of cards, review links, tea metadata, wheel choices or the seven-criterion editor.

## Decisions

### 1. Put React DayPicker behind a shared calendar

Use [React DayPicker](https://daypicker.dev/start) from `@daypicker/react` and lock a compatible release during Apply. Its [controlled navigation](https://daypicker.dev/docs/navigation) and [custom components](https://daypicker.dev/guides/custom-components) let us retain calendar grid semantics and keyboard behavior while matching the approved controls. Maintaining those behaviors in the prototype’s manual table would duplicate library work. A date-input popup would also hide the month at rest.

Create a controlled `ActivityCalendar` in `frontend/src/design-system/`. Its public contract takes a month key, today, optional selected day, locale, localized labels and summary, readonly day metadata keyed by local date, and month-change and day-activation callbacks. A marked day provides a count, accessible description and preview content. The history feature supplies the tea-specific content and handles selection. Vendor objects, HTTP types and translation keys stay out of this public contract.

- Use one Monday-first month with blank outside cells, current month as the upper bound and accessible previous and next controls. Show This month only when viewing the past. Keep the heading and status updates polite.
- Compose `Panel`, `Heading`, `IconButton`, `Button` and the shared `Tooltip`. Use scoped class names, semantic surface, text, green, tint, rule, focus, spacing and type tokens. Keep vendor styling local. Extend a missing shared control or token before use. Document the contract in `Components.md`.
- Style activity with a pale tint and up to three dots, selected activity with a solid green fill, and today with an independent ring. Announce the full date, count and states. Preserve DayPicker’s focus ref, tab order, event handlers and grid semantics when composing the day button. Use one focus target per date. Empty dates cannot activate a filter. Test [keyboard navigation](https://daypicker.dev/guides/accessibility) even in an empty month.
- Show a compact paper tooltip on hover or focus. Use a localized date heading and newest-first local 24-hour times with wrapping tea names. Keep the preview open while hovered, dismiss on Escape or exit and prevent clipping against scroll containers and screen edges. For unusually long days, show the rows that fit and a localized remaining count. Selection exposes every card. Avoid interactive tooltip children and touch-only long presses.

The control is ready for integration when its typed production stories and interaction tests demonstrate controlled callbacks, navigation limits, focus, accessible labels, previews, selection, empty/loading/failure presentation and all three locales in the real theme.

### 2. Scope the layout to member history

Only the signed-in branch of `features/shell/components/Home` widens its frame. Keep the shared listing width for other consumers. Inside `features/history/components/Timeline.tsx` keep one full-width filter bar above a responsive grid. The records column contains the optional Day `FilterChip` with matching count, `HistoryResults` and its pagination. Keep `TastingBin` and the existing action flow intact.

At 960 px and above use a centered frame up to 1244 px with the listing insets, a flexible results column up to 880 px, a 24 px gap and a 340 px panel. Use a 16 px sticky inset relative to the actual scroll container. Check the listing’s internal scrolling at intermediate sizes and allow the full panel to be reached on short screens. Below 960 px, stack the same panel above the results with a 16 px gap. Size the seven columns to fit, use shared target sizing where space permits and preserve focus rings. Avoid duplicate mobile controls. Reveal the first matching card after selection resolves on a short phone, without moving keyboard focus or scrolling on unrelated updates.

### 3. Read one complete month through the current history service

`features/history` owns date normalization, query construction, response checks and grouping. Reuse the existing timeline query conversion and `followTimeline`. Keep generated `paths` access in `types/resources.ts` and `types/controls.ts`. Use `HistoryQuery` (`TimelineQueryV2`), `HistoryRow` from `TimelineResponseV2`, `TimelineDocument` and `Continuation`. Give the month service an explicit `Promise<readonly ActivityEntry[]>` result. Project each entry to readonly ID, start instant and tea name from the typed row. Build the per-day index and localized labels separately.

1. Capture the viewer’s IANA zone with the history query. Derive local calendar keys and month bounds using calendar arithmetic. Intersect the applied From and Through with the first and last local dates. Return an empty success without a request for a disjoint interval. Preserve name, producer, type, aroma and rating. Exclude the temporary day from this read.
2. Start `v2_timeline` at page one via the session’s `timeline` relation. Follow only the previous validated document’s `_links.next` via `{ from, relation: 'next' }` while the read is current. The existing shared cursor traversal expects `data.next`. Timeline uses numbered links and `data.total`, so keep this traversal local to history. Never synthesize follow-up URLs or pass list continuations to the month.
3. Keep the shared HTTP operation, status, media type and runtime validation. Reject invalid or repeated IDs, invalid instants, out-of-range days, changing totals, repeated links, a stalled page or a final count inconsistent with the advertised total. Publish the entire result together. Stop superseded reads before another page. On failure clear the affected markers and show an inline localized retry that restarts the month.
4. Group by local start date in the same zone used by cards and bounds. Preserve the service’s descending start time and ID order, including repeated tea names. Never slice UTC timestamps or add fixed 24-hour intervals across daylight saving changes. Only the list needs the existing tea-type read. Hover, focus and paging through cards make no month requests.

This uses a full month of existing summary pages. A dedicated aggregate would reduce transfer but require a new private contract and another source of filter logic. Measure the busy-month cost before revisiting it. For 41 matches expect three month pages in addition to the independent list request. Avoid speculative adjacent-month requests, per-day reads and private persistent caching.

### 4. Separate the applied query, day and displayed month

Keep the existing owner-keyed timeline. Resolve the local clock after client initialization so hydration cannot briefly display another zone’s dates. Use a stable displayed month, optional day and applied criteria. Keep filter drafts in the editor. Derive the list query and month query from those values.

| Event | Calendar | Cards |
| --- | --- | --- |
| Initial visit | Current viewer month | Existing first page |
| Browse months or return to this month | Change month and clear day | Preserve page unless leaving a selection, then reload page one |
| Activate a marked day | Mark that day, retain full activity | Use the applied filters with `start = end` on that date and page one |
| Activate the same day or remove its chip | Clear selection | Restore the applied query on page one |
| Apply, remove or clear criteria | Clear day, reveal a changed past Through month, recompute activity | First page of the resulting query |
| Edit, cancel, rotate or change language | Preserve month and day | Preserve applied query and page |
| Page through results | Preserve month data | Follow the displayed list’s own previous or next link |

Reset stale list continuations when effective filters change. Expose a selected-day count from the corresponding list total. Keep a recoverable empty day if its last record disappears, with the Day chip available to clear. Refresh both reads on history invalidation, including restore and return from save or trash. A change of owner or logout discards all private state immediately.

Key the month effect by owner, zone, bounds, applied criteria and refresh revision. Suppress stale success and failure, including Strict Mode remounts. The list and calendar have independent pending, ready, empty and failed states. Changing locale only reformats data. Map app keys `en`, `ua` and `cs` to English (GB), Ukrainian (`uk-UA`) and Czech (`cs-CZ`) formatting and matching DayPicker locales.

### 5. Confirm the boundaries before integration

- **Readability.** Give bounds, grouping and selection transitions named, pure functions. Keep the page responsible for composition.
- **Predictability.** Use explicit typed inputs, outputs and discriminated async states. Keep request, client clock and post-selection scrolling effects separate. Test stale responses and independent failures.
- **Cohesion.** Colocate the control, styles, stories and tests in the design system. Keep private reads, models and session transitions in history. Observe the seven-file folder rule.
- **Coupling.** Only the control imports DayPicker. Only history understands tasting rows. Shell supplies the member frame and owner boundary. Keep shared tokens, overlay and HTTP implementations reusable.
- **TypeScript review.** Apply Frontend Fundamentals first, then Google TypeScript Style. Use narrow readonly props, type-only imports and explicit service promises. Narrow errors before use and avoid casts that bypass generated checks. Verify existing exported callers and keep unrelated exports stable.

Apply can develop the calendar and the month service independently. Before using the service in the page, verify bounds, complete traversal, isolation and failure behavior with unit tests and the real gateway. Coordinate shared catalog, contract and dependency edits as described in [Impact](proposal.md#impact).

## Risks / Trade-offs

- **Busy months and concurrent writes** → measure page count and payloads, release full pages after projection, stop obsolete requests and offer retry on inconsistent results. Numbered pages cannot guarantee a transactional snapshot across simultaneous edits.
- **Date drift and localization** → test opposite sides of UTC midnight, both daylight saving transitions, leap February, year changes, long names and plural forms against deterministic clocks and real timestamps.
- **Regression in existing journeys** → distinguish list requests from month requests by parameters, scope Next and Previous to their regions, and retain assertions on list frequency, filter cancellation, review links and trash restoration.
- **Catalog drift** → keep the four captures, verify the production stories against the selected study and review visual differences before accepting any baseline changes.

## Acceptance and rollout

Accept the calendar when it uses the shared design-system control, the permanent typed stories cover the [history scenarios](specs/tasting-history/spec.md) alongside the browser journeys, and the integrated page matches the four approved views. Update `frontend/stories/shell/History.stories.tsx` to render the real history composition with deterministic, date-aware local responses. Check keyboard and touch interactions, long names, six-week months, empty results and independent failures. Inspect Storybook and run design, frontend and gateway checks before retiring the study.

For history, add independent contract examples under `frontend/verification/openapi/cases/` and strict requests under `frontend/verification/api/live/`. Verify `GET /api/v2/tastings/` for month, continuation and selected-day queries, negotiated `application/vnd.tea-taster+json` and plain `application/json` 200 responses, and `application/problem+json` for invalid bounds or zone (400) and denied access (403). Verify returned fields, totals, media, links and owner isolation. Record sanitized current evidence after regeneration and again at completion. No generated contract drift is expected.

Ship as a frontend change with its locked dependency after the [checks and cleanup](tasks.md). There is no data migration. Roll back by reverting the calendar integration, package edits and associated frontend coverage together. The same timeline API continues to serve the original paginated page.
