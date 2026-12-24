# Tasting verification

## Input revision

The preparation revision `f2d1e3d` includes collection `4893a1c`, accounts `574c9bd` and wheels `3ecb780`.
The [combined checks](../2026-12-24-refactor-backend-wheels/verification.md#integration) cover login, publication, inline saves and pinned reads.
Before the move, the backend command passed 44 harness tests and 64 Django tests. All reference comparisons passed.
The original endpoint passed four new replay tests and the twelve original tasting and history tests.

I compared 54 additional requests with `4e25840` on isolated PostgreSQL installations.
The responses, headers, errors, receipts, denials, metadata corrections, history pages and query counts matched.
With either one or two tastings, the first page used five queries. A filtered page used five. An empty second page used four.

## Python interfaces

- `active_tastings(user)` returns a composable queryset of active records for the owner.
  `tasting_details(user)` adds the tea, type, pinned wheel, groups and picks.
- `get_timeline(user, filters)` accepts validated filters. It returns the owner's complete aroma choices, filtered total and current page of tasting cards.
- `save_tasting(owner_id, payload, ...)` accepts the parsed input before normalization.
  Supply the draft parser and submission parser as keyword arguments. The service returns the tasting and its creation flag.
  The service checks replay before it calls the submission parser.
- Use `locked_tastings(user)` for a correction. Select the active row before parsing the request.
  Pass the locked row and validated metadata to `correct_metadata`. Read the result before the transaction ends.
- Sharing can import `ObservationGroupSerializer`. Trash can import `TastingSummarySerializer`.
  Both imports succeeded without loading tasting views. All 15 generated components in the isolated serializer check matched the original schema.

## Pre-merge evidence

The tasting branch `codex/tt26b9/tastings` started at `f2d1e3d`. The implementation is `9ac2b03`.
It changes the tasting feature, its tests and routes, and the two consumer imports in sharing and trash.
The [test map](../../../../testing/backend/test_moves/refactor-backend-tastings.json) records twelve moves.

### Behavior

| Scope | Checks and observed result |
| --- | --- |
| Submission | Strict fields reject coercion, invalid quantities and nonfinite numbers. Notes keep whitespace. The 20,000 character limit, nulls and omission rules match the original. |
| Observations | Tracked gaps and group zero work. Duplicate picks, normalized duplicate intensity keys, wrong groups and foreign leaves fail. A retired leaf stays valid on its pinned wheel. |
| Replays | Two concurrent requests returned 201 and 200 with identical receipts. One tasting, one inline tea, two groups and two picks survived. Changed invalid content returned 409. |
| Ownership | A second owner saved the same draft ID independently. The first owner recovered the original receipt after archive, trash and a lost acknowledgment. |
| UUID parsing | The original DRF field accepts JSON `true` as UUID integer 1. The raw payload fingerprint distinguishes it from JSON `1`. The new code retained that behavior. |
| Rollback | An injected failure during the second group removed the tasting, tea, both groups and all picks. An invalid later measurement left earlier values unchanged. |
| Corrections | Missing ownership took precedence over malformed input. Invalid, duplicate and empty corrections failed. Null cleared one measurement. Unspecified fields, timestamps and intensities stayed unchanged. |
| Timeline | All seven filters, both Prague clock changes, UTC default, invalid zones, tied times and 20-item paging passed. Owner choices excluded trash and other accounts. |
| Historical labels | Filters used the newest label among the owner's saved versions. Cards kept their own pinned colors and separate IDs with equal names. Repeated picks appeared once. |
| Read cost | One and 20 cards each used five queries. Detail used three queries and no additional queries during serialization. List responses omitted full wheels. |
| Consumers | The share allowlist, private trash summaries, restore, purge and revision checks passed with the new imports. The tasting core imports neither consumer. |

### Commands and results

- `python manage.py test --noinput tea.features.tastings tea.test_sharing tea.tests.test_private_api` passed 43 PostgreSQL tests.
- `python3 testing/backend/verify.py` passed 44 harness tests and 85 Django tests. No test failed, skipped, disappeared or ran twice.
  All nine migrations, 170 seeded IDs, 23 schema operations, 112 routes and ten model snapshots matched.
  The HTTP comparison passed 180 requests. The extra 54 requests also matched the original after the switch.
- The assertion comparison retained all 219 original calls in 38 methods. The map now covers 31 relocated tests across the series.
  The purge race now lives in `tastings/trash/tests/test_purge.py`. No original module import remains.
- Ruff lint and format checks passed for all 29 inspected Python files. `openspec validate refactor-backend-tastings --strict` passed.
- The isolated browser stack used port 8768, synthetic OAuth and locked dependencies from `npm ci --no-fund --no-audit`.
  All 45 Playwright journeys passed without skips. The helper removed the stack and volume.
  The command ran in `frontend/` with the original client and no UI edits.

```sh
npm run browser -- save.spec.js drafts.spec.js tracking.spec.js intensity.spec.js \
  history.spec.js historyFilters.spec.js review.spec.js profile-
```

## Handoff

No new style, dependency or contract finding remains.
The pre-merge source review found 61 lint, seven format and 27 boundary findings outside this feature.
The remaining owners will remove those findings with the corresponding code.
The integrator owns removal of 24 obsolete entries.

| File under `backend/tea/` | Resolved |
| --- | --- |
| `tastings.py` | One APP_ROOT, 15 DEFINITION, two B904, one E501 and one W505 |
| `test_history.py`, `test_tastings.py` | One APP_ROOT per file |
| `sharing.py`, `trash.py` | One W505 per file |

The integrator must repeat the harness and consumer checks for task 5.6 on the merged revision.
The scenario inventory covers 396 original headings. The final change owns the full application review.

## Integration

The coordinator reviewed worker 67e312e and tested the combined tree at 4aef3b8.
The default backend command passed. The original reference remains unchanged.
The integrator removed resolved allowances. The combined report lists 95 original occurrences.

~~~text
PASS harness 44 tests.
PASS http 180 requests, 23 operations, 112 routes and 10 model snapshots match the original.
PASS migrations 9 application migrations.
PASS schema 23 operations.
PASS seed Two seeds, 170 stable IDs.
PASS tests 85 tests, 0 failed, 0 skipped, 0 missing, 0 duplicate IDs.
  45 passed (1.4m)
~~~
