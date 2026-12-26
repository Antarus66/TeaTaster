# Design

## Context

See [the proposal](proposal.md#why). [Django routing](../../../../backend/config/urls.py) exposes the schema only under DEBUG. [Settings](../../../../backend/config/settings.py) enable separate request components. A local GET to `http://127.0.0.1:8080/api/v1/schema/?format=json` with `Accept: application/vnd.oai.openapi+json` returned HTTP 200, OpenAPI 3.0.3, 16 paths, 23 operations and 31 schemas during planning. These counts describe the observed checkout, including ongoing Czech work. They are not validation constants.

[The frontend transport](../../../../frontend/src/shared/http/client.ts) takes a relative path, adds `/api/v1/`, infers GET or POST from the body and handles CSRF, revision headers, 204 and errors. Its generic result and `unknown` body let a caller promise the wrong shape. [The backend reference](../../../../testing/backend/compatibility.md) protects historical compatibility. Its original schema predates the optional Czech choice fields and updated wheel examples already present on the local endpoint.

The document currently contains 24 JSON response definitions, four 204s and three sharing 409s described as bodyless. A planning probe compiled the JSON cases in memory with the installed Ajv 6 and format checks disabled. A real guest session failed until the nullable account was handled explicitly. A synthetic wheel with a numeric root passed the unrefined schema. The wheel request returned 500 and readiness returned 503 during that probe. Treat it as feasibility evidence only. Recheck real responses on a healthy candidate with the pinned validator.

## Goals / Non-Goals

- Trace a service return type and the corresponding runtime validator to one operation. Check generated freshness, TypeScript compatibility and actual responses independently.
- Keep generation explicit. A checkout must remain usable with Django stopped.
- Keep domain rules at their existing owners. Preserve serialized drafts, requests, errors, presentation, fonts, translations and shared component contracts.
- Keep the existing HTTP library. Exclude an SDK, a second contract snapshot, generic request validation, backend contract edits and production documentation routes. The existing `frontend/aroma-schema.json` has a different purpose and stays untouched.

## Decisions

### 1. Generate types and validators from one document

Use a Node 24 ESM script under `frontend/verification/openapi/`. Pin [openapi-typescript](https://openapi-ts.dev/node), Ajv 8 and a [compatible ajv-formats](https://ajv.js.org/guide/formats.html#formats-and-standalone-validation-code) in the frontend package and lockfile. Fetch once and give both generators the same reviewed contract. Use [Ajv standalone generation](https://ajv.js.org/standalone.html) to compile the response schemas ahead of time. This keeps the browser independent of the development endpoint and avoids dynamic compilation under the existing content security policy.

Track exactly two outputs. The type-only `src/shared/types/schema.ts` supplies feature aliases. The private `src/shared/http/validation/validators.mjs` contains executable validators and their operation lookup table. Use JavaScript for Ajv's emitted code and a small authored TypeScript adapter for unknown input and diagnostics. Bundle any required runtime helpers and verify the resulting ESM works in Next, Vitest and Storybook without relaxing CSP. No feature-specific validators or separate schema files are generated.

| From `frontend/` | Result |
| --- | --- |
| `npm run api:generate` | Read the endpoint once, check coverage, build and test both outputs, then publish the pair. |
| `npm run api:check` | Reproduce both outputs in memory and report coverage. Fail on drift in either file, missing checks or unreviewed gaps. Never write files. |
| `npm run typecheck` | Compile the checked-in declarations, local aliases and consumers without fetching anything. |

Use loopback port 8080 by default. Allow a validated `TEA_SCHEMA_PORT` for another local stack, such as 8321. Keep the route and JSON negotiation fixed. Bound the wait, reject redirects and require a successful JSON response, including the observed vendor media type. Check the Tea Taster identity, supported OpenAPI version, nonempty paths and component schemas. Reject external references and unresolved local references before publishing. Report the stage and recovery command without logging response bodies, headers or secrets.

Render with pinned options, stable key ordering, preserved array order, the repository's Prettier settings and LF endings. Include the regeneration command and a common deterministic input fingerprint in both headers. Omit timestamps and machine paths. Stage and verify the complete pair before replacing changed files. Serialize writers, retain the previous pair for rollback and restore it if either replacement fails. Two renames can be interrupted. Detect a mixed pair offline, refuse to use it and document recovery with a fresh generation. No schema downloads during install, application build, Storybook, architecture checks or browser startup.

#### Account for every response

Enumerate operations, status codes and media types from the document. Resolve local references, inline definitions and nested constraints. Compile reusable validators once where possible while preserving each operation's lookup key. Check UUID and date-time formats and account explicitly for numeric formats such as `double` and `int64`. Never disable all format checks to get a green build. Verify the generated declarations and validators agree on nullable and optional fields.

Compare this inventory with the emitted lookup table and observed gateway cases. Distinguish checked JSON, intentional empty responses, partial schemas, documented compatibility rules and missing coverage. Report gaps by method, route template, status, media type and schema location. Include nested unconstrained fields such as wheel roots, generic error maps, unknown formats and ambiguous routes. A declared response count alone cannot show whether data was validated. Only runtime observations can expose undocumented responses.

Keep reviewed rules beside the generator. Each identifies a precise operation or component pointer, expected source shape, evidence, owner, tests and removal condition. Fail verification for missing validators, unexplained gaps, broadened or stale rules. Test that an upstream fix retires its rule. Preserve the source document and backend references. A rule may adapt a verified OpenAPI representation for the two generators or record partial coverage with an independent guard. It cannot certify unvalidated fields.

#### Validate once in shared HTTP

1. In the private `request` function, use the actual method and requested pathname with its API prefix. Ignore the query, keep encoded segments intact, match literal paths before placeholders and preserve trailing slashes. Test `wheels/current/` alongside `wheels/{id}/`. Match the actual status before a declared range or default. Normalize the response content type without parameters. Reject ambiguous matches during generation.
2. Handle 204 before JSON decoding. For other responses read the body once as unknown, including error responses, every cursor page and JSON that `sendRequest` discards. Distinguish invalid JSON, an absent required body, an unexpected representation, a missing contract and a schema mismatch. Never try a different response schema to make data pass.
3. Check the original value before exposing it as the service result. Disable coercion, default insertion and property removal. Preserve Abort and network failures separately. Keep cursor, draft owner, receipt identity, wheel, privacy and other domain checks in every mode. A structurally valid result can still be wrong for this user or draft.
4. On non-success status, validate any documented body and preserve the existing `Failure` status and handling, including the fallback for non-JSON errors. Carry a separate sanitized violation when applicable. [Save handling](../../../../frontend/src/features/tasting/components/Save/useSaveSubmission.ts) distinguishes 400, 403 and 409. A strict rejection of a malformed 2xx receipt follows the uncertain-save path and keeps the original pending body. Never synthesize a server rejection or retry a mutation automatically.

#### Configure the policy centrally

Use the public build setting `NEXT_PUBLIC_API_VALIDATION`. Reject unsupported values. Use direct access in the frontend and pass the chosen mode explicitly to each test runner and image build. [Next.js embeds public variables at build time](https://nextjs.org/docs/pages/guides/environment-variables#bundling-environment-variables-for-the-browser). Rebuild to change a deployed mode. Keep release image settings independent from strict CI verification builds.

| Mode | Behavior |
| --- | --- |
| `strict` | Default in development, tests and CI verification. Reject invalid or unmatched successes with a distinct contract error. Fail verification on unexpected violations even if the UI catches them. |
| `warn` | Initial production default. Record a sanitized warning and continue ordinary handling of the original response. Invalid JSON and HTTP failures still fail. |
| `off` | Explicit opt-out from generated runtime checks and reporting only. Keep typechecking, freshness, coverage and existing application guards. |

Use a local diagnostic hook with a test collector. Allow only method, known route template, status, normalized media category, rule and safe schema paths with expected and received type categories. Substitute placeholders for dynamic keys and unknown routes. Never emit response values, query strings, raw paths, headers, stack dumps, tokens, cookies, notes or raw Ajv errors. Do not send reports externally or expose validation internals in UI copy.

#### Feature completion gate

From `frontend/`, run `npm run api:generate` against the updated development stack, then `npm run api:verify` while implementing the feature and again before sign-off. Repeat after relevant edits. CI runs the same verification on the checked-in pair without regenerating it in place. Keep ordinary frontend checks offline.

1. Run `npm run api:test` offline. Maintain reviewed synthetic examples from expected product behavior independently of generator output. Invoke the actual emitted validators through their lookup keys. Assert the exact match, acceptance, unchanged input and no violations. For both save statuses accept an integer ID and valid draft UUID, then change only the ID to a string and assert rejection at that field. Include valid documented error bodies and empty successes. Test empty responses through the dispatcher. Check fixture coverage against the inventory and fail skipped cases.
2. Start a fresh isolated gateway from the current checkout. Require readiness and run `api:check` against that same gateway. Use a disposable database, synthetic owners and real Django views. Only external identity providers may be simulated. Never replay mutations against a developer's personal data or production.
3. Exercise the full operation inventory on each verification run so a shared serializer change or an unchanged schema cannot hide an affected endpoint. Keep a test case per operation plus relevant response variants. Add cases with the feature, including new statuses and changed error paths. Use the actual shared HTTP client in strict mode with a test collector. Assert the expected result independently of validation, including changed field values, status and media type. For example, create a tasting and replay the identical submission to check 201 and 200 with the same receipt. An unexpected but schema-valid error cannot satisfy a success case.
4. Compare required cases with actual execution. Require each selected validator to pass, or the explicit empty-response check for 204. For documented partial coverage require the corresponding domain checks too. Known gaps never count as successful body validation. A changed response lacking a usable contract blocks completion until resolved. Verify removals through absence from both outputs and the retired route's expected HTTP behavior.
5. Exit nonzero on any failed or missing check. Record the candidate revision, working source fingerprint including uncommitted changes, generated pair fingerprint, operation templates, statuses, case outcomes and gaps without raw responses. Require fresh evidence before checking off the feature's implementation or declaring it complete. Clean up the disposable stack even on failure.

### 2. Give the alias to the feature that makes the call

Register `@/shared/types/schema` as a restricted type entry in the existing [architecture policy](../../../../frontend/verification/architecture/policy.mjs). Only `src/features/<feature>/types/` imports the generated `paths` and `components` in production. Group related named aliases in an existing type file or a small `types/api.ts` per feature. No central alias index, mirrored service hierarchy, mandatory barrels or per-type file rule. Independent aliases can point to the same generated component without adding feature dependencies.

For example, the history feature can keep the following relationships together in `types/history.types.ts`. This illustrates the proposed skill walkthrough.

```ts
import type { components, paths } from '@/shared/types/schema';

type TimelineRead = paths['/api/v1/tastings/']['get'];
export type HistoryQuery = NonNullable<TimelineRead['parameters']['query']>;
export type HistoryResponse = TimelineRead['responses'][200]['content']['application/json'];
export type HistoryRow = HistoryResponse['results'][number];
export type AromaChoice = components['schemas']['Choice'];
```

Use a component directly when the consumer needs that entity. Derive the service's response, envelope and item types from the operation. Follow the actual generated key, including the prefix, trailing slash and `{id}` even where Django names the argument `pk`. Keep URL substitution and encoding in the feature service. The transport still receives `tastings/?…` with no duplicate prefix.

#### Bind the response alias where the request runs

The function in `features/history/services/historyService.ts` that requests the timeline declares the response explicitly. After checking the query against `HistoryQuery` and encoding its values, the history workflow can call this function.

```ts
import { api } from '@/shared/http';
import type { HistoryResponse } from '@/features/history/types/history.types';

function readTimeline(params: URLSearchParams): Promise<HistoryResponse> {
  return api<HistoryResponse>('tastings/?' + params);
}
```

The return annotation is the contract callers see. The generic links that declaration to the HTTP call at compile time. Shared HTTP selects a validator from the real operation independently of the erased type argument. Hooks and components infer the result from the service. Verify the URL separately because TypeScript can accept the wrong alias for a string path.

Keep related functions together in the existing feature service file where possible. A private function is sufficient when only a workflow in that file needs it. For a service factory such as `manageGrant`, annotate the returned function that performs the request. Preserve injected readers and request timing.

| Existing flow | Where to declare the output |
| --- | --- |
| `loadHistory` and `loadCollection` | Give each request its own response type before `Promise.all`. Keep the combined results in the same order. |
| `readList` | Pass a feature service callback such as `(path: string): Promise<TeaPageResponse> => api<TeaPageResponse>(path)`. The shared helper continues to validate pages and return rows. |
| `saveTasting` | Give the session read and submission separate service signatures. Use a single receipt alias covering 200 and 201. The workflow retains its saved or changed outcome. |
| Wheel and review adapters | Return the published shape from the request function. Pass it to the existing validation or mapping step before using the domain model. |
| Empty or deliberately ignored results | Declare `Promise<void>` on commands that expose no data. Keep tests for the actual status and any documented body. |

Check request construction before the broad HTTP signature can erase mistakes. Use a typed parameter, return type or `satisfies` on a fresh object. Derive a JSON body from the operation's `requestBody` and actual content key. Use `NonNullable` only to select a supplied optional container. Preserve field nullability and optionality. For multiple successes select each status explicitly. Keep `sendRequest` for ignored data and empty successes. Test that the expected status and body contract remain valid even where a result is discarded.

Keep editable strings, filters, persisted drafts and rendering models independently meaningful. Map or narrow once after the explicitly typed response when shapes differ. Shared pure helpers can accept structural input from multiple features without importing feature code or generated modules. Retain the missing-wheel fallback in review. Avoid casts that turn JSON into trusted domain data.

### 3. Migrate the actual callers

The current frontend uses 21 distinct operations. Generate all operations, including readiness and single-tea GET, without adding callers for unused routes. Paths below omit the common prefix. Each feature owns its aliases in `types/` and requests in `services/`. Extract direct reads from hooks and components into those services. Keep React state, cancellation decisions and rendering in the existing callers.

| Feature and callers | Operations and verification focus |
| --- | --- |
| `account` — `useSessionState`, `useLogout` | GET session and POST logout. Derive the account from the nullable session user. Keep CSRF, refresh ordering, logout cleanup and 204. |
| `tea-collection` — `teaService`, `useCollection`, Library | GET tea-types and teas, POST teas, PATCH teas/{id}. Distinguish array items from page rows, boolean archive filter from cursor, creation from partial edits and archive writes. Narrow form producer to text. Preserve omission of year on collection edits. |
| `history` — `historyService`, `TastingBin`, `purgeConfirmed` | GET tastings, tea-types and trash, POST restore and trash/empty. Convert numeric filters and page before URL encoding. Preserve zone, dates, optional labels, totals, confirmed IDs and independent 100-item limits. |
| `tasting` — `Drafts`, `useWheelLabels`, `useTeaOptions`, `submission`, `saveTasting` | GET current and pinned wheels, teas, tea-types and session. POST tastings with exactly one of tea and inline. Keep the original pending body, 201 creation, 200 replay, owner and receipt checks. Preserve injection for tests and offline drafts. |
| `shell` — Home preview | GET wheels/current. Validate the published tree before constructing the preview. Keep its failure state and cancellation. |
| `review` — `services/tastings` | GET and PATCH tastings/{id}, POST trash. Check metadata separately from submission. Preserve private result fields, pinned tree, intensity range, nullable rating and empty trash success. |
| `sharing` — `grants`, `useGrant`, `SharedResult` | GET, POST, PATCH and DELETE share, GET public/tastings/{token}. Bind headers and consent to the correct method. Revoke returns link data. Preserve encoded tokens, refresh on focus, errors and public field limits. |

Keep `readList` envelope and ID checks, cursor encoding and cancellation. Derive rows from the page's `results[number]`. Check the expected page shape at compile time too. Keep the independent timeline model. Preserve the existing use of `{}` as a POST selector for logout, trash and restore as a transport detail. The schema declares no application body there. Do not invent a request type for that placeholder or accidentally switch to GET.

### 4. Teach diagnosis with local examples

Write `.agents/skills/tea-taster-api-types/SKILL.md` in original language with a local troubleshooting reference. It must work in a clean checkout without another repository. Trigger it for serializer, view, route, schema, API alias, service, runtime validation, coverage and drift work. Cover adding an operation and diagnosing a real mismatch. Include a direct timeline example and an adapted wheel or submission example.

The skill must teach this sequence with runnable commands and synthetic examples.

1. Confirm the serving revision, port, readiness and actual operation. Run `npm run api:check` from `frontend/` to separate stale output from missing coverage. After an intentional change run `npm run api:generate` and review both diffs. Never hand-edit either file or add a per-feature validator.
2. Trace the feature alias and explicit service result alongside the [shared validation path](#validate-once-in-shared-http). Explain how identical types can come from different operations. Show how to select and verify each [mode](#configure-the-policy-centrally), including the build-time setting and unchanged domain safeguards.
3. Reproduce a violation in strict mode with synthetic fixtures. For example, replace the integer receipt ID with a string for both 200 and 201. Show the sanitized error, unchanged pending payload, warning behavior and opt-out. Check the original HTTP status before interpreting an error body. Never paste production data into a fixture or diagnostic.
4. Classify the problem as caller error, stale output, unsupported schema construct, backend mismatch or domain invariant. Compare the document, serializer, actual response and generated result. Fix the responsible layer, add positive and negative regression cases, then run both generation checks, typecheck, focused transport tests and relevant gateway journeys. Include the procedure for reviewing and retiring a narrowly scoped exception.

Use this diagnostic table as the coverage checklist. The lower-level techniques follow the [drf-spectacular customization guide](https://drf-spectacular.readthedocs.io/en/latest/customization.html) and [FAQ](https://drf-spectacular.readthedocs.io/en/latest/faq.html). The corrective actions describe future maintenance. This change consumes today's API.

| Symptom | What to verify and how to recover |
| --- | --- |
| Download fails or looks old | Check the correct checkout, running API, port, gateway, network or VPN when applicable, readiness and DEBUG. Investigate access for 401/403, route or environment for 404, and response format for parse failures. Allow a few seconds for Gunicorn reload, retry after readiness and verify the changed field. A fixed delay alone proves nothing. |
| Route missing | Compare method, prefix, converter, parameter name, version and slash with Django URL inclusion. Inspect ambiguous regular expressions, exclusions and the actual view entry point. Prefer a simple `path()` when compatible or describe the parameter explicitly. Never guess a missing key. |
| `content?: never` | Check the status. A true 204 has no data. For an undocumented JSON response, verify actual responses and declare the appropriate status and serializer with `@extend_schema` in a reviewed backend change. |
| `requestBody?: never` or unavailable JSON | Check whether the endpoint stopped taking data, the body is optional or it only accepts another format. Remove obsolete body aliases and payloads when the API requires it. For multipart use its actual key and encoding. The current JSON helper cannot send files correctly. |
| Wrong write fields | Inspect request and response serializers independently, including split request components, read-only and write-only fields, PATCH optionality and single versus bulk inputs. Correct the request annotation at the view if inference chose the wrong serializer or cardinality. |
| One record, list or page confused | Confirm actual output. Declare `many=True` for an array. Check inherited viewset action pagination and filters. Disable inherited pagination only for a genuinely unpaged action. Describe real envelopes explicitly, including custom cursor pages and timelines. |
| Computed field becomes a string or unknown | Inspect `SerializerMethodField`, custom fields and nullability. Supply a precise return hint or `@extend_schema_field` with the correct primitive or nested serializer. |
| Multiple possible representations | Describe variants with `PolymorphicProxySerializer` and an accurate discriminator when one exists. Verify alternatives, nullability and cardinality. Narrow before reading variant fields. |
| A valid guest fails a composed schema | Check whether `nullable` accompanies `allOf` with no explicit local type. Under [OpenAPI 3.0.3](https://spec.openapis.org/oas/v3.0.3.html#schema-object), this does not automatically make the referenced account nullable. Distinguish an explicit null from an absent key. |
| A check passes with invalid data | Inspect empty schemas, open maps, unconstrained additional fields and skipped formats. Confirm the intended validator actually ran for the operation and status. Retain domain rules and public field allowlists. A compiled validator alone gives no assurance about unconstrained data. |
| A legitimate status or body looks wrong | Check replay versus creation, 204 versus a JSON response the caller ignores, and documented versus actual error bodies. A 503 may conform to its schema while the database is unavailable. Investigate 500 and 503 operationally before changing a schema. |
| Types compile but the service fails | Compare the actual URL, method, query, header, status, media type and response with the generated operation, service signature, conversion and consuming model. Reproduce in a focused test, then correct the responsible layer and regenerate. |

**Known Tea Taster gaps.** Keep these examples separate from generic troubleshooting.

- [Session](../../../../backend/tea/features/accounts/serializers.py) requires `user` and `csrf`. Only the user value may be null. For the verified `Session.properties.user` shape, represent the value as a choice between null and the existing account composition. Preserve the parent required list and all account constraints. Verify both generated types and runtime behavior with a guest, a member, a missing user, a string user, an invalid account and missing CSRF. Do not rewrite every nullable field. Retire this translation when the source or toolchain handles the case correctly.
- `Wheel.root` and `PublicWheel.root` are unrestricted JSON. Revision is optional in the document. Refine unknown input before using the existing wheel validation and test both revisions, IDs, children, colors and complete or legacy labels. Public wheels omit both ID and publication time. The current display model assumes a publication time through `Omit<Wheel, 'id'>`. Narrow that view's needs without manufacturing data.
- [Public output](../../../../backend/tea/features/sharing/serializers.py) omits private fields and removes notes without consent. Optional, null and omitted values differ. Preserve exact privacy assertions even if the schema permits extra keys. History choices can omit Czech labels. Keep bare tea-type arrays, cursor pages, numbered timelines and their cancellation and ID rules distinct.
- The sharing PATCH schema permits absent `include_notes`, while the serializer demands a literal boolean. Refine the generated field locally for the actual call. `X-Share-Revision` is required for PATCH and DELETE, optional for POST. A stale mutation returns JSON detail although its 409 has no documented content. A conflicting save can also return an undocumented 409. Keep the existing `Failure` path and check unknown errors defensively.
- Track the three [sharing mutation 409s](../../../../backend/tea/features/sharing/views.py) and [save 409](../../../../backend/tea/features/tastings/views.py) as observed gaps. Test them separately from legitimate 204s. Preserve status and conflict behavior and report partial coverage until the backend documents their bodies. Do not treat all undocumented errors as valid. A DELETE can return link state, a purge sends confirmed IDs despite its 204, and a discarded tea write still returns JSON.
- A submission's optional `tea` and `inline` fields cannot express the exclusive choice by themselves. Numeric strength limits do not establish the application's 1–5 union or pick eligibility. Keep those invariants and focused tests. Optional producer, year and rating fields need explicit handling when projecting into stricter models.

Fix genuine description defects at the backend owner under separate contract review. Verify the operation against serializers and tests, run `python manage.py spectacular --validate --fail-on-warn` in the API container and rerun the backend harness. Never edit generated output, relax tests, or replace `testing/backend/reference/schema.json` to hide a difference.

### 5. Enforce the rules where contributors work

- Extend [the dependency graph](../../../../frontend/verification/architecture/graph/check.mjs) to check both resolved targets and import forms before same-owner exemptions. Keep `schema.ts` type-only for feature aliases. Keep `validators.mjs` private to the shared HTTP adapter. Preserve graph membership, typechecking and executable coverage. Exclude only those exact outputs from the authored file count. Test raw forwarding, value imports, inline import types, dynamic paths, alternate spellings and forbidden owners. Keep seven authored files per directory.
- Link the skill from the root, frontend and backend agent guides, `frontend/ARCHITECTURE.md` and OpenSpec context and workflow guidance. Document the commands in the development README. Add a separate conditional check in `skills.mjs`, since the existing priority loop assumes exactly two ordered skills. Preserve Fundamentals first and Google TypeScript second. Verify link targets, skill identity, referenced files and npm script names offline.
- Run generator fixture tests through the existing architecture checks. Use the TypeScript compiler to identify calls to the shared reader, including renamed imports and injected `typeof api` signatures. Check the enclosing request function's location and explicit promise return annotation. Resolve both type references to the same feature alias declaration and trace it to the generated response. Inspect source declarations because structural compatibility can hide a handwritten duplicate. Reject inferred returns, mismatches, inline objects and explicit `any`. Exclude unrelated generics, reader references passed as arguments and workflows that only invoke typed services. Test the actual method and URL separately.
- Keep `verify:frontend` independent of Django. In the pull-request workflow, run typecheck and a separate blocking `api:check` against the candidate. Use the disposable loopback gateway from `compose.yaml` and `compose.test.yaml`, with synthetic inputs, a unique project, a bounded readiness wait and cleanup on every exit. Reuse an existing candidate gateway job if available. Preserve the architecture status and coordinate with the deployment workflow owner. Never compare against production or fall back to the historical snapshot.

### 6. Review boundaries and compatibility

| Review | Decision and evidence |
| --- | --- |
| Readability | Use task-specific names such as `HistoryQuery` and `HistoryResponse`. Keep deep indexes in local types. Review the call and alias side by side. |
| Predictability | Explicit generation is the only writer. Check mode cannot repair drift. Test unchanged request timing, methods, retries, statuses and side effects. |
| Cohesion | Keep each response alias and the service that returns it in the same feature. Verify each request and its downstream conversion separately. |
| Coupling | Shared HTTP consumes only its private runtime module. Feature types consume only the generated declarations. Preserve the acyclic graph and keep domain checks with their owners. |
| TypeScript | Use type-only imports, named exports, narrow optional fields and unknown input, and verify public return types. Review every assertion or suppression. Reject `any`, double casts and duplicate wire shapes used to silence errors. |

Generation reads development documentation without user credentials or application writes. Existing account access, owner filtering, anonymous sharing, lock order, transactional save and replay, correction, grant checks, trash revocation and purge boundaries remain with Django. Verify unchanged callers against the same backend revision. Record any discrepancy and its owner before integration.

## Risks / Trade-offs

- A reachable server may be stale → Check the expected operation after reload and repeat on an isolated candidate in CI.
- A small backend edit may cause a large generated diff → Lock the toolchain, keep output reproducible and review the contract alongside the aliases.
- Validation can increase browser cost → Measure the production bundle and representative timeline and wheel validation times. Check for dynamic evaluation, bundled compilers and unexpected dependencies.
- Warning mode can pass malformed data onward → Preserve domain checks and review sanitized findings before considering stricter production enforcement.
- Existing transport tests use synthetic routes and short responses → Exercise matching production-shaped fixtures for valid traffic. Keep explicit invalid examples for policy and error tests. Never disable checks for the entire test suite.
- Concurrent locale and workflow edits can invalidate results → Serialize overlapping files and repeat generation and integration checks on the combined revision.

## Migration Plan

1. Capture the current API and caller behavior. Define the command, output and import rules. Prepare the script and guidance independently.
2. Verify generation, checks, the skill and any shared type or validation adjustments before migrating callers. Assign one writer to shared paths.
3. Migrate features independently on the stable interface. Review the complete operation inventory and run the integrated checks in [tasks.md](tasks.md).
4. Land both generated modules, policy, aliases, guidance and checks together. Verify the release image in warning mode. For an emergency opt-out, rebuild with `off` and retain application checks. For full rollback, revert the set together. No data migration, server rollback or draft rewrite is needed.
