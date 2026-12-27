# Protected release A

The full history of `main` contains the protected release. To recover it,
use the exact commit in [Strict API evidence](#strict-api-evidence)
and follow the [recovery procedure](../recovery/RELEASE.md).
The release includes the two corrected API
versions, their generated declarations and validators, the development
and production-shaped gateway definitions, and the explicit v1 switch.
The default document selects v2. Recovery uses the same additive
migrations and the latest database. No older application can be used as
a writable rollback. See the [consumer inventory](inventory.md) for the full map.

On 27 December 2026 the Tea Taster release owner confirmed directly
that the app and v1 clients had never been distributed beyond local
development and there were no external consumers. The inventory and
rehearsal decision below applies only to this controlled environment.
There is no deployed client update interval or traffic window. No claim
of production inactivity, deployment authorization or staging approval
is made.

## Checks before removal

- Consumers include all 22 old product methods, the 20 v2 product methods, the internal probe and the separate documentation and browser routes. Two inventory tests compare against the original schema, strict cases, typed operations and validator table and reject incomplete and substituted mappings.
- The same-origin recovery stack preserved an editable draft and an exact pending draft on both reloads. A lost v2 creation and a lost v1 replay returned the same receipt. A changed owner could not write. An interrupted purge stopped before deletion. Restoring and deleting the same record again changed the occurrence version. Missing and stale confirmations failed with 400 and 409. A new review authorized the purge. The withdrawn URL stayed invalid. The original owner recovered the initial receipt after purge without a duplicate tea. A changed submission still failed and the independent draft saved once.
- Three recovery failure controls and eleven deployment unit tests passed. The aggregate reader rejects missing or unexpected coverage. Rehearsal traffic is synthetic and collected only in fixed categories at the client. No raw request content is retained by the reader.

## Strict API evidence

- revision `5bfebf322192629e5f1f7eea5fdb62735a4b1a11`
- source `ad0c12581f36cfe8cc55240954ed31062d9195d81bde38926cdf704b7f3122c1`
- input `e376acf6f5d804ee6efa3ccebd3829c6d515e9da02b798e1a48dbbb031aef025`
- checkedAt `2026-12-27T00:27:38.788Z`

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
| v2 | DELETE /api/v2/session/ | 204 | none | 10 |
| v2 | DELETE /api/v2/session/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/public/tastings/{token}/ | 200 | application/vnd.tea-taster+json | 15 |
| v2 | GET /api/v2/public/tastings/{token}/ | 404 | application/problem+json | 9 |
| v2 | GET /api/v2/session/ | interrupted | none | 2 |
| v2 | GET /api/v2/session/ | 200 | application/vnd.tea-taster+json | 282 |
| v2 | GET /api/v2/session/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/ | interrupted | none | 3 |
| v2 | GET /api/v2/tastings/ | 200 | application/vnd.tea-taster+json | 85 |
| v2 | GET /api/v2/tastings/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/{id}/ | 200 | application/vnd.tea-taster+json | 67 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | interrupted | none | 1 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | 200 | application/vnd.tea-taster+json | 8 |
| v2 | GET /api/v2/tea-types/ | interrupted | none | 7 |
| v2 | GET /api/v2/tea-types/ | 200 | application/vnd.tea-taster+json | 196 |
| v2 | GET /api/v2/tea-types/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/teas/ | interrupted | none | 6 |
| v2 | GET /api/v2/teas/ | 200 | application/vnd.tea-taster+json | 114 |
| v2 | GET /api/v2/teas/ | 429 | application/problem+json | 1 |
| v2 | GET /api/v2/trash/ | interrupted | none | 2 |
| v2 | GET /api/v2/trash/ | 200 | application/vnd.tea-taster+json | 16 |
| v2 | GET /api/v2/trash/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/wheels/current/ | interrupted | none | 10 |
| v2 | GET /api/v2/wheels/current/ | 200 | application/vnd.tea-taster+json | 196 |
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

## Readiness decision

All five gates passed for local development on 27 December 2026.

1. Consumers are mapped and the default v2 document uses the negotiated contract. The archived and original verification clients are isolated from real consumers.
2. All 103 journeys passed without skips or browser v1 product traffic. The same strict relocation build `Zx7elKKMNHdQegJPJ_qal` served both correction targets. The moved continuation worked. Missing controls and a malformed result failed as intended.
3. The owner's never-distributed confirmation applies. The separate disposable TLS rehearsal matched 25 responses in 17 fixed buckets, with 11 sample, 12 burst and two recovery observations. Private probes, staff access, production concealment, limits and recovery passed. Tests reject a missing interval or unrecognized key.
4. Both backend modes passed 262 Django and 108 harness cases. The populated upgrade and read-only rollback, session and owner checks, loss, consent and purge rehearsal passed.
5. The local recovery archive matched all 1,810 tracked files and all five local Compose image IDs. It includes the source, paired outputs, schema, migration inventory, sanitized strict API evidence, synthetic counts and the browser summary. Image tags alone are insufficient to establish identity. Recheck the protected revision and its own generated pair on rollback.

Proceed with candidate B locally. Keep A available as a unit. No real deployment is authorized.
