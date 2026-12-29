# Calendar verification

## Selected layout

Compared the production stories with `pages-prototypes-history-calendar--a`
revision 1 and the [four approved captures](design.md#selected-design) in
Chromium. The fixed date was 29 December 2026. December showed 13 tastings on
nine days. Hovering or focusing 19 December showed Golden Buds at 17:10,
Iron Goddess at 13:45 and White Peony at 08:30. Selecting the date returned
those three cards. Escape dismissed the preview.

| View | Result |
| --- | --- |
| 1440 × 900, English and Ukrainian | The filter bar spans both columns. The 880 px list starts at x=98 and the 340 px calendar at x=1002. After scrolling, the panel stays 16 px below the top. The preview clears the panel and scroll bounds. |
| 960 × 768 and 959 px wide | At 960 px the scroller begins at y=76 and the panel sticks at y=92. At 959 px the same panel flows above the list. Checked Czech and English across the transition. |
| 390 × 844, Ukrainian and English | The first tea and date remain visible. Tapping the day shows the chip, count and first match. Changing to landscape retains the selection. |
| 320 × 568, Czech | The grid fits the width. Selecting a day reveals the first result on the short screen. |

Development and static CSS initially disagreed on the phone title size and
spacing. Scoped the phone heading rule to the existing title class so both
use 24 px type and a 12 px gap. Rechecked open and selected states. The four
captures now differ in small text raster details only (44 pixels on each
desktop view, 93 and 166 on the phone). The layout, dates and entries agree.

Reviewed `organisms-activity-calendar` stories Month, Selected, Empty,
Loading, Retry and Preview, and `pages-history` stories Calendar, Calendar
Phone, Calendar Preview, Calendar Selected, Calendar Retry, Calendar Loading,
Busy Month, Empty Month and Six Weeks. Checked the page with filters, drawer,
profile menu, failed and empty results. The 47 focused catalog checks passed.

Reviewed macOS and Linux x64 boards 2, 3, 7, 14 and 17. The changes show the
wider member frame, the calendar behind the drawer and profile menu, the
stacked phone view and the empty month for a query with no matches. Updated
only these five images on each platform and their corresponding checksums.
No threshold changes.

## Ownership and code review

- **Readability.** The design system owns `ActivityCalendar`. Its header and
  day controls separate navigation from day content. Named history functions
  compute local dates, intersections, projections and selection bounds.
- **Predictability.** The history hook owns applied filters, month and day.
  Month requests have independent loading, error, retry and ready states.
  A request identity check prevents late completions from publishing data.
  Cleanup stops further paging. Timer, focus and reveal effects have distinct
  responsibilities. Locale changes reformat the existing entries.
- **Cohesion.** The calendar, CSS, typed stories and tests live together.
  History owns private reads and composes the control with the list. Only
  the member branch of Home widens the frame and keys it to the owner.
- **Coupling.** Only the shared control imports React DayPicker. The public
  props use local date strings, labels, readonly metadata and callbacks.
  History uses the existing validated timeline and its own continuations.
  The calendar adds no API fields, feature flag, token, storage or migration.
- **TypeScript and effects.** Checked type-only imports, readonly projections,
  explicit service return types, narrowed async results, dependencies, cleanup,
  Strict Mode, owner changes, stale failures and retry from page one. The list
  keeps its own page while the member browses an unselected month.

## Data and interaction evidence

The first isolated run used `a5e5825a8afd43c554bc2a77b93ca6d785a48779` plus
the calendar. Generated and checked the API pair against the disposable
development service. No schema drift. Passed 152 response cases including 148
JSON validators and 22 strict transports, TypeScript, the architecture checks,
103 history and HTTP tests, and the 52 focused calendar and history tests
after integration.

The strict gateway run at 2026-12-29 14:44 UTC passed 414 cases and 210
retired route denials. Source fingerprint
`1e43cb15b24a9340c8aebf8945005f3ad788260ac8f43b2174d32c70bda5211a`,
generated input
`f40f10616b3e12183fbab9f2c50115d789eff786bbeea51c297adc183dff1bfc`.
The 41-record month covered nine dates in three requests and 16,822 decoded
JSON bytes. A selected date returned five records. The projection retains
only ID, tea name and start time. Reads do not require individual tasting
details. Concurrent writes can still invalidate a sequence of numbered pages.
An inconsistent count, duplicate or broken link causes a retryable failure.

Checked `v2_timeline` with GET on `/api/v2/tastings/`. The selected day
returned 200 with `application/json`. The three month pages, trash exclusion
and selected day returned 200 with `application/vnd.tea-taster+json`. Verified
bounds, zone, totals, row IDs, names, instants, navigation links and owner
isolation. Invalid zone and denied access returned 400 and 403 with
`application/problem+json`. No private response bodies are stored here.

The 12 targeted history, filter and private list journeys passed. Three
follow-up language and responsive journeys passed after distinguishing
monthly requests from list paging and updating the expected frame geometry.

## Combined review before retirement

The shared checkout had concurrent edits, including a separate change to
timeline profiles. Used isolated copies with the calendar applied to the
tracked sources, a separate gateway with mock OAuth and disposable databases.
Also inspected the live checkout in Storybook and ran its 66 calendar and
history tests successfully alongside the in-progress profile work.

On the original base, `verify:frontend` passed 686 unit tests, 646 catalog
cases, all 19 boards, the production build and the continuity checks. The
gateway run exposed older assumptions about premium editions, Shino and
publication metadata. Repeated the review on
`d41d9aef8572214e077cd316b5747a958eff0df9`, which includes the corresponding
wheel updates. Kept other uncommitted changes out of that candidate.

- Regenerated and checked the API pair against the updated local gateway.
  No generated differences. The 152 response cases and 22 transports passed.
- Ran `verify:frontend` and `verify:design`. The updated candidate passed
  45 architecture tests, formatting, lint, TypeScript and 724 unit tests.
  Reviewed the 193 nonblocking architecture warnings. The existing
  `useHistory` hook keeps the coupled list request, paging and invalidation
  together. Calendar loading and selection are separate. No new JSX block
  exceeds the review threshold. The production build passed.
- In each catalog run 708 of 709 checks passed directly. The profile header
  hover screenshot at 390 px exceeded its timeout under load. It passed in
  both reruns with Playwright's `--last-failed`. Both board runs then passed
  19 of 19. These were separate retries of the interrupted checks.
- Ran `verify:journeys`. All 172 passed across the full run and its isolated
  retry. The full run passed 169. Account switching, invalid input recovery
  and the full-height SVG test timed out and all three passed on retry.
  The calendar, private list, filter, responsive and language journeys passed
  in the full run. No timeouts, thresholds or test assertions were relaxed.
- Checked the Linux x64 reference manifest and ran the pinned Chromium
  image under emulation. All 19 comparisons passed across runs. Board 7
  exceeded the five-second render wait in the first run and passed with
  the same static files copied into the container. Board 14 passed in the
  full run and timed out during the extra comparison. There were no
  outstanding pixel mismatches.

## Final candidate

Before removing the study, checked the five original file hashes, the file
list, Git ownership and references outside the study. Removed only the five
files named in the design. Kept the shared Spring Mist fixture, the other
studies and all four approved captures. The live index no longer includes
`pages-prototypes-history-calendar--a`. Verified the six shared calendar
stories and six history stories with the Calendar prefix in the index.
Replayed desktop hover, Escape and selection in English, phone tap in
Ukrainian and the shared month in Czech. The parallel profile work renders
taller cards in the live checkout. The phone still reveals the first selected
tasting and the calendar remains in the document.

The final verification copies use the same source revision as the combined
review and omit the prototype. The gateway database was recreated. The API
check, 152 response cases, 22 transports and strict real requests passed on
2026-12-29 at 15:36 UTC. Confirmed the source and input against the generated
report, with 443 cases and 210 retired route denials. All eight calendar
GET results retained the statuses and content types above. The three
month requests still transferred 16,822 decoded bytes.

| Report field | Verified value |
| --- | --- |
| Revision | `d41d9aef8572214e077cd316b5747a958eff0df9` |
| Source | `e26291a84f7a0c32170f38d12fa71c48c493d85d1c5d0375d5bc9cc6618df52e` |
| Generated input | `d2172ae2152bd9b7706f8622bc4072e2234c002cbe8425f195dcf79ab6eb5da5` |

### Results after cleanup

Ran the three verification commands again on the candidate without the
study. Each command exited nonzero on its first pass. Reran the affected
checks and completed the remaining checks separately on the same sources.

| Command | Initial result | Follow-up |
| --- | --- | --- |
| `npm run verify:journeys` | 169 of 172 passed | All three timed-out history journeys passed with `--last-failed`. Covered Taste again, trash and restore, and the seven filters. |
| `npm run verify:frontend` | 45 architecture tests, formatting, lint, type checking, 724 unit tests and 707 of 708 catalog checks passed | The 390 px profile header hover check passed in isolation after another timeout. Reran all 19 boards after a 25-pixel difference on the crowded wheel. All passed against unchanged references. The Next production build passed. |
| `npm run verify:design` | 724 unit tests and 706 of 708 catalog checks passed | The provider sign-in tooltip contrast check and the phone header hover check both passed on a focused rerun. All 19 boards passed. |

Kept the original reports and retry results separate during validation.
Used the repository's `journeys` and `compare` helpers to check the exact
failed test identities against their passing retries, then checked the
successful cases against discovery and the required inventory. Both catalogs
covered all 708 cases. The gateway covered all 172 journeys. Verified all
724 unit results, 19 boards, 22 board hashes, 15 routes, 8 route style
entries, 627 story IDs, 71 components and 10 overlays. Rechecked the strict
API fingerprints after the build. No missing or skipped cases remained.
The aggregate commands still lack an uninterrupted green run.

The shared checkout also passed `npm run typecheck` and the final interactive
calendar checks. Full-suite evidence applies to the isolated calendar
candidate. Concurrent edits to the timeline profile contract and cards need
their own combined verification. No backend implementation changed here.
