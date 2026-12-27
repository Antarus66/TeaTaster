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
