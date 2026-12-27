# Sharing delivery and withdrawal evidence

## Local checks

On 2026-12-27 the isolated change based on `d0938f60` verified the following.

- New v2-only [delivery tests](../../../backend/tea/features/sharing/tests/test_privacy.py)
  cover the private default, member and guest denials, explicit opt-in,
  no public management actions, withdrawal, reissue, trash and restore.
  The generator uses 32 random bytes. The database rejects both a second
  link per tasting and a repeated token on a different tasting.
- The [HTTPS edge exercise](../../../testing/deployment/edge.py) passed
  in an isolated production-shaped Compose deployment. Page and public
  resource responses received one `X-Robots-Tag: noindex`,
  `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`.
  The checks included 200, HTTP redirect 308, unavailable 404, media
  rejection 406, throttle 429 and web service failure 502 or 504. Browser
  CSP, frame denial, nosniff, Vary and immutable assets remained intact.
  No synthetic token, note or referrer appeared in web, API, gateway or
  database diagnostics. The control verified expected bounded events.
- Four Playwright sharing journeys passed. A separate development log
  check first detected six raw Next.js share requests. After the filter
  and a fresh build, all four journeys passed again. An ordinary query
  marker remained visible in web logs. Random share, note and referrer
  markers and raw bearer paths were absent in web, gateway and API logs.
- [Withdrawal tests](../../../backend/tea/features/sharing/tests/test_withdrawal.py)
  exercise the protected file, rejected callers, expiry, stale revisions,
  repeat calls, rollback, concurrent withdrawal and competing owner consent.
  A disposable operator job used a root-owned fixture with a dedicated
  UID and group. The public API changed from 200 to 404 with intact
  privacy headers. One journal event persisted. Replay failed.

## Review

Sharing owns the targeted grant decision. The command separately verifies
operator admission and never consumes browser credentials. The service
locks the administrator row before the active tasting, rechecks freshness
and reuses the owner withdrawal operation with its revision and journal
checks. A denial never discloses grant state. The public serializer and
product operations are unchanged. No schema or migration was added.

The gateway reuses the complete browser policy. The frontend configuration
owns development request logging. Explicit paths make the scope readable,
ordinary requests remain observable, both sensitive paths are colocated
and the filter needs no product import. No TypeScript or visible UI changed.

The isolated backend harness passed 111 harness, 281 application and 21
production-route tests, without skips. The journal base had two outstanding
findings on a long boundary definition and duplicate recovery rotation.
Repeat the full gate on the coordinated integration. The initial strict
API run passed 215 responses and 210 retired denials. Verify the integrated
revision independently before sign-off. Production staff issuance, live
events and the legal classification remain unverified.

## Local integration on 2026-12-27

The sharing worktree started at `bc6c1a8`. All records, grants and provider
identities used here were synthetic. No production service was contacted.

### Reporting decision

The repository contains no supported determination for item 8.14. The
[launch gate](../../../deployment/release.py) still requires a supported
disposition for `reporting-duty`. All ten tests in
`python3 -B -m unittest discover -s testing/deployment -p test_launch.py -v`
passed, including rejection of an unresolved condition. No reporting
feature was added. Both 3.1 and 3.2 remain pending until the owner records
the basis and the applicable behavior can be checked.

### Migration and access

The [migration regression](../../../backend/tea/features/sharing/tests/test_lifecycle.py)
creates two grants at migration 0008 and upgrades through 0009 to the
latest schema. The active URL survives. Its private note remains stored
with consent off. In JSON and the negotiated media, an anonymous reader
receives no note or owner. The negotiated response has no controls.
The discarded grant for the trashed tasting returns the same 404 body
as an unknown grant. All these responses prohibit storage.

An independent upgrade on the isolated development database used the
same two cases. Chromium opened the active, trashed and unknown bookmarks
through the gateway. The page shell returned 200 for each. The v2 public
results returned 200, 404 and 404 respectively in both media. The visitor
made no private API requests. The public result omitted the private note,
owner and bearer value.

The root `python3 testing/backend/verify.py` run passed 111 harness tests,
300 application tests and 21 tests with historical adapters disabled.
There were no failures, skips, missing IDs or duplicates. Checks covered
16 migrations, 181 historical requests, 111 routes, 14 v2 resources,
23 schema operations and 170 stable seed IDs. The 635 scenario entries
are inventory only. The sharing tests exercise owner isolation, rejection
of other members, anonymous projections, simultaneous grant operations,
withdrawal, consent, trash and migration.

An earlier `--strict` run reported a failure and missed three correction
tests during resource pressure. The explicit `--strict` rerun passed with
the same complete counts as the default run. No test was excluded.

### Gateway and owner explanation

All six [sharing journeys](../../../frontend/browser/history/share.spec.js)
passed with mock OAuth through port 8613. The privacy notice explains the
private default, note consent and possible copies. Opening the dialog,
selecting notes and dismissing it sends no write. Reopening resets the
selection. A separate visitor sees notes only while the owner permits it.
Revocation and trash invalidate the old link even after replacement,
restoration or purge.

The page and public resource each carried one `X-Robots-Tag: noindex`,
`Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`
on the active and unavailable paths. A scan of 569 lines from the web,
API, gateway and database found zero matches for the three synthetic
bookmark markers, the note marker and the two raw sharing path prefixes.
Earlier runs hit a full Docker volume and a browser timeout. The final
six passed in 13.3 seconds without increasing timeouts.

`npm run typecheck`, `npm run verify:architecture` and `npm run lint`
passed. The architecture suite passed all 40 tests on rerun after a
timeout and emitted 100 review warnings. Combined frontend and design
checks remain with the integration owner.

### Strict API evidence

Both before and after the regression changes, the frontend ran
`npm run api:generate` and `npm run api:check` against the development
gateway, followed by `npm run api:test` and strict `npm run api:verify`.
The generated schema and validator pair stayed unchanged. Each run passed
130 response cases (128 JSON validators), 22 transport tests, 15 control
tests, 228 real responses and 210 retired-route denials. The API reports
identified source digests `f7716584abab` and `5ce93446d2f5` with common
input digest `54c6644ca867`. Repeat the gate on the final combined revision.

Forty responses per run covered the following sharing variants.

| Operation | Verified results |
| --- | --- |
| Owner GET | 200 private, unchanged after denial and disabled after revocation. Guest 403, missing 404 and unsupported media 406. |
| Owner PATCH | 200 issue, explicit note consent and withdrawal in both media. Invalid and legacy bodies 400, guest 403, missing 404, unacceptable media 406, conflicting change 409, stale or pre-revocation tag 412, form 415 and absent tag 428. |
| Public GET | 200 with and without consent in both media. Signing in adds no owner fields. Missing and revoked 404, unacceptable media 406. |
| Owner and public protocol | HEAD and OPTIONS 200, PUT 405. |

Two further real requests through Playwright used the JSON tag with
negotiated media and the negotiated tag with JSON. Both PATCH calls
returned 412 problem responses and left sharing disabled.

### Design review

- The owner view checks access and conditional writes under the tasting
  lock. The service owns grant changes. The management command separately
  checks operator admission. Withdrawal tests cover races and rollback.
- The public serializer owns the field list for both media. Visitor tests
  check the same projection with either authentication state and check
  consent independently of publication. No owner controls are needed.
- Both withdrawal callers use `withdraw_link` for the revision check and
  revocation journal. Administrative withdrawal locks the operator before
  the active tasting and rechecks freshness. A replay cannot affect a new
  grant. The service accepts IDs and decisions without HTTP dependencies.
- Tests use existing fixtures and requests. No additional policy, model,
  production query, lock, adapter or exception was needed. The history
  browser suite owns a single bookmark helper with an explicit expected
  status. It checks headers together, keeps owner actions in the test
  and records booleans for sensitive comparisons. No TypeScript, rendered
  UI, baseline or prototype changed.
