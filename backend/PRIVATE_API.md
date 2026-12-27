# Private API

## Version 1

Use the same-origin `/api/v1/` routes below with their trailing slashes.
Send and accept JSON. Include the session cookie and `X-CSRFToken` on
authenticated writes. Read a fresh token from `GET /api/v1/session/`
after login. Guests receive a null user and a CSRF token. Use
`POST /api/v1/logout/` to sign out. A successful logout returns 204.

Successful login provisions an account identity. Session GET and HEAD
only read it. An authenticated account missing its identity gets 503.
Keep pending work intact and check provisioning and migrations.
A denied session or CSRF check can return 403. A missing or foreign
owner resource returns 404.

Personal tea, tasting and trash responses carry private, no-store cache
directives. Keep cookies, CSRF tokens, public URLs and submitted data
out of logs. Development exposes the full item definitions at
`/api/v1/schema/`, with readers at `/api/v1/swagger/` and `/api/v1/redoc/`.

## Reads and writes

| Resource under `/api/v1/` | Contract |
| --- | --- |
| `session/`, `wheels/current/`, `wheels/{id}/` | GET returns JSON. HEAD uses the same access checks and status with no body. |
| `ready/` | GET and HEAD check the database and migrations. Success is 200 and unavailable is 503. Keep readiness internal in production. |
| `tea-types/` | GET returns the tea types. |
| `teas/` | GET lists active teas. Add `?archived=true` to list archived teas. POST creates a tea and returns 201 with the tea and a relative detail Location. |
| `teas/{id}/` | GET reads a tea. PATCH updates supplied fields. Setting `archive` to true again preserves the original archive time. False restores the tea. |
| `tastings/` | GET reads the filtered timeline. POST submits a draft and returns its receipt. |
| `tastings/{id}/` | GET reads an active result. PATCH corrects metadata and measurements for existing groups. |

Use `OPTIONS` and the response's `Allow` to check supported methods.
PATCH resources advertise request media types in `Accept-Patch`.
Consent, tasting submissions and purge requests require JSON. Sending
form data for those operations returns 415 after applicable access and
precondition checks.
Unsupported methods can return 405. A 400 may contain field errors,
indexed errors, a list of messages or a JSON detail. Handle gateway
errors separately. Never parse a 204 or a HEAD response as JSON.

### Save and retry

Send one draft UUID with exactly one tea source, either an active
owned tea ID or an inline tea. A new save returns 201, a relative
`Location` such as `/api/v1/tastings/42/` and a JSON receipt.

```json
{"id":42,"draft_id":"a281fb86-82ca-457b-bd4b-f1475d495ad7"}
```

Retry the original submission unchanged for the same owner. An exact
retry returns 200 with the original receipt even after archive, trash or
permanent removal. A replay has no Location and never recreates the
tasting or tea. Reusing the draft UUID with different content returns
409 before full validation. Clear only the pending local revision that
matches the owner, submitted data and receipt. Preserve conflicting work.

For a purged tasting the service keeps the owner, draft UUID, numeric
result ID and original submission fingerprint in a separate receipt.
The receipt has its own row ID. It contains no tea, notes, observations,
timestamps, public token or submitted body. The service uses it only
to recognize retries. Account erasure removes the receipt. Protection
starts with records present at upgrade and saves accepted afterwards.
Earlier purges left no proof to recover.

## Paging and trash

GET `/api/v1/teas/`, `/api/v1/teas/?archived=true` and `/api/v1/trash/`
return at most 100 records per page. These examples abbreviate items.

| Response | Example |
| --- | --- |
| More teas | `{"results":[{"id":12}],"next":"opaque"}` |
| Final trash page | `{"results":[{"id":42,"entry_version":"0c84072e-3077-4b6c-a5c9-423561b92c63"}],"next":null}` |
| Empty | `{"results":[],"next":null}` |
| Invalid cursor (400) | `{"detail":"Invalid cursor"}` |

URL-encode the exact next string as the cursor parameter on the same
path and filter until null. Keep the owner session fixed. A missing
boundary, changed filter or invalid cursor needs a fresh read. Teas
sort by name then ID. Trash sorts by newest deletion then highest ID.
Concurrent edits can change ordering. Discard incomplete pages and
refresh after mutations. The timeline uses its own page filter.

- POST `/api/v1/tastings/{id}/trash/` revokes sharing and creates a new
  opaque UUID for this occurrence in trash. The trash list alone
  exposes it as `entry_version`.
- POST `/api/v1/tastings/{id}/restore/` clears the version and leaves
  the tasting private. Both moves return 204 on success.
- POST `/api/v1/trash/empty/` permanently removes confirmed entries.
  Snapshot all ID and version pairs after a complete traversal and
  explicit confirmation. Send them in sequential batches.

```json
{"ids":[42],"entry_versions":{"42":"0c84072e-3077-4b6c-a5c9-423561b92c63"}}
```

Each request takes 1–100 positive signed 64-bit integer IDs, counted
before deduplication. Use only exactly representable safe integers in
JavaScript. Supply one UUID per distinct ID under its canonical decimal
key. Missing, extra or malformed proof and ID-only requests return 400.
If an owned entry was restored and trashed again, its old version
causes 409 for the entire batch. A 204 covers only matching entries
still in this owner's trash. Absent, active and foreign IDs are skipped.

A confirmation for 201 entries takes batches of 100, 100 and 1. Stop
on failure, an uncertain response or an owner change. Earlier completed
batches stay complete. Reload the bin and request a new confirmation.
A refresh never submits deletions or substitutes newer versions.

## Tasting sharing

GET `/api/v1/tastings/{id}/share/` as the owner of the active tasting.
Keep the strong quoted `ETag` with that exact owner and response.
A private state has the following shape.

```json
{"path":null,"include_notes":false,"revision":"cdb03f30-fde0-465e-ac1c-dfb05f5628d9"}
```

Send the tag unchanged as `If-Match` on every POST, PATCH and DELETE.
Every success returns 200 with the current JSON state and tag, including
DELETE. Use the tag from each success for the next decision.

- POST issues a relative path or returns the current path.
- PATCH requires a JSON boolean `include_notes` for an existing grant.
  Send `{"include_notes":true}` to opt in after issue or false to
  withdraw consent.
- DELETE withdraws the grant. Repeated withdrawal with current proof
  leaves the tasting private.

During the v1 transition a legacy client may supply the exact current
`revision` as `X-Share-Revision` instead of `If-Match`. New clients use
`If-Match`. A strong match in a legal tag list succeeds. A weak tag
alone cannot match.

| Status | Meaning |
| --- | --- |
| 400 | Malformed proof, wildcard, both header forms or invalid consent |
| 409 | Stale legacy revision or missing grant for a consent update |
| 412 | No strong If-Match tag matched the current state |
| 428 | Missing version proof |

After a conflict, read the current state and obtain a fresh decision.
Never retry a write automatically with a newly read tag. Anonymous
`GET /api/v1/public/tastings/{token}/` omits notes by default, including
for migrated links. Old links after revocation, trash, restore or
replacement give the same 404 as an unknown token.

## Upgrade and rollback

1. Rehearse on isolated data. Run `python3 testing/backend/upgrade.py`
   from the repository root with Docker and the original Git revision
   available. It creates a populated installation, upgrades a copy
   and checks a third copy with the original build under PostgreSQL
   read-only enforcement. A local rehearsal covers synthetic data only.
2. Pause writes, drain old workers and back up the database. Keep old
   clients and workers away from write paths throughout the switch.
   Preserve browser drafts. Deploy the API and frontend together.
3. In production use the [drained release launcher](../deployment/README.md).
   It runs the migration job, grants runtime access to the receipt table
   and sequence, then verifies permissions before serving. In development
   run `python manage.py migrate --noinput` and `python manage.py seed_wheel`.
   Follow the [translation review](CZECH.md)
   for older published wheels while keeping previous writers blocked.
   Verify migrations `0012_api_receipts`
   and `0013_backfill_identities`. Check one identity per account with
   existing IDs intact, distinct versions only on trashed rows, preserved
   grants and consent, receipt model discovery and its four permissions.
4. Check an existing session, cursor and historic result. Verify both
   creation Locations, draft replay and privacy on synthetic records.
   Confirm that a grant write without proof returns 428, an ID-only
   purge returns 400 and a stale purge returns 409 without deletion.
   Retire cached bundles and require old tabs to reload. Reopen writes
   only after these checks pass and all writers enforce the new contract.
5. For rollback, retain the migrated schema, versions, identities and
   receipts. Use a matched API and client build with the same safeguards.
   If no such build is available, keep affected writes and older public
   readers disabled and roll forward. Read-only compatibility does not
   authorize old writers. Reconcile completed batches separately.
   Switching builds cannot recover a committed purge.

## HTTP v2

During overlap the browser selects v1 by default. Explicit v2 callers use
the same origin, session and CSRF cookie. Development serves a **combined**
OpenAPI document at the existing v1 schema URL. Production hides readiness,
the schema and both readers. Both prefixes share each workload's rate limit.
Unknown versions have no product routes. Responses under v2 use no-store
and vary on Cookie and Accept. Never log concrete targets or cursors.

GET `/api/v2/wheels/current/` and GET `/api/v2/wheels/{id}/` return
the same published tree as their v1 equivalents. Use the literal current
route for a new tasting and the pinned positive numeric ID for a saved one.
GET returns 200 with application/json. HEAD returns the same headers without
a body. OPTIONS lists GET, HEAD and OPTIONS. An unavailable tree returns
404, an unsupported Accept value returns 406 and a wrong method returns
405 with Allow. Versions never repair or translate a snapshot on read.

Application failures use `application/problem+json`. A stable type such as
`urn:tea-taster:problem:not-found`, title, numeric HTTP status and safe
detail describe the failure. Optional errors contain declared field pointers
and codes. No submitted value, token, instance or exception is returned.
Expect identical unavailable results on hidden targets. Intermediaries
can send non-JSON failures such as 429 or 502. Retain status and Retry-After.
Do not replay writes automatically.

### Rules for subsequent resources

The protocol fixtures in `tea/tests/test_v2_protocol.py` exercise these
rules independently of product route registration.

- Return 200 on representation updates and exact replay, 201 and a
  same-origin relative Location on creation, or 204 with no representation.
- Advertise Accept-Patch for PATCH. An application/json object changes
  only supplied fields and clears only nullable values with null.
  Validate all fields and commit the change atomically.
- Check access and CSRF first. Compare If-Match against the selected
  representation under lock. Missing proof requires a specific
  validator (428). Reject wildcard, malformed or legacy proof (400). Weak or stale
  tags cannot match (412). A list must include a current strong tag.
  Refresh before reconsidering the write. Business conflicts use 409.
- Follow relative Link targets with rel="next" or rel="prev". Keep the
  original filters, reject unsafe or repeated continuations and stop when
  the target is absent. A forward-only page omits prev.

To revert this boundary, serve the verified v1 release with its matching
schema and client pair. Disable the v2 route include and keep both ingress
and cache protections. The wheel change has no data migration.

## Resource operations under /api/v2/

The private operations share the session cookie. Send X-CSRFToken on
each write and use If-Match for every PATCH. GET and PATCH on the same
individual resource return its own strong ETag. Use the observed tag,
never a later silently refreshed one. A stale conditional edit returns
412. The protected legacy version can still make unconditional edits.

| Target | Operations and result |
| --- | --- |
| session/ | GET 200 with user or null and CSRF. DELETE 204 for a member. |
| wheels/current/ and wheels/{id}/ | GET 200 with the selected publication. |
| tea-types/ | GET 200 with the ordered type array. |
| teas/ | GET 200 with results and next. POST 201 with tea and Location. |
| teas/{id}/ | GET or PATCH 200 with the tea. |
| tastings/ | GET 200 timeline. POST 201 with Location or 200 replay. |
| tastings/{id}/ | GET or PATCH 200 with active detail. |
| tastings/{id}/state/ | GET or PATCH 200 with state active or trashed. |
| tastings/{id}/sharing/ | GET or PATCH 200 with enabled, include_notes and path. |
| public/tastings/{token}/ | Anonymous GET 200 with the public projection. |
| trash/ | GET 200 with trashed summaries and entry versions. |
| trash/purges/ | POST 204 with no representation. |

For a tea page keep archived and cursor. For trash keep cursor. Use
the returned signed next value only on the same route, account and scope.
Timeline supports name, producer, type, rating, aroma, start, end, zone
and page. Link navigation preserves the filters. An invalid boundary
returns 400. Tea creation and edits keep the v1 fields. Supply archive
as a boolean. Repeating the current target preserves its timestamp.

Save the exact v1 submission and retain its owner and draft_id across
lost responses. The receipt contains id and draft_id. A changed draft
returns 409. Never change content during a retry. The detail PATCH
accepts rating, notes and identified group measurements. Picks, order,
the pinned wheel and the tea reference are fixed. A change to a related
tea invalidates the displayed result's proof.

PATCH state with {"state":"trashed"} or {"state":"active"}. Repeating
a state preserves its version. Restoring leaves sharing disabled. For
sharing send exactly one boolean, enabled or include_notes. Enable first
then use the new tag for consent. Consent while disabled returns 409.
On withdrawal discard the old bookmark. Public reads disclose no owner
controls. Purge only previously confirmed ids and entry_versions using
the same bound and retry rules as v1. Review the bin again on 409.

The save writer locks the owner before the tea. Purge locks the owner
then selected tasting rows in ID order. A state or grant writer locks
the target tasting. Corrections lock the owned active tasting before
reading related tea and type data under lock. Compare the selected
representation and return the new projection in the same transaction.
The lifecycle generation changes on a real move through either version.
A trash occurrence and a grant revision have separate lifetimes.

For migration 0014 schedule a write pause for the PostgreSQL table rewrite.
Verify distinct lifecycle_version values across existing rows. Keep this
column through rollback. Use a protected release whose writers still rotate
it or disable writes until that release is restored.

## Negotiated navigation

Send `Accept: application/vnd.tea-taster+json` on each product request,
including conditional writes. The default `application/json` contracts
still work. Input bodies use JSON. Errors keep `application/problem+json`.
A successful logout or purge has no body. A client starts with GET
`/api/v2/session/`. Public bookmarks use only GET
`/api/v2/public/tastings/{token}/`, with one encoded token segment and
no credentials. Session cookies and CSRF are still required for private
writes. Never log the token, cursor, cookie, headers, URLs or content.

Read the validated envelope as a unit. The ordinary representation is
in `data`. Named `_links` offer GET targets and `_actions` offer forms.
Pages add `_items`, one pair of control sets per positive decimal row ID.
Clients ignore unfamiliar link relations. Each extension must still be a
link. Known relations stay restricted to their documented scopes. Action
maps remain closed. The public projection never accepts any links or actions.
A link contains one `href`. Substitute positive integer `{id}` segments
only where offered. Expand a terminal `{?archived}` or
`{?aroma,end,name,page,producer,rating,start,type,zone}` with the selected
typed filters, encoded once. Treat next and prev destinations as opaque.
They must agree with Link, the resource, filters, order and requested page.

| Source | Navigation | Actions |
| --- | --- | --- |
| Guest | current-wheel, wheel | sign-in for each configured provider |
| Member or admin | current-wheel, wheel, tea-types, teas, timeline, tasting, trash | sign-out, create-tea, save-tasting |
| Wheel and type list | self | None |
| Tea page | self and next when present | None |
| Tea row and tea | self | edit-tea, archive or reactivate |
| Timeline | self, next and prev when present, review for each row | None |
| Receipt | review while available | None |
| Active detail | self, wheel, state, sharing | edit-metadata, move-to-trash |
| State | self and review only while active | move-to-trash or restore |
| Trash | self, next and state for each row | restore per row and purge when nonempty |
| Sharing | self | enable-sharing or separate change-note-consent and disable-sharing |
| Public | None | None |

Each form has a target, method, type, input name, fixed values and required
proofs. Use the relation name for input except `sign-in` for the provider
and `sharing-enabled` for issue or withdrawal. The provider form remains
a CSRF-protected form POST with an approved next path. Session DELETE
has type `none`. POST accepts creation, submission or the confirmed purge
body. Send only editable fields that its OpenAPI operation accepts.
PATCH requires CSRF and If-Match, in that proof order. The form fixes
archive, state or enabled when applicable. Consent edits expose only
include_notes. Issue never implies consent.

For example, GET a tea using the vendor media and observe 200 and ETag.
A self action uses this exact tag. The same action in a list carries the
quoted tag of that tea. The detail's trash action carries the state
resource tag. Send the offered action with its own proof. A successful
PATCH returns 200 with refreshed data and controls. A different variant
or stale proof gives 412. A missing proof gives 428. Restart review
instead of repeating a write. Finish and freeze a complete traversal
before confirming a purge. Server authorization is independent of every
control. Use the [relocation rehearsal](../testing/relocation/README.md)
to check compatible route moves in a disposable contract.
