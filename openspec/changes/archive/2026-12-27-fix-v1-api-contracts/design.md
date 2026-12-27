# Design

## Context

See [the proposal](proposal.md#why). The checkout at d2b461e with ongoing Czech and frontend changes passed the existing 181-request comparison. Additional disposable PostgreSQL probes found the following differences between expected and observed behavior. These are baseline observations. Acceptance requires fresh runs against the corrected candidate.

| Case | Observed on v1 | New assertion |
| --- | --- | --- |
| Save inline, purge, retry identical draft | 201, new receipt, one extra tea | 200, original receipt, zero new rows |
| Confirm, restore, trash again, submit old confirmation | 204, later entry lost | 409, batch unchanged |
| Revoke then resend issue without proof | 200, new public URL | 428, still private |
| Read first authenticated session | Identity count rose from zero to one | No identity write on GET or HEAD |
| Repeat archive=true | Timestamp changed | Same timestamp |
| Create tea or tasting | 201 lacked Location | Dereferenceable owner detail |
| Share version | Custom header, optional on issue | Strong ETag and required proof |
| Contract vs runtime | Missing save 409, bodyless share 409 in schema, optional consent | Check actual status, payload and header definitions |
| HEAD and OPTIONS | Four reads returned 405 for HEAD, PATCH formats absent | HEAD parity, Allow and Accept-Patch |

## Goals / Non-Goals

Fix these cases on the current routes. Keep one Django app, existing authorization, local storage format, observations, public allowlist, paging order, translations and visual behavior. Defer new resources, error envelopes and navigation controls. Keep the original verifier inputs immutable.

## Decisions

### Protect confirmed saves after deletion

[Saving](../../../../backend/tea/features/tastings/services.py) currently uses the tasting row as its only retry record. In tastings, add an owner-scoped purged receipt containing the draft UUID, original numeric result ID as a scalar and the existing submission fingerprint. Use a unique owner and draft pair. No foreign key to the removed result. Store no tea, notes, times, observations, public token or submitted body. Keep it for the owner's account lifetime with account erasure cleanup. Pending submissions have no 30-day expiry, so an expiring deduplication window would admit late duplicates.

Serialize save and purge with the same owner row lock. After the usual access and draft-ID checks, compare the existing canonical request fingerprint with a live or trashed tasting or a purged receipt, before resolving a tea or checking today's wheel. Exact match returns the original receipt even after purge. A changed submission gets 409. A new draft retains the current single transaction, owner then active tea lock and atomic inline creation. Represent the service result using receipt values so a deleted result never needs loading. Keep `draft_id` and `id` unchanged. Retain the frontend's exact-payload, owner and local revision checks. Include no dead detail action on replay.

### Bind purge to the confirmed occurrence

Tastings owns a nullable opaque UUID `entry_version` on the tasting. The trash workflow sets a fresh value whenever an active tasting moves to trash, within the row lock and atomic grant revocation. Restore clears it and leaves the result private. Backfill existing trash with distinct values. Keep versions out of history cards, active details and public data. A timestamp or the tasting ID alone cannot reliably identify a deletion occurrence.

Return `entry_version` on each trash row. Continue POSTing `{"ids":[42],"entry_versions":{"42":"<UUID>"}}` to `/api/v1/trash/empty/`. Validate 1–100 positive signed-64-bit integer IDs before deduplication, require exactly the distinct canonical decimal keys, and reject malformed versions with 400 before any write. Under the owner lock, lock matching trashed rows in ascending PK order, ignore absent, active and foreign IDs, and check every owned entry before deleting any. A mismatched version aborts the batch with 409. Insert purged receipts and remove the selected rows and dependent observations in that transaction. Roll back together on failure. Keep the approved dependency from trash to tastings by exposing the receipt operation in tastings services and updating the boundary check precisely. The reverse dependency stays forbidden.

History snapshots paired values once from the complete traversal and submits sequential batches. Preserve 204 on success, halt on failure or changed owner and require a fresh read and confirmation after uncertain results. A legacy ID-only request fails closed. Never fill in missing proof from a fresh read without a new user decision.

### Version every grant write

[Sharing](../../../../backend/tea/features/sharing/views.py) already holds a locked active tasting and rotates share_revision. Return a quoted strong tag for a deterministic JSON representation, including its format version and share revision. Distinguish variants that can differ in bytes. Retain the v1 JSON revision and relative path. Make the current client read the response header and pass it unchanged on POST, PATCH and DELETE. Use the validator from the issue response for a separate opt-in. Prefer the standard condition to adding another proprietary header. See [RFC 9110 section 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) and [RFC 6585 section 3](https://www.rfc-editor.org/rfc/rfc6585.html#section-3).

Authenticate, enforce CSRF and resolve the owner first. Under lock check a specific strong match before consent parsing. Parse legal tag lists with strong comparison, reject a wildcard as insufficient under this contract, reject malformed or ambiguous dual input with 400, use 428 when missing and 412 for no match. A single legacy revision remains an exact v1 comparison with 409 on mismatch. Check even withdrawal of a missing grant. With current proof, repeated issue returns the same link and repeated withdrawal stays private. A stale withdrawal can fail harmlessly. On conflict, recover through the existing read path. Never retry a write with freshly obtained proof automatically. Rotate after issue, consent writes, withdrawal and trash. Keep no-store on every response.

### Correct reads, archival and metadata

- Accounts registers a successful-login handler once via Django startup. Provision idempotently for provider, admin and test logins. Backfill missing identities in a data migration with historical models. Preserve all existing UUIDs. Keep GET and HEAD lookup read-only, with a safe 503 for a missing authenticated identity. Preserve guest CSRF initialization. A global account-creation hook would affect unrelated fixtures.
- Collection locks the owned tea for PATCH in one transaction. Re-evaluate the archive state on the locked row. Set the timestamp only on transition and apply other supplied fields normally. Avoid a stale full-row save. Keep active-only save selection and live history references.
- Build relative Location values from named detail routes on fresh tea and tasting creates. Keep legacy slash behavior. Enable HEAD explicitly in accounts, wheels and config readiness. Use the same permissions, error handling and status as GET. Check OPTIONS and 405 via the gateway. Publish actual PATCH media types per view. See [RFC 5789](https://www.rfc-editor.org/rfc/rfc5789.html#section-3.1).
- Audit every operation and actual response variant with drf-spectacular. Include JSON validation maps, detail errors, statuses, headers, request constraints, public omissions and cookie/CSRF requirements. Correct wheel tree and consent definitions at their serializer owners. Describe alternative version proof in the operation contract with executable combination tests. Preserve development-only readers. Distinguish gateway-generated errors from Django responses.

### Integration and evidence

Extend [HTTP comparison](../../../../testing/backend/http_contract.py) with a reviewed version-specific mapping from the immutable reference and Czech additions. Preserve a runnable old probe. Use separate candidate cases for the new prerequisites and refused old requests. Keep the earlier tests and identities, migrating only assertions and setup for reviewed differences with explicit before/after evidence. Require negative controls for surplus changes. Check inventory, model discovery, new permissions, populated data and rollback alongside wire diffs. Preserve query budgets for historical result reads.

Shared HTTP exposes typed response metadata alongside the existing JSON and empty helpers. Keep header parsing in transport for cohesion. For readability use explicit grant and purge input types owned by the features. Narrow unknown data, keep status and body distinct and preserve predictable cancellation and 204 handling. Limit coupling by leaving draft and consent decisions with tasting and sharing. No new UI. Reuse existing controls, stories and error paths. The installed [typing contract](../../../specs/api-types/spec.md) applies from the first edit. Update the typed callers, tests and both generated outputs in this wave.

### Correct the source before removing exceptions

The [generator](../../../../frontend/verification/openapi/README.md) is in use. The checked-in pair at `e1c6671` includes optional `Choice.cs` and `CardChoice.cs`. A clean checkout at that revision serves neither property. The working snapshot with Czech history fields passed the existing strict API check. Of 41 live cases, 32 validated JSON, five checked empty bodies and four recorded known conflict gaps. A pass here cannot establish the correctness of those four bodies or the readiness of the backend. Pin an integrated source with consistent serializers, generated files and migrations. Compare a clean checkout and the development gateway before counting a run as reproducible. Resolve the mismatch with the Czech owner. Avoid regenerating away intended labels.

| Owner | Contract change and evidence needed to retire the workaround |
| --- | --- |
| Accounts | Preserve required user and csrf. Test null, valid account, missing fields and invalid account independently. Remove the exact `Session.user` translation in `document.mjs` only if both generators and all four controls work unaided. |
| Wheels, tastings and sharing | Describe the recursive root and required revision for private and public projections. Remove the five matching partial coverage entries only when current and pinned reads, detail GET and PATCH and the public result reject bad trees. Retain revision, label completeness, node identity and privacy guards. |
| Sharing and tastings | Type the actual JSON detail for three stale legacy 409s and the changed-draft 409. Replace `knownGaps`, `knownConflict`, bodyless 409 examples and the four live gap expectations together. Stop excluding changedDraft from the published inventory. Require one validator execution on each failure and preserve `Failure(409)`. Test structured 400, 412 and 428 separately. |
| Sharing | Require boolean consent in the request definition, including false. Retire the local refinement only after missing and string inputs fail. Model the alternative legacy header accurately. The normal caller requires If-Match for every write, even if the two individual header fields in the schema are optional. Reject requests with zero or two proofs. |
| Trash | Give entry versions a trash-only row type and a typed UUID map in the purge body. Correct the generic 400 description and retire its partial rule after a malformed entry fails validation. Preserve the 100-item and safe-integer checks before encoding keys. |

Update [service checks](../../../../frontend/verification/architecture/graph/services.mjs), their compile fixtures and the API skill examples for changed request optionality. Preserve a specific negative control for missing proof on the first-party path. In `cases/check.mjs` apply the receipt ID control only to 200 and 201. Use a malformed detail for 409. Do not treat JSON errors as empty successes.

### Carry validators without changing service results

Keep the checked response alias as the service return type. Pass a per-call metadata receiver to the existing shared reader to capture validated status and headers alongside the body. Deliver it only for that request after validation. The outer workflow combines the tag with the exact grant and owner before the next decision. Never use global last-response state. Test two outstanding requests, missing or weak tags, cancellation and all four grant methods. Preserve JSON on DELETE. Keep restore and trash bodyless successes. Explicitly select POST for those commands before removing any empty-object method selector.

### Type and verify the feature boundary

Follow [API types](../../../specs/api-types/spec.md) and [frontend ownership](../../../../frontend/ARCHITECTURE.md#api-contracts). Only `src/features/<feature>/types/` imports `paths` and `components` as types from `@/shared/types/schema`. Keep raw exports private. Use an operation's successful status and media for responses, components for entities and the exact operation parameters and request content for inputs. Check fresh inputs with typed parameters or `satisfies`. Apply `NonNullable` only to a supplied optional container.

Each request returning data lives in the feature's `services/` and declares `Promise<ResponseAlias>` with that same local alias on `api<ResponseAlias>` or the injected reader. Include returned functions and page callbacks. Use `Promise<void>` for empty or deliberately discarded results. Check ignored JSON before discard. Keep handwritten copies, `any`, assertion-based narrowing and direct HTTP calls out of hooks and UI. Preserve independent domain checks before updating local work.

Only `src/shared/http/validation/dispatch.ts` imports the generated validator table in production. Validate once by method, route template, actual status and media, before conversion, without mutation. Preserve HTTP failures separately from invalid successful responses. Keep `NEXT_PUBLIC_API_VALIDATION` strict in development, tests and CI, warn by default in production and off only by explicit choice. All modes preserve parsing, security and domain checks. Never expose raw payloads or credentials in diagnostics.

Use independent valid examples and minimal invalid controls in [the validator suite](../../../../frontend/verification/openapi/cases/examples.mjs). Verify acceptance unchanged, the exact failing field and explicit no-body cases. Add corresponding [real gateway cases](../../../../frontend/verification/api/live/scenarios.mjs). After generation and again at sign-off run `npm run api:test` and strict `npm run api:verify`. Require the exact validator to execute once per JSON response, including documented failures, and none on a 204. Check headers separately. No feature-level validators or hand edits to generated files.

## Risks / Trade-offs

- Earlier purges lack evidence. Protection begins with rows present at migration and subsequent saves. Do not infer past draft IDs from deleted data.
- The compact receipt is retained account data. Document its fields, purpose and erasure. Never expose a list or log payloads.
- Mixed old writers could bypass the checks. Drain them and block unguarded inputs throughout the overlap. Affected old tabs must reload to confirm a purge.

## Migration Plan

1. Rehearse on a copy with live, trashed and shared data, historical wheels and pending submissions. Check old and new HTTP transcripts independently.
2. Coordinate one migration chain after the current tip. Pause writes, back up, migrate and backfill, verify identities, trash versions, grant state and model discovery, then switch server and client together.
3. Reopen writes only after the negative controls pass. Roll back to a build carrying the protections, retaining new columns and receipts. If unavailable, keep affected writes closed and roll forward. Restoring old application code cannot undo a committed purge.
