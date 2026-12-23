# Tasks

## 1. Contract and fixtures

The integrator owns shared examples, OpenAPI coordination and documentation. Groups 2 and 3 can start independently.

- [x] 1.1 Document the [page contract](design.md#agree-on-a-shared-contract-first), 100-ID purge cap and coordinated rollout in the API documentation. Inventory array consumers, Storybook fixtures and direct browser requests. Check first, final, empty and invalid examples in backend and frontend contract tests.
- [x] 1.2 Confirm reuse of existing design-system components, loading, failure, retry and confirmation states before touching consumers. Identify the History Bin, TeaList, TeaArchive, failure and Save stories for regression coverage.

## 2. Translation dependency

Work independently in frontend package files, i18n initialization and language tests. Coordinate shared lockfile edits through one owner.

- [x] 2.1 Update i18next and regenerate the lock. Check peer compatibility, run npm ci, npm audit --omit=dev and npm audit, and record resolution of GHSA-6jcc-5g8w-32mx and any remaining advisories.
- [x] 2.2 Verify initial render, English and Ukrainian switching, accessible labels, reload persistence, invalid preference and blocked storage using unit tests and browser/language.spec.js.

## 3. Private cache policy

Work independently on shared Django middleware and dedicated cache tests. Serialize settings edits with deployment hardening and leave its production-only configuration untouched.

- [x] 3.1 Apply private, no-store to personal tea, tasting and trash routes. Test successes, redirects, 204, validation, authentication, permission and missing-record errors. Preserve existing Vary values and exclude contradictory public directives.
- [x] 3.2 Check session, share issuance, public share, wheel and static asset policies for regressions. Confirm personal results cannot be reused after logout or account switching through the disposable gateway.

## 4. Bounded API operations

After group 1, own backend/tea list and purge code, endpoint tests and schema annotations. Work alongside group 5 against the agreed examples.

- [x] 4.1 Implement scoped cursor pagination for active teas, archived teas and trash. Test 0, 100, 101 and multiple pages, tied sort values, expired boundaries, malformed cursors, cross-filter and cross-owner use. Verify bounded queries and unchanged timeline and tea-type responses.
- [x] 4.2 Enforce the raw purge size and positive ID rules before locking. Verify 400 with zero deletion for empty, invalid and oversized inputs. Test 100 IDs, duplicates, mixed ownership, repeat submissions, concurrent restores and dependent record cleanup.
- [x] 4.3 Document page and error responses plus purge constraints in OpenAPI. Run spectacular --validate --fail-on-warn and compare generated shapes with group 1 examples.

## 5. Existing client workflows

After group 1, own the typed page reader, collection, Save and TastingBin consumers, browser mocks and affected story fixtures. Use existing interactions throughout.

- [x] 5.1 Fetch complete arrays sequentially. Test malformed pages, repeated cursors, duplicate IDs, failed later requests, stale results and account switches. Preserve active versus archived filtering and selection from later pages.
- [x] 5.2 Freeze the confirmed IDs and partition into sequential batches. Verify cancellation, 201 IDs across three calls, a middle failure, lost response, failed reload, retry and fresh confirmation. Ensure a new deletion never joins a previous confirmation.
- [x] 5.3 Update array-based mocks and direct API assertions. Keep matching Storybook fixtures synchronized. Verify existing archive, bin and Save flows, including failure, retry, focus and empty states.

## 6. Combined verification

After groups 1–5, one integrator owns the regression record and security report updates. Keep deployment staging tasks 5.3 and 5.4 pending.

- [x] 6.1 Run the Django suite, schema validation and isolated browser journeys for collection, save, history, sharing, language and sign-out. Verify two-account isolation, normal and throttled multi-page loads, restore and interrupted purge. Record latency, request counts and rollback steps.
- [x] 6.2 Inspect affected stories with npm run storybook on desktop and phone in both languages. Run npm run verify:design and the production frontend build. Record exact story IDs, outcomes and gaps without replacing baselines to pass checks.
- [x] 6.3 Update findings 6, 8 and 9 and their fix plan with verified results, compatibility notes and remaining checks. Preserve unrelated findings and the release block. Run strict OpenSpec validation.

## Verification record

See [local test evidence, story IDs and rollout constraints](verification.md). Staging remains pending in the separate deployment change.
