# Tasks

## 1. Prepare the transition evidence

Start after drive-api-workflows-with-hypermedia passes. The release owner coordinates the inventory and gate. Browser recovery and deployment evidence have separate owners and may proceed independently against the protected dual release.

- [x] 1.1 Map each v1 product operation and consumer to the v2 equivalent. Separate private probes, documentation, historical tests and bookmarks. Check supported distributions, unknown consumers, obligations and update cadence. Document the reviewed observation interval and decision owner.
- [x] 1.2 Verify redacted aggregate counts with known synthetic v1 and v2 traffic and missing-data controls. Check privacy and workload budgets through the disposable deployment rehearsal. Document coverage gaps and retain no raw request data.
- [x] 1.3 Reconcile the integrated list and guarded purge requirements with these deltas and the generated caller contract. Record all active, historical and intentionally denied cases. Preserve original comparison inputs and the approved dual-version fixture.
- [x] 1.4 Prepare the protected recovery release and guide, including version identities, rollback triggers, pending saves and current session behavior. Record the separate stateless authentication assessment and preserve the provider and CSRF contracts.

## 2. Verify candidate A and decide readiness

After group 1, the release owner coordinates one dual-version candidate. Removal work waits for every decision in the design gate.

- [x] 2.1 Switch the browser to v2 on reload in the isolated stack. Verify no v1 product calls across guest, owner, admin, public review, old tabs, historical wheels and error journeys. Repeat the unchanged-build relocation test and check private deployment probes.
- [x] 2.2 Verify pending and unsaved drafts, changed owner, lost responses, previously purged receipts and restoration after an interrupted confirmation. Switch back to the protected release with populated data and check no duplicate tea, resurrected link, lost local revision or unconfirmed write.
- [x] 2.3 Require the latest dual-version `npm run api:test` and strict `npm run api:verify` results for every supported feature. Recheck candidate A freshness after intervening changes. Record each gate with evidence and release identity. Require verified absence of prior distribution or actual usage evidence for the declared interval. If evidence is incomplete or a consumer still depends on v1, retain candidate A, report the gap and leave removal pending. Separate rehearsal results from deployment approval.

## 3. Remove v1 product access in candidate B

Only after group 2 passes, one integrator serializes the final route, gateway, inventory and schema edits. Feature cleanup consumes that reviewed contract.

- [x] 3.1 Add negative tests for every retired path, method, slash variant, redirect and legacy grant proof. Require 404 for retired routes with no data change, frontend HTML or forwarding. Verify v2 denial of legacy proof and all reserved access rules.
- [x] 3.2 Remove v1 product adapters and compatibility input handling, update both gateways and deployment fixtures, and keep internal readiness and DEBUG readers. Verify login, callback, admin, public bookmark and owner deep links. Document the remaining operational exceptions.
- [x] 3.3 Migrate active generator and architecture rules, compiled API skill examples and live inventories to v2 product templates plus the retained probe. Separate negative removal requests from supported operation coverage. Reject old aliases and fallback validators.
- [x] 3.4 Validate the served OpenAPI with `python manage.py spectacular --validate --fail-on-warn --format openapi-json` in the development API container. From `frontend/` on Node 24, point TEA_SCHEMA_PORT to that gateway and run `npm run api:generate` then `npm run api:check`. Review operation keys, required fields and matching input fingerprints in `src/shared/types/schema.ts` and `src/shared/http/validation/validators.mjs`. Keep the pair together. Prove both outputs lack all v1 product keys. Remove the old selector, service branches and active v1 mocks. Retain the historical comparisons and denial suite.
- [x] 3.5 Verify unchanged Pages/History Guest, Library, Bin and TeaArchive, Pages/Live tasting Pending, Pages/Review Public and Pages/Privacy Active and Retry. Run cold loads and stale-tab recovery through the gateway. Confirm no change to components or stored formats.
- [x] 3.6 Rehearse B to A rollback on B-written data and repeat protected retry, refusal, revocation, provider, privacy and cross-owner tests. Document the tested recovery bundle, known limits and any pending real-environment checks.

## 4. Verify each affected feature during implementation

After regeneration and the preceding integration work, feature owners verify their own callers and cases before marking them complete. One owner serializes updates to the generated pair, fixtures and report. Record each feature against its exact cases. A shared run can cover several owners only on identical source with all required cases present. Repeat after relevant edits, including runtime changes that leave generated bytes unchanged.

- [x] 4.1 From `frontend/` add independent valid examples and minimal invalid controls to `verification/openapi/cases/examples.mjs` for each response key. Check exact lookup, acceptance without mutation, rejection at the expected field, documented errors and empty responses. Extend `verification/api/coverage.mjs` and `verification/api/live/` with real requests and independent status, media, header, field, domain and validator execution assertions.
- [x] 4.2 Run `npm run typecheck`, `npm run verify:architecture` and focused Vitest service, domain and shared HTTP tests. Cover typed inputs, explicit promise and reader alias identity, injected readers, ignored JSON and failures. Recheck freshness against the same candidate.
- [x] 4.3 For `account` run `npm run api:test` and strict `npm run api:verify`. Prove old session and logout operations are gone. Verify v2 session, CSRF and 204 DELETE.
- [x] 4.4 For `tea-collection` run `npm run api:test` and strict `npm run api:verify`. Prove old types, collection and item methods are gone. Check v2 pages, creation and conditional edits.
- [x] 4.5 For `tasting` run `npm run api:test` and strict `npm run api:verify`. Prove old wheel and submission contracts are gone. Check pinned drafts, 201 then 200 replay, changed 409 and protected receipts.
- [x] 4.6 For `history` run `npm run api:test` and strict `npm run api:verify`. Prove old timeline, restore, trash and empty routes are gone. Check v2 filtered pages, 200 restore and guarded 204 purge.
- [x] 4.7 For `review` run `npm run api:test` and strict `npm run api:verify`. Prove old detail, correction and trash calls are gone. Test the v2 bookmark, conditional edits and returned state.
- [x] 4.8 For `sharing` run `npm run api:test` and strict `npm run api:verify`. Prove legacy grant and token operations are gone. Check v2 grant updates, rejected legacy proof and stable public bookmarks.
- [x] 4.9 For `shell` run `npm run api:test` and strict `npm run api:verify`. Prove no legacy discovery or wheel fallback. Check cold v2 startup, current wheel and public-page isolation.

## 5. Verify the integrated candidate

After the preceding groups, one integrator owns the combined report. Run on the same revision with an isolated gateway, synthetic admin and mock providers. Preserve unrelated work and existing visual references.

- [x] 5.1 Run `python3 testing/backend/verify.py`, its `--strict` form and `python3 testing/backend/upgrade.py` from the root. Verify fresh, populated and rollback behavior, authorization, CSRF, transactions, response privacy and query budgets. Record the seven design review answers with evidence and account for every intentional diff.
- [x] 5.2 From `frontend/` run `NEXT_PUBLIC_API_VALIDATION=strict npm run verify:frontend` including design verification and production build. Inspect the named existing stories with `npm run storybook` on desktop and phone in English, Ukrainian and Czech. Confirm unchanged controls, focus and error states. Run `npm run verify:journeys` against the disposable stack and record affected routes, failures and skips.
- [x] 5.3 Before sign-off repeat each feature check in group 4. Run `npm run api:check`, `npm run api:test` and strict `npm run api:verify` against the final source. Require CI to check the committed pair without repair. Record the revision, source and input fingerprints, templates, statuses, media, outcomes and gaps from `frontend/test-results/api-contract.json`. Use a fresh isolated database and real endpoints. Only identity providers may be simulated. Block completion on missing, stale, skipped, warning-only or failing evidence.
- [x] 5.4 Run `openspec validate retire-v1-product-api --strict`. Review a scenario-by-scenario report with owners, paths, TypeScript decisions, readability, predictability, cohesion, coupling, exceptions with removal conditions, and outstanding gaps. Keep incomplete evidence visible and block the next step on regressions.
