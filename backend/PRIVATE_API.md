# Private API

The same-origin product API uses `/api/v2/`. The browser requests
[negotiated navigation](#negotiated-navigation) and follows the links
and actions it receives. Plain JSON remains available for direct clients.
Use the trailing slash on each resource. There is no version switch or
automatic fallback. Reload older tabs before continuing.

## Contract and access

The [Django routes](tea/urls.py), serializers and view annotations publish
the authoritative OpenAPI document. With the development stack running,
read `/api/v1/schema/?format=json` or use `/api/v1/swagger/` or
`/api/v1/redoc/`. Keep the [generated types and validators](../README.md#api-types-and-response-checks)
together. The document covers the v2 product operations and the
operational GET probe. The documentation paths are development tools.

| Request | Development gateway | Production ingress |
| --- | --- | --- |
| `/api/v2/` product targets | Django | Django over HTTPS |
| Retired `/api/v1/` product targets | 404 | 404, including HTTP before any HTTPS redirect |
| `/api/v1/ready/` | GET or HEAD, 200 when database and migrations are ready, otherwise 503 | 404. The API container probes internally. |
| `/api/v1/schema/`, `/api/v1/swagger/`, `/api/v1/redoc/` | Available with DEBUG enabled | 404 |
| Readiness and reader names under v2 or unsupported API versions | 404 | 404 over HTTPS |

The gateways reject retired routes for all methods with or without a
trailing slash. The response carries `no-store`. The request never reaches
the application or the web fallback. The [provider forms and callbacks](tea/features/accounts/README.md)
and Django Admin keep their own access rules. Existing `/tastings/{id}`
and `/share/{token}` browser bookmarks still work for available results.

Use the Django session cookie for private requests. GET `/api/v2/session/`
after login to obtain a fresh CSRF token. Send `X-CSRFToken` on private
writes. Completed registration provisions the account identity. Session GET and HEAD
only read it. A guest receives a null user and a token. If an authenticated
account has no identity, the read returns 503. Preserve pending work and
check provisioning and migrations. DELETE the session without a body to
sign out or cancel a pending registration.

The v2 session also returns `feature_flags` beside `user` and `csrf` in
ordinary JSON and under `data` in negotiated JSON. The server publishes boolean
`tea_taster_probe`, `tasting_styles` and `premium_wheels` decisions. The picker
requires `tasting_styles`. Applying premium visuals also requires
`premium_wheels` and the separate `user.premium_styles` grant. Older sessions
may omit the object or either optional key. Missing decisions default to off. The server selects the
subject and publishes keys from
[`BROWSER_FLAGS`](config/flag_keys.py). A flag never
authorizes an operation. See [release flags](../docs/feature-flags.md).

Django marks v2 responses private and non-cacheable with `no-store`
and varies them on `Cookie` and `Accept`. Keep cookies, CSRF tokens,
public URLs, cursors, identifiers and submitted content out of logs.
Record only route templates and redacted outcomes.

## Resource operations under /api/v2/

| Target | Operations and result |
| --- | --- |
| session/ | GET 200 with user or null and CSRF. DELETE 204 for a member or pending registration. |
| account/terms/dismissals/ | POST 204 with the informational version. |
| account/terms/ | GET 200 with the decision state and documents. POST 200 with the recorded receipt. |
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

### Picker order

For both media types, use `alternatives` in order within the free and
premium sections. A custom premium order supplies `premium_order` with
the enabled public wheel keys. The first alternative can differ from
the default. Modern catalogs publish the illustrated wheels and return
`previews: []`. Older catalogs can still supply sample keys. Pinned
responses omit all three menu fields. Each numeric option ID identifies
one publication. A wheel slug stays fixed across publications.

### Named wheel administration

The protected document at `/admin/tea/wheel/availability/` is available
to active staff superusers. Its escaped `wheel-manager` JSON contains
confirmed rows, the available designs, compatible collections, current
composition versions and a catalog fingerprint. Each row has an admin
wheel ID, a publication ID and one stable slug. A design may be reused
with any listed collection as many times as needed.

| Design | Style | Tier | TeaWheel revision / artwork | TeaRoom revision / artwork |
| --- | --- | --- | --- | --- |
| Citrus | citrus | Free | 5 / 1 | — |
| Cloudy Mountains | cloudy-mountains | Free | 4 / 1 | — |
| Glazed Cup | minimalist | Premium | 3 / 2 | — |
| Ink currents | brush | Premium | 7 / 1 | 10 / 1 |
| Lotus folio | lotus | Premium | 6 / 2 | 13 / 1 |
| Mountain fan | folds | Premium | 9 / 1 | 12 / 1 |
| Ripple pools | ripple | Premium | 8 / 1 | 11 / 1 |
| Shino | shino | Free | 14 / 1 | — |
| Tea Room | classic | Free | — | 2 / 1 |

A dash means the renderer is unavailable for that structure. The
classic drawing and reserved room wheel are excluded from production
offers. Other supported TeaRoom assignments remain eligible. Only legacy
publications omit both `composition` and `premium`. An optional
`family_key` identifies grouped motifs across translations.

Use same-origin POST with CSRF protection. Send one command per request.

- Send `action=create`, `name`, `design` (style), `collection`,
  `composition_version`, `catalog` and `operation` (a new UUID).
  For `action=edit`, also send `choice` (wheel ID) and `publication`
  (expected current publication ID). The server allocates the slug,
  tier, artwork and revision. New wheels start hidden. An edit keeps
  visibility and order unless the tier changes, which appends the wheel
  to its new section. Choose another free default before changing the
  active default to premium.
- A 200 document confirms a successful assignment with the `selected`
  wheel ID. A 400 carries a field or policy error. A 409 indicates stale
  data or an operation conflict. Both include refreshed control data.
  After an interrupted response retry the identical payload with the
  same UUID and account. A successful replay selects the original row
  even after another edit. Never infer success from a matching name.
- Send `enable`, `disable` or `default` with `choice`. Check the
  refreshed document after the redirect. A login redirect requires a
  new authenticated read.
- Send `action=reorder`, one `section` of `free` or `premium` and repeated
  `before` and `order` fields. Include every row in that section once in
  each list, including disabled rows. Only 204 confirms this operation.
  A 400 rejects invalid input and a 409 requires a fresh read.

### Minimalist publications

Read the selected or pinned wheel before interpreting the tree. The original
stock Minimalist has key `minimal`, style `minimalist`, artwork version 1,
revision 1 and 144 aromas. The successor keeps the same key and style. It
pairs artwork version 2 with revision 3. Its 16 families contain 44 subgroups
and 136 aromas. Family colors are the base pigments. Subgroup colors are the
corresponding tints. Label changes and later editorial publications can alter
the tree while retaining the same artwork version.

Send the numeric publication ID as `wheel` when saving and the UUIDs of its
leaves as `picks`. A family, subgroup or absent aroma fails validation.
A resumed draft stays on its pinned publication. An earlier draft containing
Lychee remains valid on its original wheel. Private review preserves edition
metadata. The public wheel still exposes only `revision` and `root`. Use
revision 3 to identify Flowing hues there.

Install readers that understand both editions before running the existing
`seed_wheel` command. See the [rollback and verification instructions](../testing/backend/README.md#minimalist-publications).

### Terms and pending registration

A verified new applicant remains a guest. Follow the session’s `terms` link
only when offered. GET the state, version, localized documents and latest
receipt or null. HEAD has no body. A negotiated response has `_links.self`,
`_actions` and `data`. Plain JSON returns the same data without controls.
Only `registration` and `required` offer `accept-terms`. An existing
`current` receipt or an informational `notice` needs no decision.
For `notice`, follow the offered `dismiss-notice` action only on explicit
dismissal. Send the reviewed `version` with CSRF. Successful dismissal and
replay return 204. A stale version or ineligible decision returns 409.
Further reads return `dismissed` without actions for this member and release.
The original receipt stays intact. Deleting the account removes dismissals.

Pending approval of revised terms blocks ordinary member writes. The
member can still sign out and exercise data rights.

After an affirmative choice POST the reviewed document’s `kind` (terms),
`locale`, `version` and `digest` with `accepted` set to true and a fresh
CSRF header. Omit timestamps and identity fields. Repeat submissions
preserve the first receipt and UTC time. Rediscover the session after
success. A malformed choice returns 400, an invalid session or CSRF
returns 403 and an outdated review returns 409. Verify the problem type
and status, then refresh stale documents and require a new choice.

### Tasting and collection operations

Use the current publication for a new tasting and its pinned positive
numeric ID for a saved tasting. If that publication is unavailable, report
the error and preserve the draft. Never substitute today's tree.

For example, POST `{"name":"Jasmine","type":2,"year":2025}` to the
offered `create-tea` target with a valid type ID. Use the returned tea
and its `Location`. PATCH changes supplied fields only. An explicit
`null` clears a nullable field. `{"archive":true}` archives a tea and
`{"archive":false}` reactivates it. Repeating the current target preserves
its timestamp. Corrections to a tasting can change rating, notes and
measurements for identified groups. Picks, order, the pinned wheel and
the tea reference stay fixed.

## HTTP behavior

Send `Content-Type: application/json` for product request bodies.
HEAD uses the corresponding GET access checks and status without a body.
OPTIONS advertises methods in `Allow`. PATCH resources also advertise
`Accept-Patch: application/json`. Never parse HEAD or 204 as JSON.

A conditional resource returns a strong `ETag` on GET and successful
PATCH. Keep it with the owner, target and exact representation the
user reviewed. Send the quoted value unchanged in `If-Match` for every
PATCH, with the same `Accept` including rendering parameters. A change
to the related tea can invalidate the displayed tasting's tag.
Compare the proof under lock after access and owner checks. Apply all
valid fields atomically. Use the new representation and tag for the
next decision.

| Status | Meaning |
| --- | --- |
| 400 | Invalid input, malformed proof, wildcard, or retired `X-Share-Revision` on a write |
| 403 | Session or CSRF check failed |
| 404 | Missing or hidden target, including foreign records and withdrawn links |
| 405 | Unsupported method. Check `Allow`. |
| 406 or 415 | Unsupported response format or request body media type |
| 409 | Changed draft, invalid grant transition or replaced trash entry |
| 412 | No strong tag in `If-Match` matches. A weak, stale or different representation's tag cannot match. |
| 428 | Missing `If-Match` |

A v2 application error uses `application/problem+json`. A validation
failure may include `errors` with declared field pointers and codes.
The client can branch on `type` and HTTP status. For example, an
unavailable resource returns the following safe body.

```json
{"type":"urn:tea-taster:problem:not-found","title":"Not Found","status":404,"detail":"The requested resource is unavailable."}
```

Intermediaries can return different bodies, including non-JSON failures
such as 429 or 502. Retain the status and `Retry-After` when present.
Never retry a write automatically. On a conflict, read the current state
and ask the user to reconsider the change.

## Save and retry

Send one draft UUID with exactly one tea source, either an active
owned tea ID or an inline tea. A new save returns 201, a relative
`Location` such as `/api/v2/tastings/42/` and a JSON receipt.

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

GET `teas/`, `teas/?archived=true` or `trash/` for up to 100 records
per page. Teas sort by name then ID. Trash sorts by newest deletion
then highest ID. A plain empty page is `{"results":[],"next":null}`.
The timeline uses `page` and supports `name`, `producer`, `type`,
`rating`, `aroma`, `start`, `end` and `zone` filters.

The owner timeline includes `profile_faces` once per page in both representations
(under `data` for the vendor media type). Join each result’s `profile.publication_id`
to exactly one face. Its revision and optional edition identify the historical
drawing. A nullable `drawing` contains root color, ordered leaf `slots` and
preorder category `bands` with zero-based depth and half-open slot ranges
`[start, end)`. Empty color inherits from the parent. Bands preserve rings
and family keys. A null drawing means that the saved artwork is unavailable.

Use the result’s ordered `profile.groups` for inspection. Each carries
`picks`, optional recorded `intensities` (1–5) and the original `number`
only for a tracked group. Unset strengths are absent. Distinct card choices
still aggregate across groups. Notes, measurements and other pages’ profiles
are excluded. No separate detail or wheel request is necessary.

Follow the exact relative `Link` targets for `next` and `prev`.
Keep the account, resource and filters fixed. Cursor pages expose
the signed `next` value until the last page and have no `prev`.
A changed filter or invalid cursor can return 400. Concurrent edits
can change order. Discard incomplete, inconsistent or repeated pages
and refresh after mutations.

PATCH `tastings/{id}/state/` with `{"state":"trashed"}` to revoke
sharing and assign a fresh trash occurrence UUID. Only the trash list
exposes it as `entry_version`. PATCH `{"state":"active"}` to restore
the tasting privately. Both return 200 with state and a strong tag.
Repeating a state preserves its version.

After a complete traversal, freeze the reviewed ID and version pairs.
Obtain explicit confirmation and POST sequential batches to
`trash/purges/`. This example confirms one occurrence.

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

GET `tastings/{id}/sharing/` as the owner of the active tasting.
The following plain JSON response shows that sharing is disabled.

```json
{"enabled":false,"include_notes":false,"path":null}
```

PATCH exactly one boolean with the reviewed grant's `If-Match`.
Every success returns 200 with the current state and a strong tag.

1. Send `{"enabled":true}` to issue a bookmark or keep the current one.
   A new link omits notes.
2. With the new tag, send `{"include_notes":true}` only after consent.
   Send false to withdraw consent. Changing consent while sharing is
   disabled returns 409.
3. Send `{"enabled":false}` to withdraw the grant. Discard the old
   bookmark. A later issue creates a new link with notes hidden.

Anonymous GET `public/tastings/{token}/` exposes only the public fields
and the pinned publication. It omits owner identity and private controls.
Unknown, withdrawn and replaced tokens give identical 404 responses.
Moving to trash revokes the grant. Restore never revives a link.

## Negotiated navigation

Send `Accept: application/vnd.tea-taster+json` on each product request,
including conditional writes. The default `application/json` contracts
still work. Input bodies use JSON. Errors keep `application/problem+json`.
A successful logout or purge has no body. Private visits start with GET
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

For example, GET `/api/v2/tastings/42/state/` with the vendor media.
Keep the response `ETag` alongside this active state.

```json
{
  "data": {"state": "active"},
  "_links": {
    "self": {"href": "/api/v2/tastings/42/state/"},
    "review": {"href": "/api/v2/tastings/42/"}
  },
  "_actions": {
    "move-to-trash": {
      "href": "/api/v2/tastings/42/state/",
      "method": "PATCH",
      "type": "application/json",
      "input": "move-to-trash",
      "values": {"state": "trashed"},
      "requires": ["csrf", "if-match"],
      "validator": "self"
    }
  }
}
```

Here `"validator": "self"` selects the state response's own tag.
The same action on the tasting detail carries the quoted state tag
directly. A tea row similarly provides the tag of the individual tea.
Send the offered action with its own proof. A successful
PATCH returns 200 with refreshed data and controls. A different variant
or stale proof gives 412. A missing proof gives 428. Restart review
instead of repeating a write. Finish and freeze a complete traversal
before confirming a purge. Server authorization is independent of every
control. Use the [relocation rehearsal](../testing/relocation/README.md)
to check compatible route moves in a disposable contract.

## Private account rights

A member session advertises `account`. These operations remain available
during a required terms update. All replies vary on Cookie and Accept and
use private no-store caching. GET supports bodyless HEAD. Failures are
`application/problem+json`, with 403 for denied access, 406 for an unsupported
response type and 503 for unavailable identity or incomplete processing.

- GET `/api/v2/account/` returns 200 with the signed-in identity, nullable
  name, verified email, provider and latest receipt, plus protected status.
  Follow only the negotiated controls offered on this observation.
- POST the offered `verify-export` or `verify-delete` provider form, including
  its fixed purpose, `next=/account` and CSRF token. Return to Account and
  read the controls again. Proof expires after five minutes and is bound to
  the session, provider identity and purpose.
- GET `/api/v2/account/export/` follows `export-account` and returns 200.
  Plain JSON is an attachment. For negotiated JSON save only the validated
  data after comparing the identity. Schema 1 includes stable references
  for archived and active teas, saved and trashed tastings, groups, picks,
  grants, receipts and purge retry records. The service encodes a consistent
  snapshot in a private buffer limited to 16 MiB. Incomplete files fail
  with 503. Browser drafts remain local.
- DELETE `/api/v2/account/` requires the observed `delete-account` action,
  CSRF and a JSON object with literal `confirm: true` and the offered opaque
  `confirmation` value. No target owner is accepted. Invalid input returns
  400, an unsupported body type 415 and stale proof 403. Only explicit final
  confirmation can produce an empty 204. Do not retry automatically.
  Recheck the session after failure because journal delivery can fail after
  database commit. Staff and superusers need separate administrator recovery.

## Upgrade and rollback

1. Rehearse on isolated data with `python3 testing/backend/upgrade.py`
   from the repository root. The [upgrade check](../testing/backend/README.md#populated-installations)
   needs Docker and the original Git revision. Its original-build
   compatibility check runs read-only. Historical v1 fixtures and
   comparisons describe earlier releases only.
2. Pause writes, drain workers and back up the database. Follow the
   [production runbook](../deployment/README.md) to migrate and verify
   runtime access to receipt records. In development run
   `python manage.py migrate --noinput` and `python manage.py seed_wheel`.
   Follow the [translation review](CZECH.md) for older wheels.
3. For older installations verify `0012_api_receipts` and
   `0013_backfill_identities`. Check identity continuity, entry versions
   only on trashed rows, preserved grants and consent, receipt discovery and
   permissions. Allow for the PostgreSQL table rewrite in migration 0014.
   Verify distinct lifecycle versions on all existing tastings.
4. Release the matched API, gateway, generated API files and browser together.
   Reload cached clients. Check the original owner, historic results,
   bookmarks, creation locations and draft replay. Check missing proof
   (428), ID-only purge (400) and stale purge (409) on synthetic data.
5. For rollback restore the complete [protected release](../testing/recovery/RELEASE.md)
   against the current data. Keep identities, migrations, signing
   settings, generations, withdrawals and receipts. Keep affected writes
   disabled until the restored build enforces the safeguards. Reconcile
   completed batches. Switching builds cannot recover a committed purge.
   Local rehearsals cannot establish production approval.

The save writer locks the owner before the tea. Purge locks the owner
then selected tasting rows in ID order. A state or grant writer locks
the target tasting. Corrections lock the owned active tasting before
reading related tea and type data under lock. Compare the selected
representation and return the new projection in the same transaction.
A real move changes the lifecycle generation. Each trash occurrence
and grant revision has a separate lifetime.
