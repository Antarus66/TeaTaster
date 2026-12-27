# Tasks

## 1. Capture the nine failures before changing the service

Start here. One harness owner coordinates testing/backend with the Czech comparison and the OpenAPI tooling work. Feature owners can prepare independent failing fixtures against the unmodified API.

- [x] 1.1 Pin the working source, revision and generated input fingerprint. Compare a clean checkout with the serving candidate, including Choice.cs and CardChoice.cs. Coordinate Czech migrations and serializers with their owner. Separate existing translation test failures from any new migration, boundary or HTTP regression. Require a reproducible clean baseline for acceptance. Run both backend verifier modes, record existing failures and reproduce all nine rows of [the design](design.md#context) separately.
- [x] 1.2 Add failing save, purge and share lifecycle tests with real transactions, concurrent requests and rollback injection. Demonstrate the duplicate inline tea, stale deletion and reissued URL on the old build in disposable data.
- [x] 1.3 Add HTTP cases for both creation headers, first session inspection, repeated archival, the four HEADs, OPTIONS and preconditions. Compare each actual status and body with the advertised OpenAPI variant, including invalid consent, public 404 and save 409.
- [x] 1.4 Extend the harness and compatibility guide with an independently reviewed diff per changed case. Preserve the old probe, digests, test identities and Czech coverage. Prove an unexpected field, route, header, missing case and weakened assertion each fail.

## 2. Protect saves and trash

After group 1, tastings owns receipt recognition and the shared migration writer. Coordinate the accounts backfill in 3.1. Only trash owns transitions and purge.

- [x] 2.1 Add owner-scoped purged receipts and trash versions, migrations and model discovery. Backfill distinct versions only for current trash. Check fresh and populated installations, uniqueness, erasure and unchanged existing grant and draft identities.
- [x] 2.2 Resolve purged receipts before full validation in the locked save transaction. Test exact, changed, concurrent, cross-owner, archived-tea and inline replays with unchanged counts and no dead detail links.
- [x] 2.3 Rotate entry versions on each new trash occurrence and clear on restoration. Test original share revocation, private restoration, sorted pages, rollback and exclusion from active and public responses.
- [x] 2.4 Validate version maps and 1–100 IDs, then lock owner and matching trash rows in order. Record receipts and purge atomically. Test stale and mixed batches, missing proof, duplicates, races with restore and save, and failure between writes. Document payloads and retry boundaries in backend/PRIVATE_API.md.

## 3. Correct identity, archival and sharing

After group 1 these owners can work independently. Serialize migration files with 2.1 and share the existing locked revocation interface with 2.3.

- [x] 3.1 In accounts provision on successful login, backfill without replacing IDs and remove writes from session lookup. Test login races, all providers, guests, missing identity, role, CSRF and read-only repeated GET and HEAD. Document the invariant and upgrade check.
- [x] 3.2 In collection lock the scoped row, apply supplied edits and avoid resetting archived_at. Test simultaneous edits, repeated archive and restore, preservation of year and historical references. Document the transition rules.
- [x] 3.3 In sharing issue strong ETags, condition all writes under lock and retain the guarded v1 compatibility input. Test missing, weak, wildcard, malformed, multiple, dual, stale and current proofs before consent parsing. Confirm repeated issue, withdrawal, reissue and default-hidden notes. Document the transition from X-Share-Revision.
- [x] 3.4 Update affected test callers including testing/deployment/application.py and gateway fixtures to read proof before writing. Retain explicit negative legacy cases. Check anonymous access, member isolation, no-store and revocation without logging tokens.

## 4. Complete v1 HTTP and browser integration

After groups 2 and 3, the contract owner serializes the affected views, schema and generated outputs. Complete shared HTTP before feature adapters. Keep the existing design system and story fixtures aligned.

- [x] 4.1 Add Location on both primary creates, HEAD in accounts, wheels and readiness, and accurate Allow and Accept-Patch on relevant views. Verify via the gateway including slash handling, 404, 405 and internal 503. Update the interface guide.
- [x] 4.2 Correct response definitions and request limits for all 23 operations including wheel structures, consent, purge and public omissions. Run spectacular validation, compare actual error variants and verify Swagger UI and ReDoc. Record the reviewed schema and HTTP deltas without replacing references.
- [x] 4.3 Replace the four conflict gap rules in inventory, dispatch, examples and live coverage with checked error bodies. Scope receipt checks to 200 and 201. Retire wheel, trash, session and consent exceptions only with the controls in the design. Verify the corrected skill examples and compile failures for omitted proof and malformed consent.
- [x] 4.4 Validate the served OpenAPI with `python manage.py spectacular --validate --fail-on-warn --format openapi-json` in the development API container. From `frontend/` on Node 24, point TEA_SCHEMA_PORT to that gateway and run `npm run api:generate` then `npm run api:check`. Review operation keys, required fields and matching input fingerprints in `src/shared/types/schema.ts` and `src/shared/http/validation/validators.mjs`. Keep the pair together.
- [x] 4.5 Extend shared HTTP with per-request status and header capture and checked If-Match input. Preserve the service response alias, CSRF, ignored JSON and empty results. Test concurrent reads and missing or malformed proof.
- [x] 4.6 Migrate sharing services and the privacy hook to current proof, including the second consent request. Verify stale writes never retry automatically. Verify Pages/Review Public and Pages/Privacy PrivateAndEmpty, Active, NotesVisible and Retry with current fixtures and gateway journeys.
- [x] 4.7 Keep entry_version through historyService and purgeConfirmed. Type the frozen ID and UUID map with the generated PurgeBody. Test 201 items in three batches, unsafe integers, stale entries, partial traversal, lost response and owner changes. Verify Pages/History Bin and existing reload and reconfirmation paths.
- [x] 4.8 Verify the tasting service acknowledges a matching purged receipt exactly once and preserves conflicting local work. Check Pages/Live tasting Pending and Pages/History Library, TeaList, TeaArchive and TeaRestoreFailure. Update upgrade and rollback instructions and rehearse denial of unguarded old clients before reopening writes.

## 5. Verify each affected feature during implementation

After regeneration and the preceding integration work, feature owners verify their own callers and cases before marking them complete. One owner serializes updates to the generated pair, fixtures and report. Record each feature against its exact cases. A shared run can cover several owners only on identical source with all required cases present. Repeat after relevant edits, including runtime changes that leave generated bytes unchanged.

- [x] 5.1 From `frontend/` add independent valid examples and minimal invalid controls to `verification/openapi/cases/examples.mjs` for each response key. Check exact lookup, acceptance without mutation, rejection at the expected field, documented errors and empty responses. Extend `verification/api/coverage.mjs` and `verification/api/live/` with real requests and independent status, media, header, field, domain and validator execution assertions.
- [x] 5.2 Run `npm run typecheck`, `npm run verify:architecture` and focused Vitest service, domain and shared HTTP tests. Cover typed inputs, explicit promise and reader alias identity, injected readers, ignored JSON and failures. Recheck freshness against the same candidate.
- [x] 5.3 For `account` run `npm run api:test` and strict `npm run api:verify`. Check session guest and member, missing identity 503, required nullable user and CSRF, read-only HEAD and 204 logout.
- [x] 5.4 For `shell` run `npm run api:test` and strict `npm run api:verify`. Check current wheel via the shell service, required revision, translated labels and invalid root rejection.
- [x] 5.5 For `tea-collection` run `npm run api:test` and strict `npm run api:verify`. Check tea types, both cursor lists, detail, create Location and repeat archive. Validate ignored 201 and 200 JSON.
- [x] 5.6 For `tasting` run `npm run api:test` and strict `npm run api:verify`. Check wheel reads, selection, owner and exact pending input. Require identical receipts on 201 then 200 and after purge, validated 409 on change and no duplicate tea.
- [x] 5.7 For `history` run `npm run api:test` and strict `npm run api:verify`. Check filters, choices and trash-only versions. Verify 204 restore and purge, 400 for unpaired IDs and 409 for stale entries. Preserve frozen batches.
- [x] 5.8 For `review` run `npm run api:test` and strict `npm run api:verify`. Check detail GET and metadata PATCH including the wheel, group identity, live tea, 204 trash and denial after trash.
- [x] 5.9 For `sharing` run `npm run api:test` and strict `npm run api:verify`. Check issue, consent and withdrawal with If-Match, returned JSON, legacy 409, 400, 412, 428 and public omission with and without consent.

## 6. Verify the integrated candidate

After the preceding groups, one integrator owns the combined report. Run on the same revision with an isolated gateway, synthetic admin and mock providers. Preserve unrelated work and existing visual references.

- [x] 6.1 Run `python3 testing/backend/verify.py`, its `--strict` form and `python3 testing/backend/upgrade.py` from the root. Verify fresh, populated and rollback behavior, authorization, CSRF, transactions, response privacy and query budgets. Record the seven design review answers with evidence and account for every intentional diff.
- [x] 6.2 From `frontend/` run `NEXT_PUBLIC_API_VALIDATION=strict npm run verify:frontend` including design verification and production build. Inspect the named existing stories with `npm run storybook` on desktop and phone in English, Ukrainian and Czech. Confirm unchanged controls, focus and error states. Run `npm run verify:journeys` against the disposable stack and record affected routes, failures and skips.
- [x] 6.3 Before sign-off repeat each feature check in group 5. Run `npm run api:check`, `npm run api:test` and strict `npm run api:verify` against the final source. Require CI to check the committed pair without repair. Record the revision, source and input fingerprints, templates, statuses, media, outcomes and gaps from `frontend/test-results/api-contract.json`. Use a fresh isolated database and real endpoints. Only identity providers may be simulated. Block completion on missing, stale, skipped, warning-only or failing evidence.
- [x] 6.4 Run `openspec validate fix-v1-api-contracts --strict`. Review a scenario-by-scenario report with owners, paths, TypeScript decisions, readability, predictability, cohesion, coupling, exceptions with removal conditions, and outstanding gaps. Keep incomplete evidence visible and block the next step on regressions.
