# Resource verification

## Scope

The 20 v2 product methods implement the Level 2 matrix. The 22 corrected
v1 operations and internal readiness remain available. Provider forms,
callbacks, admin and browser routes keep their own contracts. The default
browser still uses v1. The updated contract and rehearsal instructions
are in backend/PRIVATE_API.md.

## Scenario review

| Scenario | Owner and evidence |
| --- | --- |
| Session lifecycle | Accounts uses a shared projection and logout function. VersionedSessionTests checks role, provider return, guest, read-only identity, session isolation and missing identity. Member to guest and reconnect use actual CSRF cookies through the proxy. |
| Missing CSRF | The session request without CSRF fails 403, then the same user remains available. A legacy proof on logout fails 400. |
| Select a tea | Collection uses the original eligibility and archive rules. The two real pages use 100 rows, opaque cursor, encoded filter and Link. The continuation has no repeated IDs. The collection tests check wrong account, route, scope, missing boundary and repeated archive. |
| Change while editing | The old detail proof gives 412 after a write. TypeReassignmentTests covers simultaneous swaps, blocked replacement, removed type and label change. Invalid type IDs cannot select another row by truncation. |
| First and subsequent submission | The gateway compares 201 Location, a 200 receipt in both directions across versions and 409 on changes. Previously purged receipts still match. No replay has a creation Location. |
| Concurrent submit | MixedVersionTests observes PostgreSQL blocking on separate connections. Concurrent equivalent saves return the same ID. Changed content conflicts. A waiting inline retry creates once after rollback. Archived references and purges preserve replay. |
| Review and correct | Tasting tests cover filters and date bounds, choice order, translated historical version and measured groups. Timeline SQL stays at five queries, detail at three and rating correction at four SELECTs. |
| Invalid or stale correction | A related tea or type change, lifecycle transition or intervening edit invalidates the displayed proof. Immutable observation fields and invalid measurements fail atomically. |
| Move and restore | The trash owner shares set_tasting_state between both versions. Restore leaves the grant withdrawn. An identical state with current proof leaves the tag and occurrence unchanged. |
| Intervening state changes | The gateway deliberately resends the pre-restore tag. It receives 412 even though the state has the original name. Stale bin confirmations give 409 and leave the page intact. |
| State changes and empty commands | State reads and updates return JSON and strong validators. Purge and session deletion return 204. Legacy move and restore remain void. Tests check missing, foreign, active and absent entries. |
| Explicit consent | Sharing accepts one boolean field. Enabling leaves notes hidden. Consent requires a separate checked write. Mixed input, private consent, legacy and mismatched proof fail independently. |
| Withdrawal and disclosure | A delayed enable fails 412. A revoked bookmark returns the same problem as an unknown token. Anonymous and member data match the allowlist. V1 and v2 writers race under the same lock. |
| Explicit targets | TrashResourceTests traverses and purges 201 entries in bounded batches. No malformed or oversized confirmation deletes any row. Versioned purge candidates remain scoped to the current account and bin. |
| Concurrent changes | TrashContentionTests observes actual blocking for two moves, grant issue and trash, restore and purge, replay and purge and simultaneous purges. Each order leaves at most one receipt, preserves active records and never revives a withdrawn grant. Forced rollback restores grants and version fields. |

## Backend decisions

1. Each feature owns its view and policy. The access tests call each version through the same session and projection.
2. The versioned view and configuration own problem, negotiation and method policy. The independent probe checks all 13 named routes using OPTIONS and a disallowed method.
3. Both save paths use the same receipt and owner lock. The cross-version real requests and database races check equivalent bodies, state and conflicts.
4. Sharing exposes only enabled, consent and path to owners. Public reads exclude private keys even on signed-in requests. The independent invalid examples reject additional properties.
5. The domain services know rows, locks and validated values. The adapters handle HTTP status, field parsing, response projection and attached tags. The transaction tests use real separate connections.
6. Both writer versions share moves, correction and grant decisions. Common pagination owns cursor scope and the Link header. One tag parser accepts strong matches and rejects wildcard, weak-only or malformed input.
7. The related type and tea locks are part of detail loading. The four-query rating budget caught a separate locking read and passes after combining it. A parameterized PostgreSQL FOR SHARE is confined to collection services because the ORM's exclusive lock would serialize type swaps. Retire this query when the ORM supports that shared row lock with equivalent tests.

## Contract review

The historical comparison retains 181 original requests and all 23 v1
operations. The versioned matrix rejects an absent or extra method, changed
status or media, redirects and missing proofs. A partial candidate failed
all eleven additional method checks before registration. All pre-existing
schema operations and components passed exact comparison. The only new
components describe state, its enum and the state and sharing writes and
responses. TypeScript and validators were generated together from the
validated development gateway. Each negative v2 fixture checks the field
that caused rejection.

The frontend uses versioned functions in each feature's services and its
own generated type aliases. One recognizable request per function keeps
the code readable. Timeouts, empty successes, errors and tagged responses
are distinct. Grouping by resource keeps the adapters cohesive. HTTP
handles authentication, cancellation, version choice and validator access,
so no feature consumes the private validator table. No screen, design token,
stored payload or visual reference changed. The required Session.user
compatibility rule retains guest null until upstream tooling supports it.

## Rollback and operational limits

Migration 0014 uses PostgreSQL's volatile random UUID default to initialize
each existing and new row. Plan a write pause for the populated table
rewrite. The shared writer and column must remain through overlap.
The protected fallback at 0e18aaf retains this migration, the rotating
writer and corrected v1 plus the two wheel reads. Its matching pair and
all 144 live cases passed after publication of the broader API.
The TLS rehearsal verified unmodified strong tags with compression
requested, redacted errors without proof, blocked private paths and
recovery. These were isolated checks. Live infrastructure and deployment
approval are outside this run.

## Strict API evidence

- revision `b2fbdfa6e0002ce6510e94eae4704bf38549afb5`
- source `0c7fd3fea9c0c803576674c88a49557cd7f5ad206151e97a7ed90a615ded0829`
- input `f00dfbd470d7032d892bcb1b41109518cccead3a783a7f2e876ed44a0150573b`
- checkedAt `2026-12-26T23:41:59.881Z`

The real gateway exercised 296 cases. Only identity providers were simulated. Test values and private URLs are excluded.

| Method | Template | Media | Check | Status and independent case |
| --- | --- | --- | --- | --- |
| DELETE | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestRevoke, 409 staleRevoke, 428 unguardedRevoke, 412 expiredRevoke, 400 invalidRevoke, 200 revoke, 404 hiddenRevoke |
| DELETE | /api/v2/session/ | application/problem+json | valid | 403 resource-leave-guest, 406 resource-leave-format, 400 resource-leave-invalid, 403 resource-leave-csrf |
| DELETE | /api/v2/session/ | empty | empty | 204 resource-leave-Logout |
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
| GET | /api/v2/public/tastings/{token}/ | application/json | valid | 200 resource-public-Visitor, 200 resource-public-WithNotes, 200 resource-public-SignedIn |
| GET | /api/v2/public/tastings/{token}/ | application/problem+json | valid | 406 resource-public-format, 404 resource-public-missing, 404 resource-public-revoked |
| GET | /api/v2/session/ | application/json | valid | 200 resource-session-Guest, 200 resource-session-Member, 200 resource-session-AfterDenial, 200 resource-session-Reconnect |
| GET | /api/v2/session/ | application/problem+json | valid | 406 resource-session-format, 503 resource-session-unavailable |
| GET | /api/v2/tastings/ | application/json | valid | 200 resource-timeline-Timeline |
| GET | /api/v2/tastings/ | application/problem+json | valid | 403 resource-timeline-guest, 406 resource-timeline-format, 400 resource-timeline-invalid |
| GET | /api/v2/tastings/{id}/ | application/json | valid | 200 resource-detail-Review |
| GET | /api/v2/tastings/{id}/ | application/problem+json | valid | 403 resource-detail-guest, 406 resource-detail-format, 404 resource-detail-missing |
| GET | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-grant-Private, 200 resource-grant-Disabled |
| GET | /api/v2/tastings/{id}/sharing/ | application/problem+json | valid | 403 resource-grant-guest, 406 resource-grant-format, 404 resource-grant-missing |
| GET | /api/v2/tastings/{id}/state/ | application/json | valid | 200 resource-state-Active |
| GET | /api/v2/tastings/{id}/state/ | application/problem+json | valid | 403 resource-state-guest, 406 resource-state-format, 404 resource-state-missing |
| GET | /api/v2/tea-types/ | application/json | valid | 200 resource-types-Types |
| GET | /api/v2/tea-types/ | application/problem+json | valid | 403 resource-types-guest, 406 resource-types-format |
| GET | /api/v2/teas/ | application/json | valid | 200 resource-teas-Page, 200 resource-teas-Options, 200 resource-teas-Next, 200 resource-teas-Archived |
| GET | /api/v2/teas/ | application/problem+json | valid | 403 resource-teas-guest, 406 resource-teas-format, 400 resource-teas-invalid |
| GET | /api/v2/teas/{id}/ | application/json | valid | 200 resource-tea-Detail |
| GET | /api/v2/teas/{id}/ | application/problem+json | valid | 403 resource-tea-guest, 406 resource-tea-format, 404 resource-tea-missing |
| GET | /api/v2/trash/ | application/json | valid | 200 resource-trash-Page, 200 resource-trash-Replaced, 200 resource-trash-Retained |
| GET | /api/v2/trash/ | application/problem+json | valid | 403 resource-trash-guest, 406 resource-trash-format, 400 resource-trash-invalid |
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
| HEAD | /api/v2/public/tastings/{token}/ | application/json | protocol | 200 resource-public-head |
| HEAD | /api/v2/session/ | application/json | protocol | 200 resource-session-head |
| HEAD | /api/v2/tastings/ | application/json | protocol | 200 resource-timeline-head |
| HEAD | /api/v2/tastings/{id}/ | application/json | protocol | 200 resource-detail-head |
| HEAD | /api/v2/tastings/{id}/sharing/ | application/json | protocol | 200 resource-grant-head |
| HEAD | /api/v2/tastings/{id}/state/ | application/json | protocol | 200 resource-state-head |
| HEAD | /api/v2/tea-types/ | application/json | protocol | 200 resource-types-head |
| HEAD | /api/v2/teas/ | application/json | protocol | 200 resource-teas-head |
| HEAD | /api/v2/teas/{id}/ | application/json | protocol | 200 resource-tea-head |
| HEAD | /api/v2/trash/ | application/json | protocol | 200 resource-trash-head |
| HEAD | /api/v2/wheels/current/ | application/json | protocol | 200 headV2Current |
| HEAD | /api/v2/wheels/{id}/ | application/json | protocol | 200 headV2Pinned |
| HEAD | /api/v2/wheels/{id}/ | application/problem+json | protocol | 404 headV2Missing |
| OPTIONS | /api/v1/session/ | application/json | protocol | 200 sessionOptions |
| OPTIONS | /api/v1/tastings/{id}/ | application/json | protocol | 200 tastingOptions |
| OPTIONS | /api/v1/tastings/{id}/share/ | application/json | protocol | 200 grantOptions |
| OPTIONS | /api/v1/teas/{id}/ | application/json | protocol | 200 teaOptions |
| OPTIONS | /api/v2/public/tastings/{token}/ | application/json | protocol | 200 resource-public-methods |
| OPTIONS | /api/v2/session/ | application/json | protocol | 200 resource-session-methods |
| OPTIONS | /api/v2/tastings/ | application/json | protocol | 200 resource-timeline-methods |
| OPTIONS | /api/v2/tastings/{id}/ | application/json | protocol | 200 resource-detail-methods |
| OPTIONS | /api/v2/tastings/{id}/sharing/ | application/json | protocol | 200 resource-grant-methods |
| OPTIONS | /api/v2/tastings/{id}/state/ | application/json | protocol | 200 resource-state-methods |
| OPTIONS | /api/v2/tea-types/ | application/json | protocol | 200 resource-types-methods |
| OPTIONS | /api/v2/teas/ | application/json | protocol | 200 resource-teas-methods |
| OPTIONS | /api/v2/teas/{id}/ | application/json | protocol | 200 resource-tea-methods |
| OPTIONS | /api/v2/trash/ | application/json | protocol | 200 resource-trash-methods |
| OPTIONS | /api/v2/trash/purges/ | application/json | protocol | 200 resource-purge-methods |
| OPTIONS | /api/v2/wheels/current/ | application/json | protocol | 200 v2WheelOptions |
| PATCH | /api/v1/tastings/{id}/ | application/json | valid | 403 guestCorrect, 400 invalidCorrection, 200 correct, 404 hiddenCorrection |
| PATCH | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestConsent, 409 staleConsent, 428 unguardedConsent, 412 expiredConsent, 415 formConsent, 400 invalidConsent, 200 consent, 404 hiddenConsent |
| PATCH | /api/v1/teas/{id}/ | application/json | valid | 403 guestEditTea, 404 editMissingTea, 400 invalidEdit, 200 editTea, 200 archive, 200 archiveAgain, 200 ignoredEdit |
| PATCH | /api/v2/tastings/{id}/ | application/json | valid | 200 resource-correct-Corrected |
| PATCH | /api/v2/tastings/{id}/ | application/problem+json | valid | 403 resource-correct-guest, 406 resource-correct-format, 404 resource-correct-missing, 428 resource-correct-required, 412 resource-correct-stale, 415 resource-correct-form, 400 resource-correct-invalid, 412 resource-correct-earlier |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-change-Issued, 200 resource-change-Consent, 200 resource-change-Revoked |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/problem+json | valid | 403 resource-change-guest, 406 resource-change-format, 404 resource-change-missing, 428 resource-change-required, 412 resource-change-stale, 415 resource-change-form, 400 resource-change-invalid, 400 resource-change-legacy, 409 resource-change-conflict, 412 resource-change-earlier |
| PATCH | /api/v2/tastings/{id}/state/ | application/json | valid | 200 resource-move-Trashed, 200 resource-move-Repeat, 200 resource-move-Restored, 200 resource-move-Again |
| PATCH | /api/v2/tastings/{id}/state/ | application/problem+json | valid | 403 resource-move-guest, 406 resource-move-format, 404 resource-move-missing, 428 resource-move-required, 412 resource-move-stale, 415 resource-move-form, 400 resource-move-invalid, 412 resource-move-earlier |
| PATCH | /api/v2/teas/{id}/ | application/json | valid | 200 resource-edit-Updated, 200 resource-edit-Archive |
| PATCH | /api/v2/teas/{id}/ | application/problem+json | valid | 403 resource-edit-guest, 406 resource-edit-format, 404 resource-edit-missing, 428 resource-edit-required, 412 resource-edit-stale, 415 resource-edit-form, 400 resource-edit-invalid, 412 resource-edit-earlier |
| POST | /api/v1/logout/ | application/json | valid | 403 guestLogout |
| POST | /api/v1/logout/ | empty | empty | 204 logout |
| POST | /api/v1/tastings/ | application/json | valid | 403 guestSave, 415 formSave, 400 invalidSave, 201 save, 200 replay, 409 changedDraft, 200 purgedReplay, 409 purgedConflict, 201 inlineSave, 200 inlineReplay, 200 versionOneReplay |
| POST | /api/v1/tastings/{id}/restore/ | application/json | valid | 403 guestRestore, 404 hiddenRestore |
| POST | /api/v1/tastings/{id}/restore/ | empty | empty | 204 restore |
| POST | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestIssue, 200 issue, 409 staleIssue, 428 unguardedIssue, 412 expiredIssue, 400 invalidIssue, 200 repeatedIssue, 412 delayedIssue, 404 hiddenIssue |
| POST | /api/v1/tastings/{id}/trash/ | application/json | valid | 403 guestTrash, 404 hiddenTrash |
| POST | /api/v1/tastings/{id}/trash/ | empty | empty | 204 trash, 204 discard, 204 inlineTrash |
| POST | /api/v1/teas/ | application/json | valid | 403 guestCreateTea, 201 createTea, 400 invalidTea, 201 ignoredCreate |
| POST | /api/v1/trash/empty/ | application/json | valid | 403 guestPurge, 415 formPurge, 400 badConfirmation, 400 unpairedConfirmation, 409 staleConfirmation |
| POST | /api/v1/trash/empty/ | empty | empty | 204 purge, 204 inlinePurge |
| POST | /api/v2/tastings/ | application/json | valid | 200 versionTwoReplay, 200 versionTwoPurged, 201 resource-save-Created, 200 resource-save-Replay, 200 resource-save-Purged |
| POST | /api/v2/tastings/ | application/problem+json | valid | 403 resource-save-guest, 406 resource-save-format, 415 resource-save-form, 400 resource-save-invalid, 409 resource-save-conflict |
| POST | /api/v2/teas/ | application/json | valid | 201 resource-create-Created |
| POST | /api/v2/teas/ | application/problem+json | valid | 403 resource-create-guest, 406 resource-create-format, 415 resource-create-form, 400 resource-create-invalid |
| POST | /api/v2/trash/purges/ | application/problem+json | valid | 403 resource-purge-guest, 406 resource-purge-format, 415 resource-purge-form, 400 resource-purge-invalid, 409 resource-purge-conflict |
| POST | /api/v2/trash/purges/ | empty | empty | 204 resource-purge-Confirmed |
| PUT | /api/v1/teas/{id}/ | application/json | protocol | 405 unsupported |
| PUT | /api/v2/public/tastings/{token}/ | application/problem+json | protocol | 405 resource-public-unsupported |
| PUT | /api/v2/session/ | application/problem+json | protocol | 405 resource-session-unsupported |
| PUT | /api/v2/tastings/ | application/problem+json | protocol | 405 resource-timeline-unsupported |
| PUT | /api/v2/tastings/{id}/ | application/problem+json | protocol | 405 resource-detail-unsupported |
| PUT | /api/v2/tastings/{id}/sharing/ | application/problem+json | protocol | 405 resource-grant-unsupported |
| PUT | /api/v2/tastings/{id}/state/ | application/problem+json | protocol | 405 resource-state-unsupported |
| PUT | /api/v2/tea-types/ | application/problem+json | protocol | 405 resource-types-unsupported |
| PUT | /api/v2/teas/ | application/problem+json | protocol | 405 resource-teas-unsupported |
| PUT | /api/v2/teas/{id}/ | application/problem+json | protocol | 405 resource-tea-unsupported |
| PUT | /api/v2/trash/ | application/problem+json | protocol | 405 resource-trash-unsupported |
| PUT | /api/v2/trash/purges/ | application/problem+json | protocol | 405 resource-purge-unsupported |
| PUT | /api/v2/wheels/{id}/ | application/problem+json | protocol | 405 v2WheelMethod |

## Final checks

The checked resource candidate was b2fbdfa6e0002ce6510e94eae4704bf38549afb5.
The pending integration produced the same source and input digests and
identical outcomes. The integration checks repeated the full unit suite,
architecture, type check, API tests, strict live cases and OpenSpec validation.
The generated files came from spectacular validation and api:generate.
api:check against the development gateway and CI check the committed pair
without rewriting it. All 43 operations and 180 response keys, including
174 JSON validators, passed. All seven consumers use the same verified
contract. The case table records their evidence including HEAD, OPTIONS,
method refusal, empty operations and documented problems. There were 231
validated bodies, 56 protocol checks and nine empty responses.

Backend verification passed in both modes with 108 harness and 252 Django
tests, 181 historical probes and v2 discovery checks. The populated upgrade
and read-only recovery retained identity, generations, links and receipts.
A second client review led to regression tests for snapshotting pending
saves before session lookup, rejecting unknown timeline fields and checking
integer years before JSON encoding. Explicit null and omission remain valid.

Strict frontend verification included 297 unit tests, 295 Storybook cases,
19 reference boards, type checking, lint, formatting and the production
build. The architecture check passed with 68 non-blocking size advisories.
A separate running Storybook check covered Pages/History Library, Bin,
TeaList and TeaArchive, Pages/Live tasting Pending, Pages/Review Public and
Pages/Privacy NotesVisible in English, Ukrainian and Czech on desktop and
phone. All 42 checks passed including keyboard focus and dismissal.
The existing paper-fibre asset warning did not change rendering. All
103 browser journeys passed through the disposable gateway with a
synthetic admin and mock identity providers. The final client corrections
are confined to the additional v2 services. Browser selection stays on v1.
No assets, references or user-facing states changed.
