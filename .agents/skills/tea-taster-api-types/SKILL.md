---
name: tea-taster-api-types
description: Use for Tea Taster API routes, views, serializers, drf-spectacular and OpenAPI changes, generated types, feature service inputs or outputs, runtime validation, coverage and drift investigations.
---

# Connect a Tea Taster endpoint

Follow the [frontend review order](../../../frontend/ARCHITECTURE.md) for client work
and the [backend instructions](../../../backend/AGENTS.md) for Django changes.
Find the caller, route, view and serializer before changing a contract. Use the
[drf-spectacular checklist](troubleshooting.md) for unexpected output and the
[runtime walkthrough](runtime.md) for a failed check.

## Compare the serving candidate

From the repository root, confirm the revision and local edits with `git status --short --branch`
and `git rev-parse HEAD`. Check the Compose project and mounted source. The schema requires
the development settings. Use a disposable checkout and an unused port for a separate stack.

```sh
export TEA_SCHEMA_PORT=8321
PORT=$TEA_SCHEMA_PORT docker compose -p tea-contract -f compose.yaml -f compose.test.yaml up -d --build
curl -fsS "http://127.0.0.1:$TEA_SCHEMA_PORT/api/v1/ready/"
curl -fsS -H 'Accept: application/vnd.oai.openapi+json' \
  "http://127.0.0.1:$TEA_SCHEMA_PORT/api/v1/schema/?format=json" |
  python3 -c 'import json,sys; print(json.load(sys.stdin)["paths"]["/api/v2/tastings/"]["get"]["responses"].keys())'
cd frontend
npm ci
npm run api:check
```

With Node 24, generation and comparison default to loopback port 8080.
`api:check` compares without writing. Resolve fetch or coverage failures first.
After an intentional change or interrupted publication, use the same gateway from `frontend/`.

```sh
npm run api:generate
git diff -- src/shared/types/schema.ts src/shared/http/validation/validators.mjs
npm run api:check
```

Review both fingerprints, changed operations, required fields and validator coverage.
Commit the pair together. Never patch generated files, add feature validators,
enable the production schema or replace the backend reference to clear a mismatch.
Ordinary typechecking and builds use the checked-in pair offline.

## Type the operation at the request

Keep related aliases together in the consuming feature's `types/`. Only these modules
import `paths` and `components` as types. Keep their raw exports private. Choose a
component for an entity and the actual operation for a response. Two operations may
return structurally identical data. Check the URL, method and status in the service test.

In `src/features/history/types/history.types.ts`, select the timeline and one row.

```ts
import type { paths } from '@/shared/types/schema';

type TimelineRead = paths['/api/v2/tastings/']['get'];
export type HistoryQuery = NonNullable<TimelineRead['parameters']['query']>;
export type HistoryResponse = TimelineRead['responses'][200]['content']['application/vnd.tea-taster+json'];
export type HistoryRow = HistoryResponse['data']['results'][number];
```

In `src/features/history/services/historyService.ts`, use one alias for the call
and its enclosing function. This rule also covers injected readers, returned
functions and page callbacks.

```ts
import { navigate } from '@/shared/http';
import type { HistoryQuery, HistoryResponse } from '@/features/history/types/history.types';

function readTimeline(query: HistoryQuery): Promise<HistoryResponse> {
  return navigate<HistoryResponse>('v2_timeline', { relation: 'timeline', query });
}
```

Check page, rating and tea type as numbers against `HistoryQuery` before encoding
them with the dates and viewer zone. The browser follows controls from session
discovery. Public bookmarks have an independent anonymous entry. For plain
JSON probes the default is v2. The only supported v1 operation is internal
readiness. In `loadHistory`
combine this request with a separately typed tea-types read. In `hooks/useHistory.ts`
use the inferred result and ignore obsolete loads. Exercise the history tests
and gateway filters. Assert query encoding, totals, rows, optional Czech labels
and cancellation. Keep form strings and presentation conversions outside the response alias.

For a save, select both outcomes in `src/features/tasting/types/`.

```ts
import type { paths } from '@/shared/types/schema';

type Save = paths['/api/v2/tastings/']['post'];
export type SaveBody = Save['requestBody']['content']['application/json'];
export type ReceiptResponse = Save['responses'][200 | 201]['content']['application/vnd.tea-taster+json'];
```

Give the requesting service `Promise<ReceiptResponse>` and use
`navigate<ReceiptResponse>('v2_save_tasting', { relation: 'save-tasting', body: pending })` with a checked `SaveBody`.
In `saveTasting`, check the owner and draft ID before acknowledging the original
pending revision. Return the workflow outcome only after these checks. Run
`npx vitest run src/features/tasting/services/saveTasting.test.ts --environment jsdom`
to check retry behavior. See the [invalid receipt exercise](runtime.md).

Use path, query and header parameter types from the matching operation. Keep
the actual media key. Apply `NonNullable` only when selecting a supplied optional
container. Check fresh request objects with a typed parameter or `satisfies`
before passing them into shared HTTP. Commands exposing no data declare
`Promise<void>`. Keep ignored JSON subject to validation. See the checklist for 204s.

For a sharing PATCH use the reviewed target's exact strong ETag from the
observed control. The v2 operation declares `If-Match`. Never reconstruct a
grant proof from the payload or send a legacy revision. Send exactly one
of `enabled` and `include_notes`. A stale proof returns 412.
Consent requires a literal boolean including false. Use the generated JSON
body directly. Pair every purge ID with its frozen `entry_version` in
`entry_versions`. Never reconstruct a lost confirmation.

## Feature completion gate

For **each affected feature**, put a verification task after regeneration during
implementation and repeat it before sign-off. An endpoint change includes a shared
serializer or changed runtime behavior even if generated bytes stay identical.

1. In `frontend/verification/openapi/cases/examples.mjs`, add a synthetic, known-good
   example for every new response key. Base it on intended behavior. Add a minimal
   invalid control for each constraint under test. Assert exact lookup, acceptance
   without mutation or warnings and rejection at the expected field. Include
   documented errors and explicit no-body cases.
2. In `frontend/verification/api/`, add a real request and independent assertions
   for every changed operation and response variant. Check method, route template,
   status, media, field values, actual validator execution and domain guards. For
   saves, prove 201 then 200 with identical input and the same receipt. Check
   removed routes through their absence in both outputs and expected HTTP failure.
3. From `frontend/`, run the following checks and the affected gateway journeys
   in the [verification guide](../../../frontend/verification/README.md).

```sh
npm run api:test
npm run typecheck
npm run verify:architecture
npx vitest run src/features/history src/shared/http --environment jsdom
npm run api:verify
```

`api:verify` requires Docker and a fresh isolated database. It runs the unit suite,
checks the pair against that candidate and exercises the real API via shared HTTP
in strict mode. Only identity providers may be simulated. CI must check the
committed pair without repairing it. Use `frontend/test-results/api-contract.json` for current evidence. Record revision, working-source and pair
fingerprints, operation templates, statuses, case outcomes and unresolved gaps.
A skipped, stale, unavailable, warning-only or failing required check blocks
completion. Rerun after relevant edits. Never point mutations at personal data.

Remove only the disposable project you started above, from the repository root.

```sh
PORT=$TEA_SCHEMA_PORT docker compose -p tea-contract -f compose.yaml -f compose.test.yaml down -v
```
