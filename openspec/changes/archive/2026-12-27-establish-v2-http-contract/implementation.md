# HTTP v2 verification

## Scope and comparison

The first candidate kept the v1 include only. Its generated pair and all
130 gateway cases passed with the new route rules and both gateways.
The unpublished reads failed their new checks. Restoring that v1 image
and matched client is the fallback. No v2 data migration or v2 dependency
in the default browser was introduced. The first combined schema changed
22 legacy identifiers because the generator inferred a shorter common
path. Pinning the version prefix preserves every v1 definition. The only
additions are two wheel operations and Problem and FieldProblem.

The combined candidate is f4f4ffc. Scripts validated the development
document with spectacular and generated and rechecked the pair on Node 24.
There are 88 response keys, including 84 JSON validators. The old session
compatibility rule remains scoped to the guest user and lasts until the
legacy operation disappears. The server verifies 181 v1 probes and checks
v2 against an independent operation inventory and explicit new fixtures.

## Scenario review

| Scenario | Owner and evidence |
| --- | --- |
| An existing and a new caller | Wheels uses published_response for both versions. VersionedWheelTests and the two historic cases compare whole snapshots, translations, missing versions, order and publication identity. |
| Gateway policy | Deployment version_routes and edge rehearsal exercise routing, headers, query, unknown versions, blocked readers, shared throttles and privacy. The cache middleware tests cover failures, redirects, public policy and unaffected static resources. |
| Distinguishable versioned operations | VersionTests and HTTP controls reject changed components, a dropped operation, other versions, method, media and missing validator execution. The live checks exercise literal precedence, DEBUG readers and both feature aliases. |
| Creation, retry and no content | The protocol fixture checks 201 Location, 200 replay and 204. Product writes still use the corrected v1 operations below. |
| Discover method support | The wheel HEAD, OPTIONS and method cases check empty bodies and Allow. The protocol item checks Accept-Patch. |
| Distinguishable failures | config.problems constructs approved errors only. The protocol tests cover invalid fields, unsupported media, draft conflict and routing errors. Both actual wheel operations reject incompatible Accept. |
| Access and unavailable links | Protocol fixtures exercise 403 and indistinguishable unavailable responses, remove sensitive values on server failures and preserve v1, provider and admin behavior. V1 public reads cover revocation and trash. |
| Intermediary error | clientV2 tests preserve 429 and 502, Retry-After, cancellation and no write retry. |
| Distinguishable empty and failed responses | Transport and live collector separate HEAD from 204 and validate problems exactly once. Client tests reject missing JSON and preserve status on malformed problems. |
| Version changed | The locked fixture rejects absent, weak and stale proof without a write. Forced failure rolls back the transaction. |
| Specific validator | The fixture accepts strong matches inside lists and rejects malformed, mixed legacy and wildcard forms. |
| Traverse bounded pages | Scoped link fixtures check relative targets, filter preservation and refusal. Actual v2 pagination and writes belong to the resource change. |

## Design review

1. Wheels owns publication and the view selects the version. The historic and missing cases preserve that split.
2. The error policy belongs to config.problems. The middleware and view reuse it, including on routing failures.
3. Session tests preserve guest and member behavior and the wheel comparison verifies identical results without writes.
4. Shell imports only current. Tasting also owns pinned ID validation. Both expose typed promises and use the exact reader alias.
5. The existing published_wheels query has no dependency on client transport. No alternate snapshot loader was introduced.
6. Both routes reuse the same serializer. Only shared HTTP dispatches generated validators. The executed key and validator result are inspected independently.
7. No new model or query layer is necessary. A relative path and explicit version cover both clients. Unsupported versions fail closed.

The browser owner separated success, empty and failure handling for
readability. Version-specific aliases, explicit v1 selection for pending
saves and strict URL tests keep behavior predictable. CSRF, dispatch and
response metadata stay together. Feature readers have no dependency on the
validator table. Generated code remains machine-owned. Architecture warnings
were reviewed separately from mandatory checks. No component, token,
translation, stored draft or visual baseline changed.

The shared run exercises shell and tasting via both versions. The same
source verifies account session and sign-out, tea-collection query and
discarded results, history filters and guarded restore and purge, review
metadata and trash, and sharing proofs and public targets on v1.

## Strict API evidence

- revision `f4f4ffcd54daba0b966839aba7d03c105232f936`
- source `48e19ca113ed89a68d1e2a7c7ad1dcca2971f9c2544b4523552e6ddf7c8b79fa`
- input `48407460ad561dff5081cf9f8a84a4288ebf1d8a2158d8f66013ee7c8a6ef01f`
- checkedAt `2026-12-26T23:13:26.915Z`

The real gateway exercised 144 cases. Only identity providers were simulated. Test values and private URLs are excluded.

| Method | Template | Media | Check | Status and independent case |
| --- | --- | --- | --- | --- |
| DELETE | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestRevoke, 409 staleRevoke, 428 unguardedRevoke, 412 expiredRevoke, 400 invalidRevoke, 200 revoke, 404 hiddenRevoke |
| GET | /api/v1/public/tastings/{token}/ | application/json | valid | 200 public, 200 publicWithNotes, 404 unavailable |
| GET | /api/v1/ready/ | application/json | valid | 200 ready, 503 outage |
| GET | /api/v1/redoc/ | text/html | protocol | 200 redoc |
| GET | /api/v1/session | text/html | protocol | 301 slash |
| GET | /api/v1/session/ | application/json | valid | 200 guest, 200 member, 200 saveOwner, 200 confirmOwner, 503 unavailableSession, 200 loggedOut |
| GET | /api/v1/swagger/ | text/html | protocol | 200 swagger |
| GET | /api/v1/tastings/ | application/json | valid | 403 guestTimeline, 400 invalidFilter, 200 timeline, 200 emptyHistory |
| GET | /api/v1/tastings/{id}/ | application/json | valid | 403 guestDetail, 200 detail, 404 hiddenDetail, 200 restored |
| GET | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestGrant, 200 grant, 200 afterRevocation, 404 hiddenGrant |
| GET | /api/v1/tea-types/ | application/json | valid | 403 guestKinds, 200 kinds |
| GET | /api/v1/teas/ | application/json | valid | 403 guestTeas, 200 emptyTeas, 200 teas, 400 badTeaCursor, 200 inlineTeas, 200 archived |
| GET | /api/v1/teas/{id}/ | application/json | valid | 403 guestTea, 200 tea, 404 missingTea |
| GET | /api/v1/trash/ | application/json | valid | 403 guestBin, 200 bin, 400 badBinCursor, 200 secondBin, 200 retainedEntry, 200 emptyBin, 200 inlineBin |
| GET | /api/v1/wheels/current/ | application/json | valid | 200 current, 404 missingCurrent |
| GET | /api/v1/wheels/{id}/ | application/json | valid | 200 pinned, 404 missingPinned, 200 historic |
| GET | /api/v2/wheels/current/ | application/json | valid | 200 v2Current, 200 v2CurrentTasting |
| GET | /api/v2/wheels/current/ | application/problem+json | valid | 406 v2CurrentFormat, 404 v2MissingCurrent |
| GET | /api/v2/wheels/{id}/ | application/json | valid | 200 v2Pinned, 200 v2Historic |
| GET | /api/v2/wheels/{id}/ | application/problem+json | valid | 406 v2PinnedFormat, 404 v2MissingPinned |
| HEAD | /api/v1/public/tastings/{token}/ | application/json | protocol | 200 headPublic |
| HEAD | /api/v1/ready/ | application/json | protocol | 200 headReady, 503 headOutage |
| HEAD | /api/v1/session/ | application/json | protocol | 200 headGuest, 200 headMember, 503 headUnavailable |
| HEAD | /api/v1/tastings/{id}/share/ | application/json | protocol | 200 headGrant |
| HEAD | /api/v1/wheels/current/ | application/json | protocol | 200 headCurrent, 404 headMissingCurrent |
| HEAD | /api/v1/wheels/{id}/ | application/json | protocol | 200 headPinned, 404 headMissingPinned |
| HEAD | /api/v2/wheels/current/ | application/json | protocol | 200 headV2Current |
| HEAD | /api/v2/wheels/{id}/ | application/json | protocol | 200 headV2Pinned |
| HEAD | /api/v2/wheels/{id}/ | application/problem+json | protocol | 404 headV2Missing |
| OPTIONS | /api/v1/session/ | application/json | protocol | 200 sessionOptions |
| OPTIONS | /api/v1/tastings/{id}/ | application/json | protocol | 200 tastingOptions |
| OPTIONS | /api/v1/tastings/{id}/share/ | application/json | protocol | 200 grantOptions |
| OPTIONS | /api/v1/teas/{id}/ | application/json | protocol | 200 teaOptions |
| OPTIONS | /api/v2/wheels/current/ | application/json | protocol | 200 v2WheelOptions |
| PATCH | /api/v1/tastings/{id}/ | application/json | valid | 403 guestCorrect, 400 invalidCorrection, 200 correct, 404 hiddenCorrection |
| PATCH | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestConsent, 409 staleConsent, 428 unguardedConsent, 412 expiredConsent, 415 formConsent, 400 invalidConsent, 200 consent, 404 hiddenConsent |
| PATCH | /api/v1/teas/{id}/ | application/json | valid | 403 guestEditTea, 404 editMissingTea, 400 invalidEdit, 200 editTea, 200 archive, 200 archiveAgain, 200 ignoredEdit |
| POST | /api/v1/logout/ | application/json | valid | 403 guestLogout |
| POST | /api/v1/logout/ | empty | empty | 204 logout |
| POST | /api/v1/tastings/ | application/json | valid | 403 guestSave, 415 formSave, 400 invalidSave, 201 save, 200 replay, 409 changedDraft, 200 purgedReplay, 409 purgedConflict, 201 inlineSave, 200 inlineReplay |
| POST | /api/v1/tastings/{id}/restore/ | application/json | valid | 403 guestRestore, 404 hiddenRestore |
| POST | /api/v1/tastings/{id}/restore/ | empty | empty | 204 restore |
| POST | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestIssue, 200 issue, 409 staleIssue, 428 unguardedIssue, 412 expiredIssue, 400 invalidIssue, 200 repeatedIssue, 412 delayedIssue, 404 hiddenIssue |
| POST | /api/v1/tastings/{id}/trash/ | application/json | valid | 403 guestTrash, 404 hiddenTrash |
| POST | /api/v1/tastings/{id}/trash/ | empty | empty | 204 trash, 204 discard, 204 inlineTrash |
| POST | /api/v1/teas/ | application/json | valid | 403 guestCreateTea, 201 createTea, 400 invalidTea, 201 ignoredCreate |
| POST | /api/v1/trash/empty/ | application/json | valid | 403 guestPurge, 415 formPurge, 400 badConfirmation, 400 unpairedConfirmation, 409 staleConfirmation |
| POST | /api/v1/trash/empty/ | empty | empty | 204 purge, 204 inlinePurge |
| PUT | /api/v1/teas/{id}/ | application/json | protocol | 405 unsupported |
| PUT | /api/v2/wheels/{id}/ | application/problem+json | protocol | 405 v2WheelMethod |

## Final checks

Both backend modes passed 106 harness and 181 Django tests with no
missing or skipped IDs. The populated upgrade and read-only rollback
preserved v1 data, grants, receipts and identities. The TLS rehearsal
verified mixed budgets, both proxies, forwarding, blocked private paths,
restore and rotation on disposable infrastructure. Re-running the v1
candidate 19b4232 after the dual version passed all 130 gateway cases.

Strict frontend verification passed 245 tests, 295 catalog checks, 19 boards,
the production build and architecture checks. The browser owner inspected
History Guest and Failure, Live tasting Guest and Sign In Session Failure,
Review Public and Public Unavailable in Storybook at 1440 by 900 and 390 by
844 in English, Ukrainian and Czech. All 36 checks passed with retry, focus
and overflow checks. All 103 gateway journeys passed, including sign-in,
saved and historical tastings, archive, purge, sharing and public review.
No visual references changed.

The isolated browser worker lacked six new examples until integration.
The combined run checked all 88 examples and 22 strict transport tests.
The pending integration merge repeated type, architecture, unit and live
checks with identical source and generated input digests. No missing,
skipped or warning-only contract evidence remains. This verifies the
local candidate only. No deployment was performed.
