# Design

## Context

See [motivation](proposal.md#why), [transition rules](specs/application-platform/spec.md) and [confirmed deletion](specs/tasting-history/spec.md). This change follows the [verified v2 browser](../2026-12-27-drive-api-workflows-with-hypermedia/design.md). The [development gateway](../../../../gateway.conf), [production ingress](../../../../deployment/gateway/nginx.conf.template), [historical comparisons](../../../../testing/backend/http_contract.py) and [schema generator](../../../../frontend/verification/openapi/document.mjs) have distinct reasons to reference v1. A blanket replacement would risk the private probe and historical evidence.

## Goals / Non-Goals

Conclude the migration with one supported product protocol, working bookmarks and durable retry protection. Preserve user data, browser storage, authentication and operational access. Supply a rehearsed cutover and recovery procedure. No live release, outreach or destructive database change is authorized by this plan.

## Decisions

### Separate the browser switch from route removal

Use two independently identifiable candidates. Candidate A serves both protected versions with the v2 browser selected and the verified v1 browser available for rollback. Candidate B removes v1 product handlers, aliases, legacy header support and the browser selection switch. Keep a versioned recovery bundle of A. The split supports testing removal without depending on an irreversible deployment.

Review the first-party browser, pending local submissions, open tabs, generated consumers, scripts, browser journeys, deployment probes, public bookmarks and any documented external consumers. Map each old operation to the [operation table](../2026-12-27-model-v2-api-resources/design.md) with an owner, evidence and disposition. Require a release owner to record the supported client update interval, its basis and observation dates before switching. Aim for one ordinary update cycle. Avoid an arbitrary calendar cutoff. Unknown update cadence, unobserved deployments or unsupported assumptions about external usage block removal.

In a deployed environment, use aggregate version, operation class, status class and interval counts only. Keep rate budgets, redaction and no-store throughout. Do not retain IP addresses, tokens, cookies, paths, request bodies or user identifiers. Verify collection works with synthetic traffic and distinguish known tests from real calls. Unknown usage cannot be classified away. If no version has ever been distributed, record evidence of that separately and use the controlled consumer inventory and candidate runs. A local rehearsal alone cannot establish production inactivity.

| Gate for the final candidate | Required evidence |
| --- | --- |
| Consumers | Every supported consumer mapped and migrated, obligations met, no unresolved external dependency |
| Browser | Same build passes relocation, zero v1 product calls in the v2 suite, successful old-tab reload and cross-version retry |
| Observation | Verified coverage of the planned interval and no unexplained or dependent v1 product calls, or verified absence of prior distribution |
| Data | Protected replay, withdrawal and purge after migration and rollback on populated data |
| Release | Tested recovery bundle, named decision owner and explicit record of each result for the actual environment |

Any missing result keeps A available. Reassess after fixing the gap. If a release has external consumers, document its migration window and communication requirements in the release plan before removal.

### Remove only the product surface

Retire all 22 old product methods including public token resolution on the v1 API. Reject retired paths and slash variants with 404 and no redirect at the edge and application. A 3xx could replay a write with incompatible semantics. Prevent frontend fallback HTML and disable legacy proof parsing. Treat wave 1's legacy revision cases as compatibility checks scoped to supported v1 and its historical fixture. Keep missing or stale If-Match denial and reject X-Share-Revision on v2.

Preserve internal `/api/v1/ready/` and development `/api/v1/schema/`, `/api/v1/swagger/` and `/api/v1/redoc/` under current access rules. These operational locations do not imply any supported v1 product route. Verify production concealment, admin, provider paths and callback routing separately. Preserve browser `/share/{token}` and `/tastings/{id}`. Public visits still use one anonymous v2 read.

Remove production v1 calls, validators and selection code together. Keep the generated input endpoint and regenerate only active operations. Preserve the immutable pre-migration probe and a separate reviewed dual-version run. Require a fixture for denied v1 requests and fail on unexpected new aliases or weakening of strict matching. Keep v1-only 204 move and legacy revision examples in historical cases. Active moves require a 200 state and ETag, v2 withdrawal returns current sharing state and 204 is reserved here for logout and successful purge.

### Recover old work

An old client gets a clear failed operation on retired routes. Preserve the existing failure path and local data. After reload, re-establish identity, rediscover the target and let the owner explicitly retry the exact pending submission. Verify the original receipt even after protected purge. A rejected or unknown batch needs a complete fresh review and confirmation. Never transform or automatically forward a pending grant, edit or destructive request. Clear obsolete in-memory actions on owner changes.

### Authentication and ownership

Richardson Level 3 describes the navigable product protocol. Server-side session state remains a separate architectural decision. Preserve Django sessions, origin checks, CSRF, revocation and existing provider behavior. A stateless redesign would need its own requirements for expiry, revocation, storage and migration. Changing credential format alone would not demonstrate stateless interactions.

One integrator owns routing, the version inventory, gateway, generated pair and build selection. Use explicit feature-owned aliases, narrow unknown failures and remove dead branches for readability. Keep statuses and cancellation predictable, group cleanup with the owning service for cohesion and keep storage independent of API navigation for low coupling. Use current design-system components and production stories throughout.

### Keep verification working after removal

Candidate A retains the combined OpenAPI document, generated pair and all live cases. Save its source, input fingerprint and strict evidence before testing B. For B remove v1 product keys from the served paths, generated declarations, private validator table, active feature aliases and examples. Keep `/api/v1/ready/` with real 200 and 503 cases and the existing schema input URL. Update allowed paths in the generator and architecture rules. Test that the retained probe cannot authorize a removed product path.

The [architecture fixtures](../../../../frontend/verification/architecture/checks/services.test.mjs) compile examples from the API skill and currently name v1 paths, a revision header and bodyless moves. Migrate active examples, skill guidance, tests, service signatures and command documentation together. Require compile failures for retired aliases even if the surviving operation has identical data. Keep evidence for the old build in historical verification only.

Retain a separate denial inventory covering each removed method. Assert absent schema and validator keys, no matching active operation, actual HTTP 404, no redirect and unchanged data. Use the isolated gateway for direct negative probes. Never register fake v1 success or error schemas to make these probes pass. Verify the supported operations independently via strict shared HTTP. Confirm each recovered release uses its own matching pair.

### Type and verify surviving v2 operations

Apply [API types](../../../specs/api-types/spec.md) and [frontend ownership](../../../../frontend/ARCHITECTURE.md#api-contracts). Only the consumer's `types/` imports `paths` and `components` as types. Select the operation's exact success status and media. Check path, query, header and body inputs before dispatch. In `services/` use `Promise<ResponseAlias>` and the same alias on `api<ResponseAlias>` or its injected reader, including page callbacks. Use `Promise<void>` for commands exposing no data. Convert after validation and keep application guards independent.

Only `src/shared/http/validation/dispatch.ts` accesses the private validator table in production. Preserve strict, warn and explicit off behavior, HTTP failures and redacted diagnostics. Pair [independent examples](../../../../frontend/verification/openapi/cases/examples.mjs) and minimal invalid controls with [real requests](../../../../frontend/verification/api/live/scenarios.mjs). After generation and again at sign-off run `npm run api:test` and strict `npm run api:verify`. Check each JSON body exactly once, including errors and discarded data. Verify headers and bodyless cases separately.

## Risks / Trade-offs

- A dormant tab may return after observation → rehearse a rejected write, reload and explicit retry with preserved local data.
- A wrong route pattern can expose internal endpoints → test reserved and unknown paths through both ingress configurations and directly against Django.
- A rollback to old unguarded code could undo safeguards → require the exact protected recovery artifact and preserve additive schema and receipt records.

## Migration Plan

1. Rehearse A, switch the browser on reload and verify all current consumers. Record the evidence for the intended environment. Keep the deployment decision separate from implementation.
2. Once every gate passes, verify B with the same populated data, production-like gateway and full inventory. Review the delta against integrated waves 1–4, including every scenario of the guarded purge.
3. Rehearse restoring A without restoring a stale database. Test work created by B, public revocation, pending and purged drafts, CSRF and invalidated versions. Select corrected v1 on reload only if required. Repeat the gates before a later cutover.
