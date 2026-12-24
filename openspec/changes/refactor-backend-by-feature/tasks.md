# Tasks

Use the [integration sequence](design.md) for all merges. This is the last change. Keep one integration owner. Test the same candidate revision across all independent checks.

Run the [contract checks](design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Check every incoming merge

Wait for `refactor-backend-sharing-and-trash` and the complete dependency chain in design section 1. The integrator owns this review.

- [x] 1.1 Record the original revision, harness commit and six incoming refactor commits in `verification.md`. Check branch ancestry and the combined results after each merge.
- [x] 1.2 Run the default backend command. Compare remaining strict findings against the reference. Resolve unexplained differences before moving any models.
- [x] 1.3 Build a synthetic populated database with the original code. Record stable identities, links, history, grants, permissions and signed state as specified in design section 5.
- [x] 1.4 Inventory model labels, tables, relations, constraints, indexes, defaults, admin registrations and reverse names. Save the comparison inputs without secret values.

## 2. Move models and administration

After group 1, use one writer for all model files, admin registrations and imports. Avoid partially registered intermediate revisions.

- [x] 2.1 Define each model in the feature from design section 3. Use lazy references where necessary. Check field and relation parity for all ten models.
- [x] 2.2 Replace root definitions with explicit imports. Preserve `tea.models.share_token` and its callable identity. Test fresh Django discovery and the historical migration import.
- [x] 2.3 Move remaining admin classes to their owners. Register each once through `tea.admin`. Test read-only inspection, staff denial, superuser access, catalog edits and tea restrictions.
- [x] 2.4 Replace internal registry imports with direct feature interfaces where appropriate. Check the dependency graph and import every entry point in a fresh process.
- [x] 2.5 Run migration replay and the dry run. Compare all nine original migrations byte for byte. Require zero new migrations, duplicate content types or permission changes.

## 3. Complete the source audit

After group 2, this group can proceed alongside group 4. Own application files, configuration, commands and tests. Leave harness policy to group 4.

- [ ] 3.1 Inventory every backend path against design section 4. Check that the root has only the documented entry points and infrastructure directories.
- [ ] 3.2 Audit settings, database grants, readiness, ingress, production, logging, caching and server entry points. Resolve style findings. Test unchanged configuration and middleware order.
- [ ] 3.3 Check package imports, management commands, seed paths, Docker context, templates, dependency pins and API documentation. Record each unchanged item or necessary edit.
- [ ] 3.4 Run Ruff across configuration, application code, commands and tests. Correct every remaining finding without editing historical migrations. Check the configured formatting and lint rules.
- [ ] 3.5 Scan the repository for obsolete module imports, dotted settings, patches and test helpers. Exercise every external consumer. Preserve historical compatibility paths.
- [ ] 3.6 Review service ownership, simple CRUD, query isolation, public field lists and shared code. Check role names against the original schema. Record manual review results.

## 4. Prepare strict checks and coverage

After group 2, this group can proceed alongside group 3. Own `testing/backend/`, backend guidance and the coverage inventory. Reserve the default switch for group 5.

- [ ] 4.1 Test an empty allowance set in both modes. Add failing fixtures for new findings, stale exemptions, missing tests and attempted allowance restoration.
- [ ] 4.2 Review the original test identities and every relocation file. Require exactly one discovered replacement per original test. Inspect the moved assertions and preserve additional tests.
- [ ] 4.3 Generate `coverage.md` from the scenario inventory. Reconcile all 17 original specifications and 396 headings. Keep new, superseded and pending requirements traceable.
- [ ] 4.4 Add a separate section for the harness and applicable active changes. Test that incomplete evidence remains visible and cannot produce a full pass.
- [ ] 4.5 Update the architecture reference and backend instructions to reflect actual paths and final policy. Check links from both agent entry points. Preserve all UI instructions.

## 5. Freeze the candidate

Wait for groups 3 and 4. Only the integrator controls the allowance file, default policy and final source revision.

- [ ] 5.1 Run `python3 testing/backend/verify.py --strict`. Require zero source findings before retiring the legacy entries. Investigate any compatibility failure separately.
- [ ] 5.2 Remove resolved allowances without rewriting the original contracts. Make strict enforcement the default. Check default and explicit strict behavior on valid and invalid fixtures.
- [ ] 5.3 Record one candidate commit. Run both command modes on a clean checkout. Require all backend stages and original tests to pass. Check that neither mode changes the reference.

## 6. Check database and HTTP compatibility

After group 5, run alongside groups 7 and 8. Use separate database copies. Record results in `backend-results.md` beside this plan.

- [ ] 6.1 Run migrations, both seed steps and the full PostgreSQL suite from an empty volume. Check repeated initialization, grant migration and transaction rollback.
- [ ] 6.2 Run the candidate on a copy of the populated database. Compare model rows, IDs, versions, ordinals, relationships, permissions and the migration ledger.
- [ ] 6.3 Exercise a previous session, cursor, pending save, active link, revoked link and restored tasting. Compare old and new responses under matching synthetic settings.
- [ ] 6.4 Exercise writes with the candidate. Start the original code against a copy of that result. Check backward reads without migrations or data edits.
- [ ] 6.5 Compare all 23 original operations, schemas, docs, non-schema routes, redirects, authorization, error bodies and cache headers. Repeat concurrency and query budget checks.
- [ ] 6.6 Check the original contract table against the candidate and the original Git revision. Require full runtime comparisons and zero differences across every merge.

## 7. Check all browser and frontend behavior

After group 5, run alongside groups 6 and 8. Own isolated frontend outputs and `frontend-results.md`. Use the original reference images.

- [ ] 7.1 Install locked frontend packages with Node 24 and Playwright Chromium. Run `npm run verify:design`. Record lint, types, unit, catalog, accessibility and all 19 board results.
- [ ] 7.2 Run `npm run build` separately. Inspect live, history and public review stories on desktop and phone in both languages. Record any differences without replacing baselines.
- [ ] 7.3 List all browser tests. Run every journey except publication against a fresh mock stack with `BASE_URL` and `MOCK_OAUTH=1`. Record unexpected skips and failures.
- [ ] 7.4 Run publication separately with a fresh catalog and temporary administrator. Compare the union of executed tests with discovery. Require no missing journeys.
- [ ] 7.5 Review uncovered scenarios manually. Check drafts, offline recovery, history, sharing, accessibility, layouts and profile parity. Record case IDs and reproducible evidence.

## 8. Check runtime and deployment environments

After group 5, run alongside groups 6 and 7. Own disposable stacks and `platform-results.md`. Serialize any conflicting listener or build.

- [ ] 8.1 Test clean startup, persistence after restart, local reload, built image isolation, mock isolation and the legacy GitHub callback. Check readiness during database and migration failures.
- [ ] 8.2 Run the deployment unit tests from design section 7. Check production settings, provider adapters, gateway policies and release decisions.
- [ ] 8.3 Run the disposable deployment rehearsal. Check database permissions, restoration, admin access, cookies, CSRF, redirects, throttling and event redaction.
- [ ] 8.4 Run the privacy rehearsal separately. Check policy modes, browser controls and public link protection. Record external staging gaps without changing release approval.
- [ ] 8.5 Check that each run removed only its disposable resources. Compare existing developer services and volumes with their initial inventory.

## 9. Decide whether behavior matches

Wait for groups 6 through 8. The integrator owns `coverage.md`, `verification.md` and the final decision.

- [ ] 9.1 Reconcile all three reports against one candidate commit. Repeat affected checks after any code edit. Reject stale, missing or conflicting evidence.
- [ ] 9.2 Map each requirement and scenario to an executed test or manual result. Report pass, fail, blocked and unverified counts per specification. Explain every skip.
- [ ] 9.3 Compare failures with the original revision under identical conditions. Correct regressions in the owning change. Leave unresolved scenarios open without claiming full parity.
- [ ] 9.4 Run `openspec validate --all --strict`. Check the final diff, references, migration history and test coverage. Preserve unrelated work and existing UI approvals.
- [ ] 9.5 Record the last passing revision, rollback procedure and remaining external dependencies. Require passing evidence for every applicable scenario before declaring complete parity. Give the frontend integrator the exact backend commit and evidence. Distinguish backend acceptance from pending combined checks.
