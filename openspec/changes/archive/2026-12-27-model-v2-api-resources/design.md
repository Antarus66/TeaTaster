# Design

## Context

See [motivation](proposal.md#why), [resource behavior](specs/api-resources/spec.md), [HTTP rules](../2026-12-27-establish-v2-http-contract/design.md) and [the v1 safeguards](../2026-12-27-fix-v1-api-contracts/design.md). The feature URL modules split terminal routes by owner. The current [tasting writer](../../../../backend/tea/features/tastings/services.py) already serializes by owner and the [trash workflow](../../../../backend/tea/features/tastings/trash/services.py) owns grant revocation.

## Goals / Non-Goals

Provide a complete Richardson Level 2 resource API, including state and concurrency. Keep both versions usable with one database and one set of business decisions. The default browser stays on corrected v1. Preserve all screens, provider flows, historical data and storage formats. Hypermedia and retirement follow separately.

## Decisions

### Complete operation map

Paths are relative to `/api/v1/` and `/api/v2/` respectively. Count explicit product methods once, excluding HEAD and OPTIONS. The 22 existing operations become 20. The two wheel reads already exist in v2. Internal readiness is the separate 23rd v1 operation in the wider inventory.

| v1 | v2 | Successful v2 result |
| --- | --- | --- |
| GET session/ | GET session/ | 200 existing user or null plus CSRF |
| POST logout/ | DELETE session/ | 204 |
| GET wheels/current/ | GET wheels/current/ | 200 published tree |
| GET wheels/{id}/ | GET wheels/{id}/ | 200 pinned tree |
| GET tea-types/ | GET tea-types/ | 200 ordered array |
| GET, POST teas/ | GET, POST teas/ | 200 page or 201 tea with Location |
| GET, PATCH teas/{id}/ | GET, PATCH teas/{id}/ | 200 tea with ETag |
| GET, POST tastings/ | GET, POST tastings/ | 200 timeline or 201 receipt with Location, 200 replay |
| GET, PATCH tastings/{id}/ | GET, PATCH tastings/{id}/ | 200 active result with ETag |
| POST tastings/{id}/trash/ and restore/ | GET, PATCH tastings/{id}/state/ | 200 state with ETag |
| GET, POST, PATCH, DELETE tastings/{id}/share/ | GET, PATCH tastings/{id}/sharing/ | 200 grant state with ETag |
| GET public/tastings/{token}/ | GET public/tastings/{token}/ | 200 allowlisted public result |
| GET trash/ | GET trash/ | 200 owner page including entry versions |
| POST trash/empty/ | POST trash/purges/ | 204 completed synchronous batch |

Retain the provider POSTs and callbacks under `/accounts/`, admin, private `/api/v1/ready/` and DEBUG readers. Use existing browser routes including `/share/{token}`. Use an offered provider form for sign-in. Session DELETE requires a signed-in caller and CSRF. Guest session bootstrap remains a safe read.

### Preserve resource semantics

- Reuse the tea input fields including `archive` on PATCH. Active and archived reads use `archived` and signed `cursor`. Both tea and trash pages keep `{results, next}` with the opaque cursor or null and expose the matching Link. Scope cursor validation to owner, versioned route and filters. Keep timeline `{aromas, total, results}` with page links and unchanged name, producer, type, rating, aroma, start, end, zone and page semantics.
- Reuse the exact original submission body. Keep `{id, draft_id}` for success or replay through either version. Never add link or transport data to the fingerprint. The owner-scoped receipt covers purges protected by wave 1. Keep classification of unavailable tea, changed draft and invalid corrections explicit. Allow rating, notes and identified group measurements only. Retain the immutable observation order, selections and wheel version.
- Treat trash as reversible state. A DELETE on active detail would obscure restoration. Set `{"state":"trashed"}` or `{"state":"active"}` on a separate resource. Keep status distinct from a trash entry's occurrence. A repeated target with current proof preserves both. Permanent purge accepts the same `{"ids":[42],"entry_versions":{"42":"<UUID>"}}` and pre-deduplication limits as corrected v1. Synchronous POST makes the bounded payload explicit without relying on a DELETE body or requiring a background job.
- Represent sharing independently, including while disabled. Return `enabled`, `include_notes` and the existing relative public path or null. PATCH accepts exactly one of `{"enabled":true}`, `{"enabled":false}` or a boolean `include_notes`. Check the condition before decoding consent. Access and CSRF precede either. Reject legacy proof on v2. Preserve anonymous public reads even with a session cookie. No grant, private IDs, management URL or token echo in the public body.

### Concurrency and ownership

Keep named routes, input validation, status mapping and rendering in feature adapters. Shared domain operations accept validated values or deferred readers where proof must precede validation. Keep one Django app. Maintain the dependency direction from trash to sharing to tastings to collection and wheels. Account operations remain independent. Check the dependency inventory before wiring each adapter.

Compute strong tags from the target identity, negotiated representation and deterministic output plus the relevant generation. Distinguish variants and ensure compression or intermediary rewriting cannot silently weaken protected tags. Compare the selected representation under lock, apply the change and materialize the result in that transaction. Never reuse a parent or page tag for a different target. A detail edit uses the validator observed when the user saw the data. A list action must carry the equivalent target proof from that row's snapshot. A late fetch cannot silently reauthorize an earlier decision.

- Collection locks the owned tea and reads its current type. Tastings owns a persistent opaque lifecycle generation on each tasting, initialized for existing rows and replaced on actual transitions by either version. Include it in detail and state validators so a restore cannot revive stale proof. Sharing uses the existing grant generation. Row versions for purge remain separate.
- Keep owner then tasting rows in ascending ID order for purge and owner then tea for save. For corrections lock the owned active tasting before reading dependent tea and type values under lock. Serialize group updates through the parent. Never acquire the owner lock after a dependent lock. Use the same move, correction, grant, receipt and save operations for both versions. Verify historical wheel immutability and include changes to rendered related fields in validator tests.
- A v1 operation finishing first invalidates affected v2 proofs. Legacy v1 edits that lack a precondition remain possible during overlap. Do not claim that protection extends to an old unconditional client. Limit overlap and remove v1 writers in wave 5.

### Contract consumers

Publish a combined schema after verifying the route matrix. Reuse shared validation and transport. Keep feature type aliases explicit for readable requests and narrow unknown failures. Preserve predictable status-specific responses, keep each adapter's cases together and avoid dependencies between features through generated internals. Update the generated pair together. Use existing design-system controls and deterministic stories. No visible change or new browser dependency on v2 yet.

### Check each operation before browser adoption

Use the operation table as an independent list of live requests. Fix DRF serializer fields, request and response splits, partial updates, status-to-serializer mappings and header annotations at the owning view. Keep the body on each successful state update. Compare checked path, query, header and body inputs before URL encoding. Aggregate or convert only after every typed call succeeds.

| Feature | Binding and independent control |
| --- | --- |
| account | GET session includes required nullable user and CSRF. DELETE has no JSON body. Reject a missing user field and a body on 204. |
| tea-collection | Types are an array. Tea lists are cursor pages. Use operation-specific create and PATCH inputs with the observed validator and preserve omitted year. Validate returned tea JSON even on discard. |
| tasting | Check current and pinned wheel, tea selection, owner and exact stored payload. Derive SaveBody and ReceiptResponse from POST with 200 and 201. A wrong draft UUID must fail the domain check even if the generated validator accepts it. |
| history | Keep typed numeric filters distinct from form strings. Verify timeline totals, choices, signed cursor pages and version pairs. Restore returns a 200 state, purge an empty 204. Reject duplicate IDs, unsafe integers and repeated cursors. |
| review | Give metadata PATCH and state PATCH separate inputs, response aliases and target proofs. Reject observation edits, cross-target proof and stale 412. |
| sharing | Keep public and owner aliases distinct. Narrow the two exclusive PATCH forms. Reject mixed input, string consent and unexpected public identifiers. Validate the returned state on withdrawal. |
| shell | Verify current wheel identity and translated labels via the shell's own alias. Keep pinned reads in tasting. |

Keep v1 move and restore services typed as void. V2 services that expose the returned state declare a state response promise. A deliberate discard still checks the 200 body. Keep v1 and v2 adapters separate while the browser defaults to v1. Use real responses for all new operations even before switching the UI.

### Type and verify state updates and receipts

Apply [API types](../../../specs/api-types/spec.md) and [frontend ownership](../../../../frontend/ARCHITECTURE.md#api-contracts). Only the consumer's `types/` imports `paths` and `components` as types. Select the operation's exact success status and media. Check path, query, header and body inputs before dispatch. In `services/` use `Promise<ResponseAlias>` and the same alias on `api<ResponseAlias>` or its injected reader, including page callbacks. Use `Promise<void>` for commands exposing no data. Convert after validation and keep application guards independent.

Only `src/shared/http/validation/dispatch.ts` accesses the private validator table in production. Preserve strict, warn and explicit off behavior, HTTP failures and redacted diagnostics. Pair [independent examples](../../../../frontend/verification/openapi/cases/examples.mjs) and minimal invalid controls with [real requests](../../../../frontend/verification/api/live/scenarios.mjs). After generation and again at sign-off run `npm run api:test` and strict `npm run api:verify`. Check each JSON body exactly once, including errors and discarded data. Verify headers and bodyless cases separately.

## Risks / Trade-offs

- Cross-version races → run independent connections against PostgreSQL for competing writers, restore cycles, inline saves and purge. Test both commit orders and rollback.
- A live reference or formatted response can invalidate a tag → compare actual GET representations and header bytes through both gateways, with fixed query budgets and no per-row lookups.
- Two adapters can drift → require a reviewed comparison for every row in the table and every intentional status or payload difference.

## Migration Plan

1. Integrate the reviewed matrix and protections first. Apply the additive lifecycle migration with a populated rehearsal and verify all writers advance it before exposing state routes.
2. Enable the v2 operations in the isolated stack. Verify corrected v1 against the same records, real HTTP contract checks and the unchanged browser.
3. On failure disable the new routes, revert the schema and generated pair together and keep the corrected v1 service, shared protections and added data. Invalidate stale versions before re-enabling a writer after a rollback.
