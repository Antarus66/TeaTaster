# Tasks

## 1. Establish the operation matrix and lock contracts

Start after establish-v2-http-contract passes. The backend integrator owns routing, migration order, boundary checks and HTTP comparison. Finish this group before adapters depend on it.

- [ ] 1.1 Encode the design table in the versioned verification inventory and API guide. Preserve all historical inputs and both wheel operations. Require failures for a missing method, extra alias, changed error, leaked private field and unexpected redirect.
- [ ] 1.2 Prepare verification cases for every operation in the design table. Cover actual parameter names, request bodies, selected status and target headers. Separate v1 void moves from v2 state responses. Prove a wrong method with a structurally identical response fails.
- [ ] 1.3 Specify and test selected representation validators on deterministic fixtures with strong and weak matches, variants, changes to related data, permission precedence and no mutation on error. Document lock order and transaction ownership.
- [ ] 1.4 Add and populate the tasting lifecycle generation, wire the shared move operation for all writers and update discovery and dependency checks. Rehearse migration and rollback on active, trashed and shared records. Verify an old state tag never works after restore.

## 2. Serve accounts, teas and tastings

After group 1, accounts and collection own separate adapters and tests. Tastings can prepare receipt cases independently and integrates corrections after collection's locked read contract is verified. Only the integrator edits shared routing.

- [ ] 2.1 Add session GET and DELETE with documented CSRF and role behavior. Verify safe guest and authenticated reads, provider return, missing identity, denied forgery and logout isolation.
- [ ] 2.2 Add tea types, pages, creation and detail operations. Test both archive scopes, signed navigation, foreign IDs, Location, conditional edits, repeat archive, stale updates and save eligibility. Publish inputs, page examples and tag rules.
- [ ] 2.3 Add timeline, submission, detail and correction operations. Check every filter, date boundary, pinned wheel and pick order, partial measurements, live tea updates and atomic rejection. Preserve the history query budgets. Publish the exact request and receipt contracts.
- [ ] 2.4 Verify concurrent same and different submissions through both versions, including an inline tea, an archived tea, a purged receipt and failure mid-save. Confirm one creation, no duplicate tea and no exposure across accounts. Document the guarded retry boundary.

## 3. Complete the private lifecycle and public projection

After the locked tasting interface passes group 2, sharing owns grant and public paths. Trash consumes verified grant revocation and receipt interfaces before wiring state and purge operations.

- [ ] 3.1 Serve sharing GET and conditional PATCH. Test a private read, separate issue and consent, conflicting fields, denied legacy proof, invalid proof precedence, repeated enable and disable, delayed requests and two writers. Document state transitions and recovery.
- [ ] 3.2 Add the isolated public read. Compare anonymous and signed-in JSON, protected fields, note omission and identical unavailable responses. Verify existing browser bookmarks and redacted access logs.
- [ ] 3.3 Add state GET and PATCH, trash traversal and bounded purge. Check repeat targets, restore without sharing, two concurrent moves, 201 confirmed entries, stale occurrence, foreign IDs, active records, invalid input and receipt rollback. Update the trash examples.
- [ ] 3.4 Exercise mixed-version PostgreSQL races for corrections, grants, state changes, saves and purges. Record final rows, versions, status and rollback in each order. Confirm no lock cycle and private records stay private.

## 4. Integrate both resource contracts

After groups 2 and 3, one schema owner coordinates backend publication, shared HTTP checks and generated TypeScript outputs. The default browser remains on v1.

- [ ] 4.1 Validate the served OpenAPI with `python manage.py spectacular --validate --fail-on-warn --format openapi-json` in the development API container. From `frontend/` on Node 24, point TEA_SCHEMA_PORT to that gateway and run `npm run api:generate` then `npm run api:check`. Review operation keys, required fields and matching input fingerprints in `src/shared/types/schema.ts` and `src/shared/http/validation/validators.mjs`. Keep the pair together. Check all 20 v2 product operations and corrected v1. Update caller documentation.
- [ ] 4.2 Run gateway comparisons by matrix row, including signed continuations, access checks, methods, cache headers, compression, CSRF, redirects and non-JSON failures. Rehearse disabling v2 additions with corrected v1 still usable.
- [ ] 4.3 Confirm existing Pages/History Library, Bin, TeaList and TeaArchive, Pages/Live tasting Pending, Pages/Review Public and Pages/Privacy NotesVisible stories and their browser journeys still use the same controls. Document parity and any unverified environment.

## 5. Verify each affected feature during implementation

After regeneration and the preceding integration work, feature owners verify their own callers and cases before marking them complete. One owner serializes updates to the generated pair, fixtures and report. Record each feature against its exact cases. A shared run can cover several owners only on identical source with all required cases present. Repeat after relevant edits, including runtime changes that leave generated bytes unchanged.

- [ ] 5.1 From `frontend/` add independent valid examples and minimal invalid controls to `verification/openapi/cases/examples.mjs` for each response key. Check exact lookup, acceptance without mutation, rejection at the expected field, documented errors and empty responses. Extend `verification/api/coverage.mjs` and `verification/api/live/` with real requests and independent status, media, header, field, domain and validator execution assertions.
- [ ] 5.2 Run `npm run typecheck`, `npm run verify:architecture` and focused Vitest service, domain and shared HTTP tests. Cover typed inputs, explicit promise and reader alias identity, injected readers, ignored JSON and failures. Recheck freshness against the same candidate.
- [ ] 5.3 For `account` run `npm run api:test` and strict `npm run api:verify`. Check GET and DELETE session, nullable guest account, role, CSRF failure and empty logout.
- [ ] 5.4 For `tea-collection` run `npm run api:test` and strict `npm run api:verify`. Check types, pages, detail, 201 Location, conditional 200 PATCH, archive and stale ETag failure.
- [ ] 5.5 For `tasting` run `npm run api:test` and strict `npm run api:verify`. Check current and pinned reads, tea selection, identical 201 and 200 receipts across versions, changed input 409 and purged replay.
- [ ] 5.6 For `history` run `npm run api:test` and strict `npm run api:verify`. Check query encoding, totals, choices, signed continuation, trash pages, 200 restore, 204 purge and rejected confirmations.
- [ ] 5.7 For `review` run `npm run api:test` and strict `npm run api:verify`. Check detail and metadata operations, immutable observations, current and stale conditions and the 200 state after trash.
- [ ] 5.8 For `sharing` run `npm run api:test` and strict `npm run api:verify`. Check private and active GET, enable, consent and revoke PATCH, typed error responses and allowlisted public reads.
- [ ] 5.9 For `shell` run `npm run api:test` and strict `npm run api:verify`. Check current wheel identity, type and translation parity on both versions without switching the default browser.

## 6. Verify the integrated candidate

After the preceding groups, one integrator owns the combined report. Run on the same revision with an isolated gateway, synthetic admin and mock providers. Preserve unrelated work and existing visual references.

- [ ] 6.1 Run `python3 testing/backend/verify.py`, its `--strict` form and `python3 testing/backend/upgrade.py` from the root. Verify fresh, populated and rollback behavior, authorization, CSRF, transactions, response privacy and query budgets. Record the seven design review answers with evidence and account for every intentional diff.
- [ ] 6.2 From `frontend/` run `NEXT_PUBLIC_API_VALIDATION=strict npm run verify:frontend` including design verification and production build. Inspect the named existing stories with `npm run storybook` on desktop and phone in English, Ukrainian and Czech. Confirm unchanged controls, focus and error states. Run `npm run verify:journeys` against the disposable stack and record affected routes, failures and skips.
- [ ] 6.3 Before sign-off repeat each feature check in group 5. Run `npm run api:check`, `npm run api:test` and strict `npm run api:verify` against the final source. Require CI to check the committed pair without repair. Record the revision, source and input fingerprints, templates, statuses, media, outcomes and gaps from `frontend/test-results/api-contract.json`. Use a fresh isolated database and real endpoints. Only identity providers may be simulated. Block completion on missing, stale, skipped, warning-only or failing evidence.
- [ ] 6.4 Run `openspec validate model-v2-api-resources --strict`. Review a scenario-by-scenario report with owners, paths, TypeScript decisions, readability, predictability, cohesion, coupling, exceptions with removal conditions, and outstanding gaps. Keep incomplete evidence visible and block the next step on regressions.
