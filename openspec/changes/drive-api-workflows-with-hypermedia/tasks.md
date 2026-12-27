# Tasks

## 1. Define and verify the media contract

Start after model-v2-api-resources passes. One protocol owner coordinates schema, routing and negotiation. Feature owners can add scoped projections once the shared fixtures pass.

- [x] 1.1 Publish the relation table, envelope, template grammar, inputs, proof sources and status examples. Encode method, variant, credentials and permitted target bindings in fixtures. Prove missing, extra private and invalid controls fail checks.
- [x] 1.2 Extend the architecture rule and fixtures to recognize negotiated success aliases and every shared reader, including injected and returned functions. Reject inner-data aliases, unrelated successes, direct validator imports and unregistered media. Test all validation modes before enabling actions.
- [x] 1.3 Implement negotiation and link composition at the adapters. Verify ordinary JSON, vendor JSON, Vary, HEAD, conditional variant isolation, problem responses, empty results and consistent HTTP and body pagination links.
- [x] 1.4 Add session, wheel, type and tea controls and test guest, member, admin, archive and historical-version access. Confirm row validators agree with detail reads and query counts stay bounded.
- [x] 1.5 Add timeline, receipt, detail, state, grant, public and trash controls. Verify the transition table, missing detail after purge, atomic withdrawal, current state tags and identical public projections. Test unauthorized direct requests independently of offered actions.

## 2. Establish client dispatch

After group 1, the shared HTTP owner controls the generator, generated pair, dispatch, test-only relocation routes and fixtures. Verify the interface before any feature adopts it.

- [x] 2.1 Validate the served OpenAPI with `python manage.py spectacular --validate --fail-on-warn --format openapi-json` in the development API container. From `frontend/` on Node 24, point TEA_SCHEMA_PORT to that gateway and run `npm run api:generate` then `npm run api:check`. Review operation keys, required fields and matching input fingerprints in `src/shared/types/schema.ts` and `src/shared/http/validation/validators.mjs`. Keep the pair together. Check both response media and document the caller boundary.
- [x] 2.2 Implement typed entry, link, template and action handling with explicit inputs. Verify operation recognition, same-origin and subject checks, CSRF, If-Match, session invalidation, cancellation and credential isolation. Reject redirects, malformed or duplicate controls, wrong media and wrong record targets before dispatch.
- [x] 2.3 Establish the two-target test fixture and prebuild its validators. Require the registered alternate target to work and undeclared routes, wrong payloads and a constructed fallback to fail. Prove production contains no alternate path or weakened checks.

## 3. Migrate feature callers

After group 2, feature owners may work independently against the tested interface. The shell owner serializes all updates to frontend/stories/shell/History.stories.tsx. Account owns session lifecycle, sharing owns public reads, and the shell owner integrates the completed adapters last. Keep shared files with their owner.

- [x] 3.1 Migrate account discovery, provider forms, logout and cleanup. Test configured providers, approved returns, guests, changed owners, denied requests and sign-in retry. Preserve Pages/History Guest.
- [x] 3.2 Migrate tea-collection and tasting service reads, selection, edits and saves. Update the Pages/History TeaList, TeaArchive and TeaRestoreFailure fixtures for discovery. Test archived selection, historical label recovery, exact retry across versions, purged receipts and pending conflicts. Preserve Pages/Live tasting Pending.
- [x] 3.3 Migrate history traversal, filters and trash, including frozen versions, bounded batches, interrupted pages and account changes. Test row-specific restore, failed confirmation and no automatic write retries. Check Pages/History Library and Bin.
- [x] 3.4 Migrate private review and sharing services. Verify separate opt-in, revocation, stale decisions, state changes and private deep links. Test Pages/Review Public and Pages/Privacy PrivateAndEmpty, NotesVisible and Retry and prove anonymous and signed-in public visits skip session and draft access.
- [x] 3.5 Integrate shell and entry points with a reversible client selection. Audit feature imports, typed promises, narrowing and the seven-file rule. Update the frontend guide with discovery, error handling and storage boundaries. Confirm no constructed API paths remain outside approved entry and contract code in v2 mode.

## 4. Verify each affected feature during implementation

After regeneration and the preceding integration work, feature owners verify their own callers and cases before marking them complete. One owner serializes updates to the generated pair, fixtures and report. Record each feature against its exact cases. A shared run can cover several owners only on identical source with all required cases present. Repeat after relevant edits, including runtime changes that leave generated bytes unchanged.

- [x] 4.1 From `frontend/` add independent valid examples and minimal invalid controls to `verification/openapi/cases/examples.mjs` for each response key. Check exact lookup, acceptance without mutation, rejection at the expected field, documented errors and empty responses. Extend `verification/api/coverage.mjs` and `verification/api/live/` with real requests and independent status, media, header, field, domain and validator execution assertions.
- [x] 4.2 Run `npm run typecheck`, `npm run verify:architecture` and focused Vitest service, domain and shared HTTP tests. Cover typed inputs, explicit promise and reader alias identity, injected readers, ignored JSON and failures. Recheck freshness against the same candidate.
- [x] 4.3 For `account` run `npm run api:test` and strict `npm run api:verify`. Check guest and member discovery, permitted provider targets, required CSRF, account switches and bodyless logout.
- [x] 4.4 For `tea-collection` run `npm run api:test` and strict `npm run api:verify`. Check typed list data, item controls, targets, Location, conditional edits and archive versus reactivation.
- [x] 4.5 For `tasting` run `npm run api:test` and strict `npm run api:verify`. Check wheel templates, tea selection and both save media on 201, 200 and 409. Verify exact pending bytes and invalid receipt handling.
- [x] 4.6 For `history` run `npm run api:test` and strict `npm run api:verify`. Check query templates, opaque page links, row-specific restore, consistent purge target and frozen entry versions.
- [x] 4.7 For `review` run `npm run api:test` and strict `npm run api:verify`. Check bookmarks, metadata and state controls, target-specific proof, 412 and the relocated action in a separate fixture run.
- [x] 4.8 For `sharing` run `npm run api:test` and strict `npm run api:verify`. Check separate enable and consent inputs, withdrawal, stale proof and a terminal public response with no private controls.
- [x] 4.9 For `shell` run `npm run api:test` and strict `npm run api:verify`. Check bootstrap and current-wheel discovery, known and missing relations, typed injections and no v1 fallback in v2 mode.

## 5. Prove the browser follows controls

After groups 3 and 4, the integration owner runs both modes against one candidate and retains sanitized traces and exact build identities.

- [x] 5.1 Run the same browser build against original and relocated targets. Disable the old action, change a continuation, exercise missing controls and inject a malformed result at the moved target. Require correct requests, strict failure handling and zero v1 product calls.
- [x] 5.2 Compare the complete journeys across versions including denied access, offline work and retry, locale changes, unavailable shares and restored records. Rehearse switching back on reload with no lost work or repeated writes. Document observed limits on compatible route moves.

## 6. Verify the integrated candidate

After the preceding groups, one integrator owns the combined report. Run on the same revision with an isolated gateway, synthetic admin and mock providers. Preserve unrelated work and existing visual references.

- [x] 6.1 Run `python3 testing/backend/verify.py`, its `--strict` form and `python3 testing/backend/upgrade.py` from the root. Verify fresh, populated and rollback behavior, authorization, CSRF, transactions, response privacy and query budgets. Record the seven design review answers with evidence and account for every intentional diff.
- [x] 6.2 From `frontend/` run `NEXT_PUBLIC_API_VALIDATION=strict npm run verify:frontend` including design verification and production build. Inspect the named existing stories with `npm run storybook` on desktop and phone in English, Ukrainian and Czech. Confirm unchanged controls, focus and error states. Run `npm run verify:journeys` against the disposable stack and record affected routes, failures and skips.
- [x] 6.3 Before sign-off repeat each feature check in group 4. Run `npm run api:check`, `npm run api:test` and strict `npm run api:verify` against the final source. Require CI to check the committed pair without repair. Record the revision, source and input fingerprints, templates, statuses, media, outcomes and gaps from `frontend/test-results/api-contract.json`. Use a fresh isolated database and real endpoints. Only identity providers may be simulated. Block completion on missing, stale, skipped, warning-only or failing evidence.
- [x] 6.4 Run `openspec validate drive-api-workflows-with-hypermedia --strict`. Review a scenario-by-scenario report with owners, paths, TypeScript decisions, readability, predictability, cohesion, coupling, exceptions with removal conditions, and outstanding gaps. Keep incomplete evidence visible and block the next step on regressions.
