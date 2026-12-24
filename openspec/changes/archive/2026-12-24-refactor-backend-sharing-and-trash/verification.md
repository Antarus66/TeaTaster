# Sharing and trash verification

The worker started at `7525d5c` on `codex/tt26b9/sharing-and-trash`.
The original contract comes from `4e25840`. The pre-move backend command passed 44 harness and 85 Django tests.
Fifteen focused tests passed on the old endpoints. They included stale revisions, missing headers, malformed consent and repeated deletion.

## Lock order

- Select the active tasting for the authenticated owner. Lock it before reading or writing a grant.
- Compare the supplied revision with the locked row before parsing consent. Legacy POST may omit the header.
- Reuse the current grant on a repeated issue. Do not rotate its revision. An absent grant makes DELETE idempotent.
- For trash, lock the owner's active row. For restore, lock the owner's deleted row.
- Call `revoke_locked_link` inside the transaction for a live grant withdrawal or a move to trash.
  It deletes any grant and rotates the revision once. The caller saves the revision with the other tasting changes.
  A restore leaves the revision unchanged. It never restores a grant.
- For purge, lock the matching owner rows in ascending primary key order.
  Delete only the confirmed records that remain in trash.

## Pre-merge results

The implementation revision is `2927b69`. I tested the new handlers with isolated route mounts before switching both route modules together.
The [test map](../../../../testing/backend/test_moves/refactor-backend-sharing-and-trash.json) records the seven sharing moves.
The cross-feature comparison retained all 219 assertion calls across the 38 original tests.

| Scope | Executed evidence |
| --- | --- |
| Management | `test_contract.py` and `test_lifecycle.py` covered owner reads, missing CSRF, guests, other members, repeated operations and stale revisions. |
| Consent | Stale or missing revisions took precedence over malformed consent. A valid revision required a literal boolean. Repeating the current consent value still advanced the revision. |
| Public reads | `test_public.py` compared both tracking modes against explicit public fields with and without consent. Saved strengths and the pinned wheel survived publication. Reading required three queries. Serialization needed none. |
| Unavailable links | Unknown, revoked, replaced, trashed, restored and purged cases had the same unavailable response. Cache and log checks passed. |
| Lock order | Separate PostgreSQL connections raced two issuers, then issue against trash. Exactly one grant survived concurrent issue. No grant survived trash. |
| Revocation | `test_services.py` and `test_moves.py` checked exactly one rotation on trash with and without a grant. A failed tasting write restored the previous grant and revision. |
| Migration | The 0008 to 0009 cleanup case retained the active grant, disabled consent and removed the deleted tasting's grant. The test confirmed the final migration ledger. |
| Trash | Tied deletion times used descending IDs. Owner cursors, repeated and missing boundaries, 100-item pages and summary fields matched. The next session-authenticated page required four queries. |
| Purge | Invalid, non-integer, overlong and out-of-range batches failed. The limit applied before deduplication. Repeated valid batches returned 204. Restore and purge retained unrelated rows, teas and wheels. |

### Checks

- `python manage.py test --noinput tea.features.sharing tea.features.tastings.trash tea.tests.test_private_api` passed 21 tests.
- `python3 testing/backend/verify.py` passed 44 harness tests and 95 Django tests without failures, skips, missing or duplicate cases.
  The original and candidate matched on 180 requests, 112 routes, ten model snapshots, 23 schema operations and nine migrations.
- Another comparison on isolated installations matched 140 lifecycle requests against `4e25840`.
  It compared status, headers, cookies and response bodies for tracked and untracked results. The report contains no grant or note data.
- `npm ci --no-fund --no-audit` installed the locked dependencies.
  The isolated gateway on port 8770 used the original client with simulated OAuth.
  The browser command passed all 20 tests without skips. The review pattern also selected four profile review cases.
  The tests covered focus refresh, revoked links, anonymous isolation, restore and interrupted purge. The helper removed the stack and volume.

```sh
npm run browser -- share.spec.js privateLists.spec.js history.spec.js review.spec.js
```

- Ruff lint and format checks passed on all 21 inspected files.
  The dependency check found no cycles or HTTP imports in services. No original module import remains.
  `openspec validate refactor-backend-sharing-and-trash --strict` passed.

## Handoff

The integrator owns removal of 15 obsolete findings.
The old `sharing.py` resolved one APP_ROOT and seven DEFINITION findings.
The old `trash.py` resolved one APP_ROOT and four DEFINITION findings.
The old `test_sharing.py` resolved one APP_ROOT and one B905 finding.

The source review found 13 boundary, 60 lint and seven format findings outside these features.
The final integration owner must remove those findings.
Task 4.6 requires the coordinator to repeat the harness and lifecycle checks after the merge.
The scenario inventory alone does not establish full application coverage.

## Integration

The coordinator reviewed worker 8c12ffc and tested the combined tree at ef1dd9e.
The default backend command passed. The original reference remains unchanged.
The integrator removed resolved allowances. The combined report lists 80 original occurrences.

~~~text
PASS harness 44 tests.
PASS http 180 requests, 23 operations, 112 routes and 10 model snapshots match the original.
PASS migrations 9 application migrations.
PASS schema 23 operations.
PASS seed Two seeds, 170 stable IDs.
PASS tests 95 tests, 0 failed, 0 skipped, 0 missing, 0 duplicate IDs.
  20 passed (35.2s)
~~~
