# Design

## Context

See [the proposal](proposal.md#why) and [HTTP requirements](specs/api-http/spec.md). [Production Nginx](../../../../deployment/gateway/nginx.conf.template), [development routing](../../../../gateway.conf), [cache middleware](../../../../backend/config/private_cache.py) and [browser transport](../../../../frontend/src/shared/http/client.ts) all identify v1 by path. The current schema and HTTP comparison also pin the historical inventory. A URL prefix alone would miss several protections.

## Goals / Non-Goals

Provide a repeatable HTTP boundary before adding write operations. Use the actual current and pinned wheel responses for the first integration test. Defer resource transitions and hypermedia controls. Keep the existing browser on corrected v1, retain same-origin Django sessions and CSRF, and preserve provider URLs, admin and internal probes.

## Decisions

### Version selection and safety

Use explicit version paths to isolate incompatible status and payload contracts. Header-only version selection would complicate the existing route-based safeguards. Keep `/api/v1/ready/` internal and `/api/v1/schema/`, Swagger and ReDoc development-only. The development schema is a combined document with version-qualified operation IDs for v2 and stable v1 names. Use distinct component names only for genuinely different shapes. Preserve the existing schema input location for [generation](../../../../frontend/verification/openapi/document.mjs).

Extend both gateways and policy tests before registering v2 routes. Allow only the supported versions, deny reserved paths before general dispatch, check unknown versions cannot fall through as successful HTML, and share existing rate-limit buckets across versions. Include the same redaction for session, private paths, public URLs and query values. Verify read and error cache headers through the full middleware chain. Keep no-store on wheel reads for current publication and historical translation correctness. Public, authenticated and private errors remain non-cacheable even with validators.

### HTTP conventions

Use version-specific DRF views and error rendering, with the same wheel projection and query owner. Avoid global exception or renderer changes that alter v1, admin or provider responses. Handle unmatched v2 paths and API-generated errors outside DRF at the version boundary. Preserve Allow, Vary and retry metadata as applicable. Emit `Vary: Accept` for negotiated representations alongside existing cookie variance.

| Contract | Decision and verification |
| --- | --- |
| [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) | 200 for reads, representation updates and exact replay, 201 with relative Location on primary creates, 204 with no body on empty successes. Test HEAD parity and 405 with Allow. |
| [PATCH](https://www.rfc-editor.org/rfc/rfc5789.html) | Document the accepted application/json partial object per operation. Omission preserves a value. Null clears only nullable fields. Apply atomically. Advertise Accept-Patch. Do not label group corrections as JSON Merge Patch. |
| [Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html) | Stable types such as `urn:tea-taster:problem:invalid-input` and `urn:tea-taster:problem:draft-conflict`. Use an optional `errors` array of safe field pointers and codes. Omit instance and raw request data. Use generic 500 details and identical unavailable public failures. |
| [Preconditions](https://www.rfc-editor.org/rfc/rfc6585.html#section-3) | Follow the specific strong tag policy from wave 1. Reserve 409 for business conflicts. Evaluate permissions, lock, compare, then mutate. Never accept X-Share-Revision on v2. |
| [Web linking](https://www.rfc-editor.org/rfc/rfc8288.html) | Emit Link headers with registered next and prev relations, server-built relative targets and preserved filters. Forward-only lists omit prev. Never put tokens or cursors into logs. |

The wheel read pair exercises status, caching, debugging access and problem rendering. Verify future write and page rules with isolated contract fixtures until the real operations exist. Put parsing and response construction under the owning adapter. Extract shared technical code only for actual consumers. Keep authorization, queries and transaction decisions in their current features.

### Callers and verification

Keep the existing relative v1 helper usable. Add a version-explicit shared HTTP path for v2. For readability separate data, empty and failed responses. For predictability select validators using actual versioned path, method, status and media type and preserve network and cancellation semantics. Parse envelopes from unknown and keep status available on transport failures. For cohesion keep CSRF, header handling and response validation in shared HTTP. For low coupling put schema-derived aliases and explicitly typed request functions at the owning feature boundary. Preserve the seven-file rule, generated outputs and independent domain checks. Use no runtime schema fetch or dynamic compilation.

Check both supported versions from a single candidate gateway. Extend the HTTP harness by matching the original operation set against reviewed v1 changes, then requiring an exact independently enumerated v2 set. Keep withheld operations absent. Test real wheel versions and all error cases. A green generated pair cannot certify the gateway.

### Change the version checks before publishing v2

The existing [response inventory](../../../../frontend/verification/openapi/inventory.mjs) and [service rule](../../../../frontend/verification/architecture/graph/services.mjs) only admit v1 paths. The shared client prepends v1, the [live plan](../../../../frontend/verification/api/coverage.mjs) prefixes relative routes and assumes JSON, and the live collector strips a fixed prefix. Replace these assumptions with explicitly supported full templates, method, status and actual media. Keep the development fetch at `/api/v1/schema/?format=json` and require one combined pair. Review each v1 compatibility rule independently. Never extend a gap by version wildcard.

Use the same checked `api` and `sendRequest` entry points with explicit version selection. Preserve v1 defaults until browser migration. Verify architecture enforcement for direct, renamed, injected, nested and page readers. Keep negative controls for an unsupported version, a handwritten response, an alias from a different operation and an error media type used as a success. The alias checker cannot distinguish every structurally equal response. Verify method and URL separately in service tests.

For wheels, derive separate current and pinned 200 aliases, including the numeric path parameter, for each version used. Tasting owns pinned lookup. Shell only needs the current wheel. Prove literal current beats the ID template, reject an invalid root and test a missing version with a real `application/problem+json` error. Keep errors outside the success alias. Do not fabricate page, write or error cases for operations that are still absent.

Handle HEAD explicitly. Audit allowed methods, GET-equivalent headers, absent wire body and OPTIONS metadata through the gateway. If HEAD is published as an operation, support that exact bodyless method in the inventory, examples, dispatch and live checks without allowing empty GET or error schemas. Preserve response header checks separately from body validators.

### Type and verify current and pinned wheels

Apply [API types](../../../specs/api-types/spec.md) and [frontend ownership](../../../../frontend/ARCHITECTURE.md#api-contracts). Only the consumer's `types/` imports `paths` and `components` as types. Select the operation's exact success status and media. Check path, query, header and body inputs before dispatch. In `services/` use `Promise<ResponseAlias>` and the same alias on `api<ResponseAlias>` or its injected reader, including page callbacks. Use `Promise<void>` for commands exposing no data. Convert after validation and keep application guards independent.

Only `src/shared/http/validation/dispatch.ts` accesses the private validator table in production. Preserve strict, warn and explicit off behavior, HTTP failures and redacted diagnostics. Pair [independent examples](../../../../frontend/verification/openapi/cases/examples.mjs) and minimal invalid controls with [real requests](../../../../frontend/verification/api/live/scenarios.mjs). After generation and again at sign-off run `npm run api:test` and strict `npm run api:verify`. Check each JSON body exactly once, including errors and discarded data. Verify headers and bodyless cases separately.

## Risks / Trade-offs

- A catch-all v2 renderer could change v1 errors. Exercise v1, unknown v2, admin and OAuth errors side by side.
- A second API prefix could bypass a rate limit. Test mixed-version traffic under one synthetic client with independent workload classes.
- An empty or partial schema can generate apparently valid files. Verify inventory and negative fixtures with the strict check.

## Migration Plan

Deploy protections and schema support before enabling v2 wheel routes on a candidate. Verify both versions, cache behavior and a v1 browser session. Keep the old client selected. Revert by disabling the v2 route group and restoring the matching schema and generated outputs. No database or live infrastructure change is required.
