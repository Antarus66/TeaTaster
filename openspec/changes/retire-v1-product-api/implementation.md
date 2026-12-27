# Retiring the v1 product API

The release owner confirmed on 27 December 2026 that Tea Taster and
v1 clients had never been distributed beyond local development and had
no external consumers. The local gate passed at `9d05858`, before
production route removal. The [consumer inventory](../../../../testing/transition/inventory.md)
maps 22 former methods to 20 replacements. The [protected release record](../../../../testing/transition/protected-release.md)
identifies candidate A, its 339 strict cases, browser traffic, synthetic
observation, recovery proof and decision. Reopen this decision if a
distribution or unaccounted consumer is discovered.

Candidate B exposes v2 for all product work. The browser uses Richardson
Level 3 links and actions. Ordinary JSON remains available for typed
resource clients. The internal readiness probe and DEBUG schema readers
keep their existing locations. Provider forms, callbacks, admin, session
cookies, owner checks, origin and CSRF protections remain in place.
Django sessions retain server state. No stateless authentication change,
deployment, provider approval or staging sign-off is part of this decision.

## Scenario review

Each row names a delta scenario. The case inventory below and the checks
in the named source directories provide the corresponding evidence.

| Scenario | Owner and observed behavior |
| --- | --- |
| Known or unidentified active clients | The release owner used the never-distributed gate. The two transition inventory controls reject missing or substituted mappings. Deployment controls reject missing intervals and unknown buckets. Retain the protected version if the evidence changes. |
| Owner reloads during a transition | Tasting and account recovery keep the complete local revision, owner and pending bytes across both releases. A lost 201, a lost 200 retry and a delivered 200 after deletion identify one receipt. A different owner cannot submit or erase the original work. |
| Revert during the transition | The release harness restored A's API and browser and reloaded its gateway configuration on the populated B database. A recognized the receipt, preserved withdrawal and denied missing and stale purge proof. It assigned a new version on re-entry. No database restoration was used. |
| Old tab | Two real A documents stayed open through cutover. One session GET and one already authorized POST were each denied locally with JSON 404. Neither tab retried against v2. Reloading produced only v2 reads and retained identical pending bytes. |
| Preserved operational and browser entry points | Account, shell, sharing and review check provider forms, redirects, callback and admin boundaries, old bookmarks, public isolation, current and pinned wheels, readiness and development readers. See browser evidence and the TLS and backend matrices. |
| Removed compatibility header | Sharing checks both legacy-only and legacy-plus-current proof. Both yield 400 with unchanged grant. The direct application suite includes test_legacy_proof_alone_or_with_current_etag_cannot_issue. |
| Contract coverage after removal | Generation, compiled examples, architecture controls and exact dispatch retain 20 v2 operations and one readiness operation. There are 119 response keys, 117 with JSON validators. The 210 denied requests have their own results and cannot satisfy supported coverage. |
| Traversal | Collection and history retain 100-row pages, scoped ordering and filters. The server and client compare the cursor with the next control and Link header. See vendor-first, vendor-next, vendor-bin and vendor-emptyBin. |
| Invalid continuation | The v2 pagination suite and live resource probes reject malformed, foreign, wrong-route and wrong-filter cursors. The upgrade also rejected the old signed cursor and checked the equivalent v2 page. |
| Invalid batch | The trash serializer rejects empty, over-limit and invalid IDs before deletion. The history model validates the full list and all occurrence proofs before the first batch. |
| Large confirmation | History service and private list tests exercise 201 frozen ID and UUID pairs in order, 100 then 100 then 1. Server scope tests preserve active, absent, later and foreign items. |
| Interrupted purge | A real browser cancelled the first confirmed purge, displayed the error and reloaded without repeating deletion. A separate lost second batch stopped the third. |
| Incomplete bin | History controls and gateway journeys reject failed later pages, duplicate rows, missing proofs, inconsistent targets and incomplete continuations before confirmation. |
| An entry is restored and trashed again | vendor-restore, vendor-moveAgain, vendor-replaced and vendor-stalePurge demonstrate a replaced version and an atomic 409. A new review authorized vendor-purge. The old public link stayed unavailable. |
| Missing evidence or account change | Missing or mismatched entry proofs fail with 400. Owner changes discard observed controls during traversal and stop later batches. |
| An old issue arrives after withdrawal | Sharing reads the locked target before any change. An absent validator yields 428 and stale issue attempts yield 412. A revoked URL stays inaccessible even after restore. |
| Current version and explicit consent | vendor-issue starts private notes, vendor-consent updates their visibility and vendor-revoke withdraws access. Current grant replay preserves its URL and consent. The drawer requires a new decision on refresh. |
| Racing writes and invalid proofs | Transaction tests serialize grant writers on the active tasting. Repeated withdrawal stays private. Wildcard, malformed and legacy proof cannot authorize a change. |
| Denial precedence | Authentication, CSRF and owner scope run before version disclosure. Sharing compares the current validator before parsing changed consent. Denied requests do not rotate a grant. |
| Different collection shapes | Tasting and history use an array for kinds, bounded cursor pages for teas and trash and a numbered timeline with choices and totals. Late pages and duplicate or obsolete results cannot replace current work. |
| Receipt and retry | Tasting tests protect the owner and pending body through 201, 200 and 409. Whitespace-only tea names and oversized notes fail before locking. A discovery 400 or ambiguous write error cannot release pending work. A recognized invalid-input response to the actual submission releases only the matching revision. |
| Empty success and discarded data | Review and history require a state and strong ETag on 200 moves. Tea writes still check JSON. Only logout and confirmed purge use empty 204. |
| Grant mutation | The sharing caller sends the observed If-Match, accepts boolean consent and checks the returned state even after withdrawal. Stale 412 responses trigger no write. |
| An intentional correction | The immutable original and protected A reproduce 181 requests. Active B compares the route inventory and schema against A with precisely the 15 retired paths, 22 methods and nine unused components removed. |
| New regression cases | Required backend test IDs and the frontend continuity inventory enforce existing cases. The new retirement suite runs with the production configuration both inside and outside historical verification. |
| Installed data and rollback | Populated upgrade preserves identities, labels, archived records, views and protected receipts. The original source only reads the upgraded copy. The separate A rehearsal tests real writes on B data. |
| An accepted gap becomes a documented failure | Real changed submissions and stale edits exercise 409 and 412 problem responses. Negative controls reject malformed detail and missing dispatch. Current errors keep their status. Legacy grant 409 belongs exclusively to the protected fixture. |
| The source and generated outputs disagree | Paired input digests, the served schema check and both strict runs agree. Generation failure, one-sided output, changed revision or source during the run, missing coverage and validator substitution block acceptance. |

## Backend design review

The API owner removed the legacy feature URL patterns, serializers and
adapters. The development and production gateways deny product v1 before
forwarding. `backend/config/private_cache.py` also normalizes the retired
Django 404 so a DEBUG page cannot disclose a bearer URL. The operational
exceptions and surviving versioned views are documented in the
[private API guide](../../../../backend/PRIVATE_API.md).

1. **Responsibility.** Gateway routing, access checks, service transitions, serialization and historical reproduction have separate owners. The shared v2 boundary still handles negotiation and errors.
2. **Extension.** The active route inventory, schema and method controls admit only registered operations. Test-only aliases and relocation are isolated from the application URL configuration.
3. **Substitution.** Both current representations preserve data, statuses and side effects. Variant-specific proof cannot substitute for another representation. A can safely retry B saves. The original revision is suitable only for read-only comparison.
4. **Consumer scope.** The public projection omits user identity, private fields, controls and notes without consent. Owner calls require current access and precise proof. The internal probe and readers do not expose product aliases.
5. **Dependency direction.** HTTP views perform access checks and invoke application services. The sharing view locks the active tasting before comparing proof and parsing consent. Trash locks the owner and eligible rows before writing receipts and deleting. Transaction, rollback and contention checks exercise those boundaries.
6. **Single source of decisions.** The active handlers reuse the existing state, proof, confirmation and replay services. The archived compatibility adapters are extracted only by the verifier. Their maps and test inventories deliberately remain independent of generated output.
7. **Simplicity.** The browser has one discovery path. Retired state wrappers and the version selector were removed. The bounded query and detail-read tests preserve the reviewed budgets. Active grant and state mutations use the observed row or resource proof.

## Frontend review

The shared HTTP owner controls credentials, origin, observed targets and
validator dispatch. Feature owners accept the resource-specific generated
aliases. The method table below covers account session and sign-out, shell
discovery and wheel reads, tea collection and conditional edits, tasting
selection and receipts, history traversal and purge, review corrections
and state, and sharing consent and public disclosure. Service checks include
plain JSON readers, negotiated envelopes, injected readers, ignored
success bodies, proof types, exact unions and invalid alias controls.

- **Readability.** Removed selector checks from application services and removed the fixed page-size inference. Named actions distinguish a confirmed rejection from an unknown outcome.
- **Predictability.** Only a valid new body can become pending. Session failure cannot authorize a write or clear an earlier receipt. Local validation, cancellation, stale controls, owner changes, missing actions and malformed results each have explicit failure coverage.
- **Cohesion.** Each feature owns its aliases, domain normalization and tests. The history feature owns the reviewed batch snapshot. Save recovery reuses the existing localized alert, form and button states.
- **Coupling.** Only shared dispatch imports the private generated table in production. Storage remains independent of navigation and validators. Preview fixtures remain injectable. The browser traffic listener accepts only the supported method and path inventory.
- **TypeScript.** Node 24 typecheck and strict client checks cover all seven owners. The paired generator retains its nullable guest compatibility rule. Keep the owner-reviewed rule until the schema directly represents the missing guest alternative. Keep the historical fixture while original comparison and mixed-writer coverage are required.

The initial integrated run caught seven review tests still mocking the old
transport. They now assert the public operation and token, public-only
fields and current navigation actions. Independent review also found the
two draft failure paths above. Three new unit cases reproduced the failures
before the fix. Gateway tests then exercised editing after a local rejection
and retry after a failed session refresh. No visual baselines, storage
formats or localization strings changed.
## Strict API evidence

- revision `4595cac8d203147d4b2f64b50783cbe31469adb9`
- source `ba8da21e31f291a10d143ad2f656bb748d5d2b6e1dfc8d062ac03a5091daf0c2`
- input `a7f6b3f1c317d505be581727daefa678f40f251558a9ae8f54d74ca577bfb8a5`
- checkedAt `2026-12-27T00:52:40.147Z`

The real gateway exercised 215 cases. Only identity providers were simulated. Test values and private URLs are excluded.

| Method | Template | Media | Check | Status and independent case |
| --- | --- | --- | --- | --- |
| DELETE | /api/v2/session/ | application/problem+json | valid | 403 resource-leave-guest, 406 resource-leave-format, 400 resource-leave-invalid, 403 resource-leave-csrf, 403 vendor-csrf |
| DELETE | /api/v2/session/ | empty | empty | 204 resource-leave-Logout, 204 vendor-logout |
| GET | /api/v1/ready/ | application/json | valid | 200 ready, 503 outage |
| GET | /api/v1/redoc/ | text/html | protocol | 200 redoc |
| GET | /api/v1/swagger/ | text/html | protocol | 200 swagger |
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
| GET | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-grant-Private, 200 resource-grant-AfterDenial, 200 resource-grant-Disabled |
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
| HEAD | /api/v1/ready/ | application/json | protocol | 200 headReady, 503 headOutage |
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
| PATCH | /api/v2/tastings/{id}/ | application/json | valid | 200 resource-correct-Corrected |
| PATCH | /api/v2/tastings/{id}/ | application/problem+json | valid | 403 resource-correct-guest, 406 resource-correct-format, 404 resource-correct-missing, 428 resource-correct-required, 412 resource-correct-stale, 415 resource-correct-form, 400 resource-correct-invalid, 412 resource-correct-earlier, 412 vendor-stale |
| PATCH | /api/v2/tastings/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-correct |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/json | valid | 200 resource-change-Issued, 200 resource-change-Consent, 200 resource-change-Revoked |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/problem+json | valid | 403 resource-change-guest, 406 resource-change-format, 404 resource-change-missing, 428 resource-change-required, 412 resource-change-stale, 415 resource-change-form, 400 resource-change-invalid, 400 resource-change-legacyOnly, 400 resource-change-legacy, 409 resource-change-conflict, 412 resource-change-earlier |
| PATCH | /api/v2/tastings/{id}/sharing/ | application/vnd.tea-taster+json | valid | 200 vendor-issue, 200 vendor-consent, 200 vendor-revoke |
| PATCH | /api/v2/tastings/{id}/state/ | application/json | valid | 200 resource-move-Trashed, 200 resource-move-Repeat, 200 resource-move-Restored, 200 resource-move-Again |
| PATCH | /api/v2/tastings/{id}/state/ | application/problem+json | valid | 403 resource-move-guest, 406 resource-move-format, 404 resource-move-missing, 428 resource-move-required, 412 resource-move-stale, 415 resource-move-form, 400 resource-move-invalid, 412 resource-move-earlier |
| PATCH | /api/v2/tastings/{id}/state/ | application/vnd.tea-taster+json | valid | 200 vendor-move, 200 vendor-restore, 200 vendor-moveAgain |
| PATCH | /api/v2/teas/{id}/ | application/json | valid | 200 resource-edit-IgnoredEdit, 200 resource-edit-Updated, 200 resource-edit-Archive |
| PATCH | /api/v2/teas/{id}/ | application/problem+json | valid | 403 resource-edit-guest, 406 resource-edit-format, 404 resource-edit-missing, 428 resource-edit-required, 412 resource-edit-stale, 415 resource-edit-form, 400 resource-edit-invalid, 412 resource-edit-earlier, 412 vendor-wrongVariant, 412 plainWrongVariant |
| PATCH | /api/v2/teas/{id}/ | application/vnd.tea-taster+json | valid | 200 vendor-archive, 200 vendor-restoreTea |
| POST | /api/v2/tastings/ | application/json | valid | 201 resource-save-Created, 200 resource-save-Replay, 200 resource-save-Purged |
| POST | /api/v2/tastings/ | application/problem+json | valid | 403 resource-save-guest, 406 resource-save-format, 415 resource-save-form, 400 resource-save-invalid, 409 resource-save-conflict, 409 vendor-conflict |
| POST | /api/v2/tastings/ | application/vnd.tea-taster+json | valid | 201 vendor-save, 200 vendor-replay, 200 vendor-purged |
| POST | /api/v2/teas/ | application/json | valid | 201 resource-create-IgnoredCreate, 201 resource-create-Created |
| POST | /api/v2/teas/ | application/problem+json | valid | 403 resource-create-guest, 406 resource-create-format, 415 resource-create-form, 400 resource-create-invalid |
| POST | /api/v2/teas/ | application/vnd.tea-taster+json | valid | 201 vendor-create |
| POST | /api/v2/trash/purges/ | application/problem+json | valid | 403 resource-purge-guest, 406 resource-purge-format, 415 resource-purge-form, 400 resource-purge-invalid, 409 resource-purge-conflict, 409 vendor-stalePurge |
| POST | /api/v2/trash/purges/ | empty | empty | 204 resource-purge-Confirmed, 204 vendor-purge |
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
| v2 | GET /api/v2/session/ | interrupted | none | 5 |
| v2 | GET /api/v2/session/ | 200 | application/vnd.tea-taster+json | 286 |
| v2 | GET /api/v2/session/ | 400 | application/problem+json | 1 |
| v2 | GET /api/v2/session/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/ | interrupted | none | 5 |
| v2 | GET /api/v2/tastings/ | 200 | application/vnd.tea-taster+json | 84 |
| v2 | GET /api/v2/tastings/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/tastings/{id}/ | 200 | application/vnd.tea-taster+json | 67 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | interrupted | none | 1 |
| v2 | GET /api/v2/tastings/{id}/sharing/ | 200 | application/vnd.tea-taster+json | 8 |
| v2 | GET /api/v2/tea-types/ | interrupted | none | 10 |
| v2 | GET /api/v2/tea-types/ | 200 | application/vnd.tea-taster+json | 198 |
| v2 | GET /api/v2/tea-types/ | 403 | application/problem+json | 1 |
| v2 | GET /api/v2/teas/ | interrupted | none | 6 |
| v2 | GET /api/v2/teas/ | 200 | application/vnd.tea-taster+json | 118 |
| v2 | GET /api/v2/teas/ | 429 | application/problem+json | 1 |
| v2 | GET /api/v2/trash/ | interrupted | none | 2 |
| v2 | GET /api/v2/trash/ | 200 | application/vnd.tea-taster+json | 16 |
| v2 | GET /api/v2/trash/ | 503 | application/problem+json | 1 |
| v2 | GET /api/v2/wheels/current/ | interrupted | none | 14 |
| v2 | GET /api/v2/wheels/current/ | 200 | application/vnd.tea-taster+json | 195 |
| v2 | GET /api/v2/wheels/{id}/ | interrupted | none | 1 |
| v2 | GET /api/v2/wheels/{id}/ | 200 | application/vnd.tea-taster+json | 1 |
| v2 | PATCH /api/v2/tastings/{id}/ | 200 | application/vnd.tea-taster+json | 3 |
| v2 | PATCH /api/v2/tastings/{id}/sharing/ | 200 | application/vnd.tea-taster+json | 11 |
| v2 | PATCH /api/v2/tastings/{id}/state/ | 200 | application/vnd.tea-taster+json | 6 |
| v2 | PATCH /api/v2/teas/{id}/ | interrupted | none | 2 |
| v2 | PATCH /api/v2/teas/{id}/ | 200 | application/vnd.tea-taster+json | 4 |
| v2 | POST /api/v2/tastings/ | interrupted | none | 5 |
| v2 | POST /api/v2/tastings/ | 200 | application/vnd.tea-taster+json | 2 |
| v2 | POST /api/v2/tastings/ | 201 | application/vnd.tea-taster+json | 5 |
| v2 | POST /api/v2/tastings/ | 400 | application/problem+json | 4 |
| v2 | POST /api/v2/tastings/ | 409 | application/problem+json | 1 |
| v2 | POST /api/v2/teas/ | 201 | application/vnd.tea-taster+json | 1 |
| v2 | POST /api/v2/trash/purges/ | interrupted | none | 1 |
| v2 | POST /api/v2/trash/purges/ | 204 | none | 4 |

## Final checks

The application candidate is `4595cac8d203147d4b2f64b50783cbe31469adb9`.
Before committing the integration merge, the candidate and integrated files
matched byte for byte. The two independent strict API runs had identical
source and input digests, 169 validated JSON cases, four empty results,
42 protocol checks and 210 separate retired cases. Only the Git revision
and timestamp differed while the merge was pending. The pull request
workflow checks the committed pair without repairing it. No hosted CI job
was triggered.

- The development schema passed spectacular validation with warnings treated as failures. Node 24 regenerated both outputs together from the development gateway. A repeat generation produced no changes. The API checks exercised the final source and strict runtime checks on disposable databases. The live denial harness compared session and product snapshots before and after the retired requests.
- Both backend modes passed 111 harness tests and 265 Django tests, followed by 21 checks with no historical adapters mounted. No missing, duplicate, skipped or failed identities. Both modes verified 181 historical requests, 110 active routes, 13 v2 resources, all 21 schema operations, the 14 application migrations and stable seed IDs. The populated upgrade and read-only reverse check passed. The scenario inventory is a completeness check. Behavioral evidence for the 28 retirement scenarios appears above.
- The full backend run needs Git objects `4e25840` and `5bfebf3`. Use `python3 testing/backend/verify.py` for historical coverage. Bare Django discovery lacks the intentionally separate historical mount. Keep both revisions available in CI and avoid flattening away their history.
- The strict frontend run passed architecture, formatting, lint, typecheck, 352 unit cases, the catalog build, 297 Storybook tests, 19 unchanged boards, production build and continuity. The first run recorded one native pinch angle mismatch on the unchanged profile scene. The focused case passed three times and the complete rerun passed without modifying the assertion or baselines. There were 92 nonblocking architecture advisories about function length and directory width, including 55 in generated validators. Build output included the existing module-format, color, chunk-size and dynamic page notices.
- Storybook inspection covered Pages/History Guest, Library, Bin, Tea List, Tea Archive and Tea Restore Failure, Pages/Live tasting Pending, Unconfirmed Retry and Rejected Save, Pages/Review Public and Pages/Privacy Active, Private And Empty, Notes Visible and Retry. The 84 checks covered desktop and phone layouts in English, Ukrainian and Czech. Confirmed recovery alerts, editable versus locked controls, keyboard and focus behavior, and unchanged branding and tokens.
- All 104 gateway journeys passed without skips. The listener saw 1,107 v2 calls and zero v1 product calls on the final run. Journeys included guest and owner work, login and admin, pinned drafts, save retries, collection and history, correction, grant withdrawal, private and public bookmarks and errors. The isolated strict relocation build `CishqT9tYHv1DgiNakm3A` followed a changed correction target and reordered continuation, sent no write with a missing control and rejected a malformed result.
- The local deployment checks passed setup, recovery, staff policy, privacy, throttling, rotation, backup and restoration. The active synthetic sample accounted for 22 HTTPS responses in 11 fixed buckets. Each of three listeners denied 210 method, path and slash combinations locally with no redirect or upstream access. The production browser exercise checked 30 documents per phase through report-only, enforce and report-only rollback with zero application policy violations or page errors.
- Both inventory checks, three recovery controls and twelve deployment unit checks passed. The protected bundle's checksum manifest verified. The cross-release rehearsal rebuilt the protected source and used the current populated data throughout. The independently retained local image archive is recovery material. Its integrity check does not stand in for restoring a production environment.

## Remaining limits

The release owner approved the never-distributed path. No external traffic,
production credentials or live provider accounts were available or required
for the local decision. Before a live launch, repeat release checks on the
actual candidate, including provider registration, TLS, backups and private
evidence storage. If a separate v1 client is discovered, use the protected
release and reassess the support window before any rollout.
