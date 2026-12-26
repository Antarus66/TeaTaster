# Implementation review

## Candidate

The first reproduction used the isolated Czech snapshot at 36be7de. A clean
e1c6671 lacked both history translations already in the generated pair.
The snapshot passed both verifier modes and 41 live cases including four
known conflict gaps. The concurrent Czech release b439aa8 superseded that
snapshot. Integration retained the release's catalog recovery fix and test.
Its 145 Django tests and 102 harness checks passed before the v1 fixes.

The application candidate is 19b4232. A second strict run on the pending
integration merge produced the same source and input digests. The evidence
below identifies the tested code before checking off tasks and syncing specs.

## Scenarios and owners

| Scenario | Evidence and result |
| --- | --- |
| Existing users and concurrent authentication | Accounts login signal, IdentityProvisioningTests and upgrade probe preserve the existing UUID and backfill three distinct accounts. |
| Session inspection | SessionContractTests and headGuest/headMember cover guest CSRF, read-only identity access and HEAD. |
| Provisioning invariant fails | unavailableSession and headUnavailable verify 503. The account hook clears an unverified owner while keeping guest retry and the draft. |
| Creation and replay | createTea and save check both Locations against actual response IDs. replay and purgedReplay carry no Location. |
| Previously inconsistent reads | The original readiness, session, pinned and current wheel HEADs returned 405. The HTTP comparison checks lengths, cookies and status against GET, including translated trees. |
| Mutation discovery | test_options_patch, grantOptions, teaOptions, tastingOptions and unsupported check Allow and media. Grant consent, submission and purge refuse form input. |
| Documented failures | The strict matrix below covers JSON errors with one matching validator invocation and independent status and body assertions. |
| Request and response fidelity | OpenAPI examples reject malformed trees, revision, errors and private fields. Compile controls reject omitted or non-boolean consent and each missing first-party proof. |
| An intentional correction | testing/backend/v1_contract.py checks reviewed headers, payloads, database, migrations, route names and a pinned field-level schema delta over the Czech extension. |
| New regression cases | Required IDs are additive. test_v1_delta_does_not_authorize_unrelated_changes rejects extra or missing routes, changed fields, dropped headers, status and weakened assertions. |
| Installed data and rollback | testing/backend/upgrade.py verifies original grants, cursor, identities, two trash versions, purge, durable receipt, permissions, and a denied write under read-only rollback. |
| An accepted gap becomes a documented failure | changedDraft and three stale grant operations each require a validated 409 detail and retain the original failure. |
| The source and generated outputs disagree | api:check compares both generated files. Pair publication, wrong-source and stale-input controls remain enabled in verification/openapi/tests. |
| Invalid batch | TrashContractTests and badConfirmation reject bad IDs before deleting anything. |
| Large confirmation | tests/history/privateLists.test.ts verifies 201 immutable pairs in batches of 100, 100 and 1. Private API tests verify owner and current-trash scope. |
| Interrupted purge | History tests stop on uncertainty, reload for a new confirmation and preserve the original snapshot. |
| Incomplete bin | The existing browser and history service cases reject incomplete traversal before emptying. |
| An entry is restored and trashed again | The old endpoint returned 204. staleConfirmation now returns 409 and retainedEntry verifies the identical page. Mixed-batch and injected rollback tests preserve both rows. |
| Missing evidence or account change | unpairedConfirmation and owner checks reject missing proof and stop subsequent writes. |
| An old issue arrives after withdrawal | SharingContractTests and delayedIssue reject the stale condition. Missing proof gives 428 even when private. |
| Current version and explicit consent | issue, repeatedIssue, consent and revoke check successive ETags. Public reads match the exact allowlist with and without notes. |
| Racing writes and invalid proofs | ContentionTests exercises both transaction orders. SharingContractTests checks tag lists, weak tags, wildcard, malformed and dual proof before parsing consent. |
| Denial precedence | Guest, CSRF, missing, foreign, trashed and revoked fixtures check scoped denial and no-store without logging grant material. |
| An acknowledgment was lost before purge | ReplayTests and inlineReplay now return the original 200 receipt. The previous behavior returned 201 and duplicated the inline tea. |
| Draft ID reuse | purgedConflict and changedDraft check 409. Save tests keep conflicting local work and scope replay to its owner. |
| Purge and retry overlap | test_retry_and_purge proves blocking in both orders, identical receipts and no duplicate resources. |
| An archive is retried | archiveAgain and ConcurrentTeaTests preserve the original timestamp. |
| Correction races archival | Collection row locking retains concurrent field edits and historical references. |
| Restore more than once | Collection tests retain year and references when reapplying a state. |

## Design review

1. Accounts owns successful login provisioning, collection owns archival, tastings owns retry evidence, trash owns transitions and sharing owns consent. Schema and transport describe those decisions.
2. Versioned behavior can extend the HTTP adapter without changing stored guest drafts or shared projections.
3. Current and legacy v1 callers use the same locked grant operations. A stale legacy revision returns 409. A failed strong comparison returns 412. Unguarded writes fail closed.
4. The purge interface exposes only the owner lock and receipt writer across the feature boundary. Public serializers omit owner, result, private wheel and unconsented note fields.
5. The transaction services take validated inputs or parsing callbacks. Domain checks and rollback run independently of request construction.
6. Reuse the canonical fingerprint, one grant revocation operation and generated validators. The independent verification fixtures intentionally repeat expectations.
7. A single owner lock serializes save and purge. Replays avoid new catalog reads. Row locks preserve archive state and grant identity. Retention for the account lifetime is required by pending work without expiry.

Shared HTTP owns per-call metadata and strong tag checks. Named service aliases
keep code readable and use the exact response type on the reader and promise.
A frozen list, explicit method and refresh after failure keep retries predictable.
History and sharing own their workflow decisions for cohesion. One observer per
request avoids coupling unrelated reads. No new type assertions, compiler
exceptions or visual variants were needed. Only the exact nullable Session.user
translation remains. Remove it when both generators accept explicit null while
rejecting missing or malformed members without translation.

## Verification

The service owners reproduced the nine failures before applying the fixes.
Both backend verifier modes passed on the reconciled service with 103 harness
tests, 165 Django tests, 13 migrations, 181 historical requests and 23 operations.
The original reference files and probe remain unchanged. The populated upgrade
and read-only rollback passed with four identities, two grants and one receipt.

Storybook development inspection exercised 72 English, Ukrainian and Czech
desktop and phone cases. These covered Pages/Privacy PrivateAndEmpty, Active,
NotesVisible and Retry, Pages/History Bin, Library, TeaList, TeaArchive,
TeaRestoreFailure and Guest, Pages/Live tasting Pending and Pages/Review Public.
Existing controls, recovery paths, focus and saved state remain covered by
browser journeys. No baselines changed. A repeated guest session retry caught
an overly broad owner reset. The corrected unit and browser tests cover both
a previously authenticated owner and a guest.

## Strict API evidence

- revision `19b4232fe1fc7abbd526768fb33fead4fc763c1e`
- source `29065060e5525164a25444d8784b8642c1be5914f9492413f9f4c16871005bf6`
- input `a55cfa8cd4bc600e7b2c507421a5d413078dfd1ca34b59cb8af28f8a48658f48`
- checkedAt `2026-12-26T22:58:11.254Z`

The real gateway exercised 130 cases. Only identity providers were simulated. Test values and private URLs are excluded.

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
| GET | /api/v1/wheels/{id}/ | application/json | valid | 200 pinned, 404 missingPinned |
| HEAD | /api/v1/public/tastings/{token}/ | application/json | protocol | 200 headPublic |
| HEAD | /api/v1/ready/ | application/json | protocol | 200 headReady, 503 headOutage |
| HEAD | /api/v1/session/ | application/json | protocol | 200 headGuest, 200 headMember, 503 headUnavailable |
| HEAD | /api/v1/tastings/{id}/share/ | application/json | protocol | 200 headGrant |
| HEAD | /api/v1/wheels/current/ | application/json | protocol | 200 headCurrent, 404 headMissingCurrent |
| HEAD | /api/v1/wheels/{id}/ | application/json | protocol | 200 headPinned, 404 headMissingPinned |
| OPTIONS | /api/v1/session/ | application/json | protocol | 200 sessionOptions |
| OPTIONS | /api/v1/tastings/{id}/ | application/json | protocol | 200 tastingOptions |
| OPTIONS | /api/v1/tastings/{id}/share/ | application/json | protocol | 200 grantOptions |
| OPTIONS | /api/v1/teas/{id}/ | application/json | protocol | 200 teaOptions |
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

## Combined result

The integrated candidate passed strict frontend verification with 231 unit
tests, 295 Storybook tests, 19 visual boards and the production build.
All 103 gateway journeys passed with mock providers and a disposable admin.
The required architecture checks passed. Advisory complexity and width
warnings remain, including generated validator functions. No reference images
or historical verification inputs were replaced. Both type generation and
freshness used the served development document. The strict live run covers
all seven consumers, 82 published response keys and all listed protocol
checks without skips or accepted gaps. The remaining nullable-account rule
is documented in frontend/verification/openapi/README.md. These checks cover
isolated builds. Production traffic, staging and physical devices were outside
this rehearsal.
