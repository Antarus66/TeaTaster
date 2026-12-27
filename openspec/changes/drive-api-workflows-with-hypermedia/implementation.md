# Hypermedia verification

The client can now use Richardson Level 3 controls on all 20 v2 product
operations. The ordinary representation and protected v1 browser are
still available in this candidate. Authentication still uses Django
sessions. Provider forms, admin, readiness and development documentation
are outside the product protocol. No change to a stored draft, public
bookmark, design token, reference image or database schema is required.

## Scenario review

| Scenario | Owner and evidence |
| --- | --- |
| Representations of one resource | Backend configuration and collection use separate strong tags for vendor and plain JSON. Real reads check Vary, data and HEAD. A write with the other representation's proof fails. |
| Discover an operation | Configuration composes links and actions from named routes. Schema examples check exact verbs, inputs, fixed values, CSRF, If-Match, target and row validators. See backend/PRIVATE_API.md. |
| A negotiated success is checked as a whole | The generator and verification/openapi/cases check the outer representation. The architecture fixtures reject an inner type or unrelated success, including through injected readers. A malformed receipt leaves local work pending. |
| Guest and authenticated entry | Account and shell discover configured providers and current and pinned wheels. The gateway checks guest absence of private actions, member transitions, session invalidation and bodyless logout. |
| Filter and revisit | History and collection retain server-provided continuations, ordering and query inputs. Cursor, bookmark and independent owner-denial cases protect the boundary. |
| Public bookmark | Sharing uses the isolated anonymous entry. Browser and real gateway tests exclude session discovery, notes without consent, extra wheel reads, reflected tokens and owner controls. |
| Active and archived teas | Tea collection checks editable archived tea, archive versus reactivate, page proof equality and prohibited new selections. Existing observations retain their labels. |
| Private, shared and trashed | Review, sharing and history exercise independent issue, consent, revocation, trash and restore. The prior public link stays unavailable after restoration. |
| Purge and stale actions | History sends confirmed ID and entry-version pairs in bounded batches. Interrupted enumeration cannot authorize deletion. Real requests check 412 and forbidden transitions. A new review is required after failure. |
| Invalid response | Shared HTTP rejects duplicate keys, missing or mismatched actions, cross-origin and wrong-operation targets before sending credentials. Optional relations cannot dispatch themselves. |
| Session changes or redirected writes | Navigation stores observed controls in memory. Focus refresh, queued actions, logout and delayed receipts are bound to an owner generation. Redirects fail closed. Dedicated tests cover changes while waiting. |
| Pending submission | Tasting retains the original pending body. Recovery deliberately lost a v2 creation and a v1 replay, changed accounts without writing and delivered the same receipt on explicit v2 retry. Real probes also cover replay after purge. |
| Control safety across validation modes | The action and dispatch checks run in strict, warning and off modes. Credential policy and target recognition are independent of schema settings. |
| Relocated target | The separate testing/relocation fixture registers a second compatible operation. One unchanged client follows the moved action and continuation. A missing action cannot cause fallback and a malformed success must fail. Production contains only the original target. |

## Backend review

1. Feature views own decisions about offered operations. Sharing tests exercise enable and consent as independent decisions.
2. Request negotiation and variation live at the v2 boundary. Dual-representation, unsupported Accept, conditional GET and HEAD cases check that policy.
3. The projection preserves ordinary data, errors, empty results and side effects. The cross-media saves and protected update probes check equivalence and variant isolation.
4. Public reads have a terminal shape. The independent public projection tests deny private keys and actions even with a session cookie.
5. The adapters compose links after application services return. The transaction, stale-write and authorization checks still call real services without trusting the controls.
6. Row proofs and detail proofs share target-specific tag calculation. Collection and trash compare both values. Page links use the same continuations as the HTTP Link header.
7. Projecting already loaded data avoids extra item lookups. The bounded query tests check this design. The alternate route exists only in an isolated test URL configuration and a disposable build.

## Frontend review

The shared HTTP owner is responsible for media dispatch, duplicate key
detection, credential safety and session epochs. Only validation/dispatch.ts
reads the private table. Each consuming feature owns its exact generated
success alias, typed inputs and explicit service promise. Conversion follows
validation. Commands that return no data use void. Unknown failures are
narrowed. No feature hands a validator to a view.

- Readability comes from named relations and one operation per request.
- Predictability comes from explicit status, variant and observed subject checks. Errors cannot trigger an alternate route or a second write.
- Cohesion comes from grouping transitions with each owning feature. The shell integrates discovery and does not own feature policy.
- Coupling is limited to the vocabulary and registered operations. Moving a route outside the registered contract requires a new schema and browser build.

The seven-file rule and dependency checks apply to production modules.
Generated validators remain machine-owned. The reversible v1 selection
and ordinary verification adapters remain for the retirement decision.
The existing nullable session compatibility rule ends when upstream schema
generation describes the guest correctly. The real browser routes and
existing History, Live tasting, Review and Privacy components are reused.
## Strict API evidence

- revision `24a7553c0d8670af3db8afd9135220a5b9f703b5`
- source `3786e583eb9a136648b45d344565f3c403da9c1918ca31f655c183a4386c6ebe`
- input `e376acf6f5d804ee6efa3ccebd3829c6d515e9da02b798e1a48dbbb031aef025`
- checkedAt `2026-12-27T00:19:25.851Z`

The real gateway exercised 339 cases. Only identity providers were simulated. Test values and private URLs are excluded.

| Method | Template | Media | Check | Status and independent case |
| --- | --- | --- | --- | --- |
| DELETE | /api/v1/tastings/{id}/share/ | application/json | valid | 403 guestRevoke, 409 staleRevoke, 428 unguardedRevoke, 412 expiredRevoke, 400 invalidRevoke, 200 revoke, 404 hiddenRevoke |
| DELETE | /api/v2/session/ | application/problem+json | valid | 403 resource-leave-guest, 406 resource-leave-format, 400 resource-leave-invalid, 403 resource-leave-csrf, 403 vendor-csrf |
| DELETE | /api/v2/session/ | empty | empty | 204 resource-leave-Logout, 204 vendor-logout |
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
| GET | /api/v2/public/tastings/{token}/ | application/problem+json | valid | 406 resource-public-format, 404 resource-public-missing, 404 resource-public-revoked, 404 vendor-unavailable |
| GET | /api/v2/public/tastings/{token}/ | application/vnd.tea-taster+json | valid | 200 vendor-public, 200 vendor-visible, 200 vendor-signed |
| GET | /api/v2/session/ | application/json | valid | 200 resource-session-Guest, 200 resource-session-Member, 200 resource-session-AfterDenial, 200 resource-session-Reconnect |
| GET | /api/v2/session/ | application/problem+json | valid | 406 resource-session-format, 503 resource-session-unavailable |
| GET | /api/v2/session/ | application/vnd.tea-taster+json | valid | 200 vendor-discovery, 200 vendor-guest, 200 vendor-reconnect |
| GET | /api/v2/tastings/ | application/json | valid | 200 resource-timeline-Timeline |
| GET | /api/v2/tastings/ | application/problem+json | valid | 403 resource-timeline-guest, 406 resource-timeline-format, 400 resource-timeline-invalid |
| GET | /api/v2/tastings/ | application/vnd.tea-taster+json | valid | 200 vendor-timeline |
| GET | /api/v2/tastings/{id}/ | application/json | valid | 200 resource-detail-Review |
| GET | /api/v2/tastings/{id}/ | application/problem+json | valid | 403 resource-detail-guest, 406 resource-detail-format, 404 resource-detail-missing |
| GET | /api/v2/tastings/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-detail |
| GET | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-grant-Private, 200 resource-grant-Disabled |
| GET | /api/v2/tastings/{id}/sharing/ | application/problem+json | valid | 403 resource-grant-guest, 406 resource-grant-format, 404 resource-grant-missing |
| GET | /api/v2/tastings/{id}/sharing/ | application/vnd.tea-taster+json | valid | 200 vendor-grant |
| GET | /api/v2/tastings/{id}/state/ | application/json | valid | 200 resource-state-Active |
| GET | /api/v2/tastings/{id}/state/ | application/problem+json | valid | 403 resource-state-guest, 406 resource-state-format, 404 resource-state-missing |
| GET | /api/v2/tastings/{id}/state/ | application/vnd.tea-taster+json | valid | 200 vendor-active |
| GET | /api/v2/tea-types/ | application/json | valid | 200 resource-types-Types |
| GET | /api/v2/tea-types/ | application/problem+json | valid | 403 resource-types-guest, 406 resource-types-format |
| GET | /api/v2/tea-types/ | application/vnd.tea-taster+json | valid | 200 vendor-types |
| GET | /api/v2/teas/ | application/json | valid | 200 resource-teas-Page, 200 resource-teas-Options, 200 resource-teas-Next, 200 resource-teas-Archived |
| GET | /api/v2/teas/ | application/problem+json | valid | 403 resource-teas-guest, 406 resource-teas-format, 400 resource-teas-invalid |
| GET | /api/v2/teas/ | application/vnd.tea-taster+json | valid | 200 vendor-first, 200 vendor-next |
| GET | /api/v2/teas/{id}/ | application/json | valid | 200 resource-tea-Detail, 200 plainTea |
| GET | /api/v2/teas/{id}/ | application/problem+json | valid | 403 resource-tea-guest, 406 resource-tea-format, 404 resource-tea-missing |
| GET | /api/v2/teas/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-tea |
| GET | /api/v2/trash/ | application/json | valid | 200 resource-trash-Page, 200 resource-trash-Replaced, 200 resource-trash-Retained |
| GET | /api/v2/trash/ | application/problem+json | valid | 403 resource-trash-guest, 406 resource-trash-format, 400 resource-trash-invalid |
| GET | /api/v2/trash/ | application/vnd.tea-taster+json | valid | 200 vendor-bin, 200 vendor-replaced, 200 vendor-emptyBin |
| GET | /api/v2/wheels/current/ | application/json | valid | 200 v2Current, 200 v2CurrentTasting |
| GET | /api/v2/wheels/current/ | application/problem+json | valid | 406 v2CurrentFormat, 404 v2MissingCurrent |
| GET | /api/v2/wheels/current/ | application/vnd.tea-taster+json | valid | 200 vendor-wheel |
| GET | /api/v2/wheels/{id}/ | application/json | valid | 200 v2Pinned, 200 v2Historic |
| GET | /api/v2/wheels/{id}/ | application/problem+json | valid | 406 v2PinnedFormat, 404 v2MissingPinned |
| GET | /api/v2/wheels/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-pinned |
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
| HEAD | /api/v2/teas/{id}/ | application/vnd.tea-taster+json | protocol | 200 vendorTeaHead |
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
| PATCH | /api/v2/tastings/{id}/ | application/problem+json | valid | 403 resource-correct-guest, 406 resource-correct-format, 404 resource-correct-missing, 428 resource-correct-required, 412 resource-correct-stale, 415 resource-correct-form, 400 resource-correct-invalid, 412 resource-correct-earlier, 412 vendor-stale |
| PATCH | /api/v2/tastings/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-correct |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-change-Issued, 200 resource-change-Consent, 200 resource-change-Revoked |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/problem+json | valid | 403 resource-change-guest, 406 resource-change-format, 404 resource-change-missing, 428 resource-change-required, 412 resource-change-stale, 415 resource-change-form, 400 resource-change-invalid, 400 resource-change-legacy, 409 resource-change-conflict, 412 resource-change-earlier |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/vnd.tea-taster+json | valid | 200 vendor-issue, 200 vendor-consent, 200 vendor-revoke |
| PATCH | /api/v2/tastings/{id}/state/ | application/json | valid | 200 resource-move-Trashed, 200 resource-move-Repeat, 200 resource-move-Restored, 200 resource-move-Again |
| PATCH | /api/v2/tastings/{id}/state/ | application/problem+json | valid | 403 resource-move-guest, 406 resource-move-format, 404 resource-move-missing, 428 resource-move-required, 412 resource-move-stale, 415 resource-move-form, 400 resource-move-invalid, 412 resource-move-earlier |
| PATCH | /api/v2/tastings/{id}/state/ | application/vnd.tea-taster+json | valid | 200 vendor-move, 200 vendor-restore, 200 vendor-moveAgain |
| PATCH | /api/v2/teas/{id}/ | application/json | valid | 200 resource-edit-Updated, 200 resource-edit-Archive |
| PATCH | /api/v2/teas/{id}/ | application/problem+json | valid | 403 resource-edit-guest, 406 resource-edit-format, 404 resource-edit-missing, 428 resource-edit-required, 412 resource-edit-stale, 415 resource-edit-form, 400 resource-edit-invalid, 412 resource-edit-earlier, 412 vendor-wrongVariant, 412 plainWrongVariant |
| PATCH | /api/v2/teas/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-archive, 200 vendor-restoreTea |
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
| POST | /api/v2/tastings/ | application/problem+json | valid | 403 resource-save-guest, 406 resource-save-format, 415 resource-save-form, 400 resource-save-invalid, 409 resource-save-conflict, 409 vendor-conflict |
| POST | /api/v2/tastings/ | application/vnd.tea-taster+json | valid | 201 vendor-save, 200 vendor-replay, 200 vendor-purged |
| POST | /api/v2/teas/ | application/json | valid | 201 resource-create-Created |
| POST | /api/v2/teas/ | application/problem+json | valid | 403 resource-create-guest, 406 resource-create-format, 415 resource-create-form, 400 resource-create-invalid |
| POST | /api/v2/teas/ | application/vnd.tea-taster+json | valid | 201 vendor-create |
| POST | /api/v2/trash/purges/ | application/problem+json | valid | 403 resource-purge-guest, 406 resource-purge-format, 415 resource-purge-form, 400 resource-purge-invalid, 409 resource-purge-conflict, 409 vendor-stalePurge |
| POST | /api/v2/trash/purges/ | empty | empty | 204 resource-purge-Confirmed, 204 vendor-purge |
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

## Browser evidence

These counts include interrupted and deliberately failed requests. The browser test listener observes page traffic, including test doubles. Setup requests are separate. The strict gateway evidence above uses real service responses.

| Mode | Template | Status | Media | Count |
| --- | --- | --- | --- | --- |
| v1 | DELETE /api/v1/tastings/{id}/share/ | 200 | application/json | 1 |
| v1 | GET /api/v1/public/tastings/{token}/ | 200 | application/json | 15 |
| v1 | GET /api/v1/public/tastings/{token}/ | 404 | application/json | 9 |
| v1 | GET /api/v1/session/ | interrupted | none | 4 |
| v1 | GET /api/v1/session/ | 200 | application/json | 280 |
| v1 | GET /api/v1/session/ | 503 | application/json | 1 |
| v1 | GET /api/v1/tastings/ | interrupted | none | 4 |
| v1 | GET /api/v1/tastings/ | 200 | application/json | 84 |
| v1 | GET /api/v1/tastings/ | 403 | application/json | 1 |
| v1 | GET /api/v1/tastings/{id}/ | 200 | application/json | 50 |
| v1 | GET /api/v1/tastings/{id}/share/ | interrupted | none | 2 |
| v1 | GET /api/v1/tastings/{id}/share/ | 200 | application/json | 15 |
| v1 | GET /api/v1/tea-types/ | interrupted | none | 9 |
| v1 | GET /api/v1/tea-types/ | 200 | application/json | 192 |
| v1 | GET /api/v1/tea-types/ | 403 | application/json | 1 |
| v1 | GET /api/v1/teas/ | interrupted | none | 5 |
| v1 | GET /api/v1/teas/ | 200 | application/json | 113 |
| v1 | GET /api/v1/teas/ | 429 | application/json | 1 |
| v1 | GET /api/v1/trash/ | interrupted | none | 2 |
| v1 | GET /api/v1/trash/ | 200 | application/json | 16 |
| v1 | GET /api/v1/trash/ | 503 | application/json | 1 |
| v1 | GET /api/v1/wheels/current/ | interrupted | none | 8 |
| v1 | GET /api/v1/wheels/current/ | 200 | application/json | 202 |
| v1 | GET /api/v1/wheels/{id}/ | interrupted | none | 1 |
| v1 | GET /api/v1/wheels/{id}/ | 200 | application/json | 1 |
| v1 | PATCH /api/v1/tastings/{id}/ | 200 | application/json | 3 |
| v1 | PATCH /api/v1/tastings/{id}/share/ | 200 | application/json | 2 |
| v1 | PATCH /api/v1/teas/{id}/ | interrupted | none | 2 |
| v1 | PATCH /api/v1/teas/{id}/ | 200 | application/json | 4 |
| v1 | POST /api/v1/logout/ | 204 | none | 10 |
| v1 | POST /api/v1/logout/ | 503 | application/json | 1 |
| v1 | POST /api/v1/tastings/ | interrupted | none | 5 |
| v1 | POST /api/v1/tastings/ | 200 | application/json | 2 |
| v1 | POST /api/v1/tastings/ | 201 | application/json | 4 |
| v1 | POST /api/v1/tastings/ | 400 | application/json | 4 |
| v1 | POST /api/v1/tastings/ | 409 | application/json | 1 |
| v1 | POST /api/v1/tastings/{id}/restore/ | 204 | none | 2 |
| v1 | POST /api/v1/tastings/{id}/share/ | 200 | application/json | 8 |
| v1 | POST /api/v1/tastings/{id}/trash/ | 204 | none | 4 |
| v1 | POST /api/v1/teas/ | 201 | application/json | 1 |
| v1 | POST /api/v1/trash/empty/ | interrupted | none | 1 |
| v1 | POST /api/v1/trash/empty/ | 204 | none | 4 |
| v2 | DELETE /api/v2/session/ | 204 | none | 10 |
| v2 | DELETE /api/v2/session/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/public/tastings/{token}/ | 200 | application/vnd.tea-taster+json | 15 |
| v2 | GET /api/v2/public/tastings/{token}/ | 404 | application/problem+json | 9 |
| v2 | GET /api/v2/session/ | interrupted | none | 5 |
| v2 | GET /api/v2/session/ | 200 | application/vnd.tea-taster+json | 279 |
| v2 | GET /api/v2/session/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/ | interrupted | none | 4 |
| v2 | GET /api/v2/tastings/ | 200 | application/vnd.tea-taster+json | 84 |
| v2 | GET /api/v2/tastings/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/{id}/ | 200 | application/vnd.tea-taster+json | 67 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | interrupted | none | 1 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | 200 | application/vnd.tea-taster+json | 8 |
| v2 | GET /api/v2/tea-types/ | interrupted | none | 13 |
| v2 | GET /api/v2/tea-types/ | 200 | application/vnd.tea-taster+json | 190 |
| v2 | GET /api/v2/tea-types/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/teas/ | interrupted | none | 6 |
| v2 | GET /api/v2/teas/ | 200 | application/vnd.tea-taster+json | 114 |
| v2 | GET /api/v2/teas/ | 429 | application/problem+json | 1 |
| v2 | GET /api/v2/trash/ | interrupted | none | 2 |
| v2 | GET /api/v2/trash/ | 200 | application/vnd.tea-taster+json | 16 |
| v2 | GET /api/v2/trash/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/wheels/current/ | interrupted | none | 9 |
| v2 | GET /api/v2/wheels/current/ | 200 | application/vnd.tea-taster+json | 198 |
| v2 | GET /api/v2/wheels/{id}/ | interrupted | none | 1 |
| v2 | GET /api/v2/wheels/{id}/ | 200 | application/vnd.tea-taster+json | 1 |
| v2 | PATCH /api/v2/tastings/{id}/ | 200 | application/vnd.tea-taster+json | 3 |
| v2 | PATCH /api/v2/tastings/{id}/sharing/ | 200 | application/vnd.tea-taster+json | 11 |
| v2 | PATCH /api/v2/tastings/{id}/state/ | 200 | application/vnd.tea-taster+json | 6 |
| v2 | PATCH /api/v2/teas/{id}/ | interrupted | none | 2 |
| v2 | PATCH /api/v2/teas/{id}/ | 200 | application/vnd.tea-taster+json | 4 |
| v2 | POST /api/v2/tastings/ | interrupted | none | 5 |
| v2 | POST /api/v2/tastings/ | 200 | application/vnd.tea-taster+json | 2 |
| v2 | POST /api/v2/tastings/ | 201 | application/vnd.tea-taster+json | 4 |
| v2 | POST /api/v2/tastings/ | 400 | application/problem+json | 4 |
| v2 | POST /api/v2/tastings/ | 409 | application/problem+json | 1 |
| v2 | POST /api/v2/teas/ | 201 | application/vnd.tea-taster+json | 1 |
| v2 | POST /api/v2/trash/purges/ | interrupted | none | 1 |
| v2 | POST /api/v2/trash/purges/ | 204 | none | 4 |

## Final checks

The reviewed source is `24a7553c0d8670af3db8afd9135220a5b9f703b5`. The two isolated
browser trees and the relocation checkout used c68c147 with identical
application and browser code. The only later edits were two assertions
in the independent guest fixture test and a shorter Python docstring.
The final strict API evidence was repeated in the pending merge. Every
case, source and generated input fingerprint matched, apart from the
expected change to the revision field and check time.

- Strict and normal backend checks passed with 108 harness and 262 Django tests, 181 preserved comparisons and 43 operations. The populated upgrade and read-only rollback retained identity, entry versions and purged receipts.
- The development schema passed validation with warnings fatal. Both generated files passed the freshness check. Independent tests covered 199 keys with 193 JSON validators. The strict live checks included 271 valid bodies, 11 empty responses and 57 protocol cases. CI uses api:verify without regeneration.
- The frontend checks passed with 349 units, 295 Storybook runs, 19 boards, TypeScript, lint, formatting, architecture and production build. Architecture size advisories were reviewed. The longer session, history, sharing and tea hooks manage one lifecycle each. The shared HTTP request function owns transport order. Machine-generated validators remain together. No validation warning substitutes for a passing strict check.
- Storybook inspection covered History Guest, Library, Bin, TeaList, TeaArchive and TeaRestoreFailure, Live tasting Pending, Review Public, Privacy Active, PrivateAndEmpty, NotesVisible and Retry at 1440 and 390 pixels in English, Ukrainian and Czech. All 72 visits passed. Keyboard focus, error recovery, locale changes, offline work and deep links were exercised through the existing stories and browser journeys.
- Each version completed all 103 journeys without skips using mock providers, an isolated admin and its own database. The traces show only the selected product version. The relocation runner used one strict build `58QPw5alqFXBFYpD1Hiaq`, web image `ed1bb2b2b5b38af1fdc7c4c0f2d789b07d5df3ad473b5e802c54d7411832c604`. Requests across original, moved, missing and malformed phases numbered 9, 9, 8 and 9 with 1, 1, 0 and 1 correction writes. No v1 product request occurred. The missing action failed before dispatch and the malformed response after commit failed validation.
- Initial runs exposed keyboard shortcuts arriving before hydration and missing historical wheel fixtures. An overlapping admin setup invalidated one disposable login. Fresh projects and explicit guest readiness resolved these tests. Independent review reproduced a false 412 for a padded state ID and strict rejection of a new optional link. Canonical proof binding and scoped link validation now cover both. Unknown optional links cannot be dispatched. The public envelope and action maps remain closed.
- The same-origin rollback script passed with a lost 201, a lost 200 and a final 200. This is local evidence only. No live credentials, staging or deployment were used.
