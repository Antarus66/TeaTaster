# Design

## Context

See [motivation](proposal.md#why), [control requirements](specs/api-hypermedia/spec.md) and [the v2 operation map](../2026-12-27-model-v2-api-resources/design.md). Current [review](../../../../frontend/src/features/review/services/tastings.ts), [history](../../../../frontend/src/features/history/services/historyService.ts), [save](../../../../frontend/src/features/tasting/services/saveTasting.ts) and [grant](../../../../frontend/src/features/sharing/services/grants.ts) callers build paths. [Public review](../../../../frontend/src/pages/_app.tsx) deliberately skips the session shell.

## Goals / Non-Goals

Target [Richardson Level 3](https://martinfowler.com/articles/richardsonMaturityModel.html) with server-directed links and application transitions that the browser actually consumes. Preserve stable bookmarks, domain data and UI behavior. [Hypertext-driven navigation](https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven) still requires a shared media vocabulary. This does not certify every [REST constraint](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm). Keep Django sessions and CSRF. Do not redesign authentication, render arbitrary remote forms or introduce a general SDK.

## Decisions

### Representation

Negotiate `Accept: application/vnd.tea-taster+json` alongside existing JSON. Keep application/json as the default. Use a project media type to document actionable controls and retain the present request formats. Link headers alone do not describe the required form fields. Keep RFC 9457 errors and 204 unchanged. Add both successes to OpenAPI, including response metadata. Emit Vary on Accept plus existing cookie variance, keep no-store and compare strong tags within the requested variant.

Use an envelope with `data` containing the equivalent JSON value, `_links` for named safe navigation and `_actions` for named forms. Use `_items` keyed by canonical record ID for row controls so arrays and page objects stay intact. Omit row controls on non-list results. Public review is terminal with empty control collections, no self URL and only the permitted data. No actions in problem bodies. The private sharing representation, for example, offers the following action before issue.

```json
{
  "data": {"enabled": false, "include_notes": false, "path": null},
  "_links": {"self": {"href": "/api/v2/tastings/42/sharing/"}},
  "_actions": {
    "enable-sharing": {
      "href": "/api/v2/tastings/42/sharing/",
      "method": "PATCH",
      "type": "application/json",
      "input": "sharing-enabled",
      "values": {"enabled": true},
      "requires": ["csrf", "if-match"],
      "validator": "self"
    }
  }
}
```

Define relations as media-type members. Each action specifies method, target, request media type or no body, named input schema, fixed values and required proofs. Bind each input to its declared OpenAPI request shape and permitted fields. The browser supplies editable fields only. A `self` validator means the ETag header of this exact response. A control on another target carries that target's quoted tag derived from the same observation. This avoids embedding the response's own computed tag in its body. Row action tags must equal the corresponding target GET tag for the selected variant. Use the same policy and deterministic representation builder for both. Do not embed reciprocal tags that would create a cycle.

### Discovery and transitions

The only fixed product entry points are GET `/api/v2/session/` and the isolated GET `/api/v2/public/tastings/{token}/` for a `/share/{token}` bookmark. Encode the token as one segment. Keep browser paths independent. Use a documented subset of URI templates for path variables and optional query parameters, typed primitives only. Keep page continuation URLs opaque. Match next and prev links to the HTTP Link values.

| Source | Available relations and effects |
| --- | --- |
| Guest session | current-wheel, wheel by published ID and configured sign-in forms. Send the existing allowed next value and CSRF via provider POST. |
| Owner session | wheel links, tea-types, teas by archive scope, timeline by known filters, tasting by ID for deep links, trash, create-tea, save-tasting and sign-out. |
| Wheels and types | self and applicable version links. No product mutations. |
| Tea page and detail | self, next when present, item detail, edit-tea and either archive or reactivate with current proof. Eligible selection stays restricted to active teas. |
| Timeline and receipt | next and prev where present, active record links and review for an available receipt only. Never imply a purged receipt has a detail. |
| Active detail | self, pinned wheel, edit-metadata, sharing, state and move-to-trash with target proof. Preserve existing confirmation. |
| State and trash | move-to-trash or restore according to state, review only while active, restore per trash row and purge for a nonempty bin. A complete traversal and user confirmation are still required. |
| Sharing | enable-sharing while private, change-note-consent and disable-sharing while enabled. Use the returned browser path for copying. Enabling never grants note consent. |

Generate links through named routes at the owning adapter. The route composition layer supplies cross-feature navigation without a domain import from tastings to sharing or trash. Load state versions with the existing queries and require bounded query counts. Never use a supplied control as authorization. Recheck all server policies on direct requests. Avoid writing during discovery, including recovery from a stale ETag.

### Client trust and ownership

Shared HTTP selects the negotiated variant, parses from unknown, checks operation and response validators and exposes typed read and submit helpers. Require a single understood control for the requested purpose. Reject noncanonical paths, credentials, fragments, ambiguous parameters, wrong methods or input types, wrong resource IDs, mismatched origins and unregistered targets before attaching credentials or CSRF. Reject product redirects. Keep the existing provider form as a separate narrowly allowlisted navigation with normal OAuth redirects. Ignore unrecognized optional relations. Never execute server code or follow all links automatically.

Let the private dispatcher check the generated method, template, status and media table. Select the destination exclusively from the control. Keep the stable relation-to-operation contract separate from routing. Verify dispatch before feature migration. Use explicit response aliases in feature types and typed service promises. Use named relations for readability, distinct failure and empty results for predictability, one owner for each workflow for cohesion and the shared transport boundary for low coupling. Keep seven-file limits and existing import directions. Reuse design-system controls and already rendered stories. No changes to gesture, copy, layout or user choice.

Bind controls to the current session generation and selected record. Invalidate them on account change and ignore stale responses. Preserve existing cancellation, conflict and recovery flows, sign-in destinations and logout cleanup. Keep the exact pending submission, draft ID, account and revision in existing storage. Keep controls, CSRF, ETags and navigation out of that storage. Recover the owner through session entry before an explicit retry. Validate receipts before acknowledgement. For confirmation over several pages freeze the reviewed versions, ensure a consistent purge target and stop on any uncertain batch. Keep public review independent of the private client context.

### Proof of discovery

In a disposable test schema register two allowed route templates for one action contract with distinct operation IDs and the same request and response rules. Generate that fixture once and build the client once. Switch only the server's advertised target and disable the earlier route in the second run. Compare build digests and request traces, including strict rejection of a malformed success at the moved path. Also test a changed continuation and a missing action. Keep alternate paths out of production. This demonstrates navigation within the supported vocabulary. A completely new operation or unregistered template requires an updated contract.

### Keep the negotiated envelope typed end to end

Describe each envelope with its operation's data schema, typed navigation, row controls, allowed input forms and required proof fields. Declare dynamic maps with constrained values. Avoid unrestricted objects. Extend the [service rule](../../../../frontend/verification/architecture/graph/services.mjs) to admit only the published success media for the selected operation, including `application/vnd.tea-taster+json`. Preserve ordinary JSON and reject problem documents as success aliases. A caller requiring the vendor format must also reject a plain JSON success before extraction, even if the actual media has its own passing validator. Update compile cases for missing controls, wrong media, incorrect action input and an alias for just the inner data.

Use the complete negotiated success alias for both the feature request and its return. Keep envelope extraction, page aggregation and application conversion outside that function. Save accepts both receipt statuses. Request bodies still use the published application/json shape. Validate the offered relation, fixed values, editable fields, target identity and input against the feature's typed operation before dispatch. The effective URL must come from the server. Keep the existing reader signature recognizable to the architecture check or extend the check and its negative fixtures before adding a new reader.

Resolve allowed target templates inside the private dispatcher through a narrow operation lookup. Return only the match decision to shared HTTP. Keep the generated table private, including in off mode. Credential and redirect protections, origin and target checks, CSRF, preconditions, privacy and draft guards always run. No warning setting authorizes dispatch to an untrusted target.

Pair each plain JSON fixture with an independently authored envelope and a minimal invalid control. Exercise both through the actual endpoint, verify Accept, Content-Type, Vary and correct ETag source, and distinguish body failures from unsafe but schema-valid controls. For negotiated receipts assert the invalid ID at `/data/id`. Use an isolated generated fixture pair for the relocation proof. The production pair and its strict evidence must still come from the unmodified candidate schema.

### Type and verify negotiated envelopes

Apply [API types](../../../specs/api-types/spec.md) and [frontend ownership](../../../../frontend/ARCHITECTURE.md#api-contracts). Only the consumer's `types/` imports `paths` and `components` as types. Select the operation's exact success status and media. Check path, query, header and body inputs before dispatch. In `services/` use `Promise<ResponseAlias>` and the same alias on `api<ResponseAlias>` or its injected reader, including page callbacks. Use `Promise<void>` for commands exposing no data. Convert after validation and keep application guards independent.

Only `src/shared/http/validation/dispatch.ts` accesses the private validator table in production. Preserve strict, warn and explicit off behavior, HTTP failures and redacted diagnostics. Pair [independent examples](../../../../frontend/verification/openapi/cases/examples.mjs) and minimal invalid controls with [real requests](../../../../frontend/verification/api/live/scenarios.mjs). After generation and again at sign-off run `npm run api:test` and strict `npm run api:verify`. Check each JSON body exactly once, including errors and discarded data. Verify headers and bodyless cases separately.

## Risks / Trade-offs

- Added metadata and calls → use the existing session bootstrap, inline row controls, bounded pages and fixed query budgets. Verify public review still performs one product read.
- Mixed versions or a stale tab → choose the API mode once per session load, discard invalid controls and never fall back to v1 for a failed operation.
- Unexpected target or stale authority → require negative tests at transport and server boundaries, including a valid same-origin URL for the wrong record.

## Migration Plan

Publish and verify the media contract on the dual server. Complete shared transport tests, then migrate feature adapters and integrate the shell. Select the new client for the isolated candidate. Compare v1 and v2 journeys and verify zero v1 product traffic in v2 mode. Roll back by selecting the corrected browser on reload with existing stored drafts untouched. Keep corrected v1 available until the [retirement checks](../2026-12-27-retire-v1-product-api/proposal.md) pass.
