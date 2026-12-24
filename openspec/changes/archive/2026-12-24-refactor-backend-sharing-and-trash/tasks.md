# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. Use the combined tasting revision. The sharing and trash packages share a transaction contract. They must merge as one change.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Establish the lock and grant contract

Wait for `refactor-backend-tastings`. The sharing owner controls `backend/tea/features/sharing/services.py` and its operation tests.

- [x] 1.1 Check the legacy outcomes in design section 1 before extraction. Include missing headers, invalid consent, stale revisions and repeated deletion.
- [x] 1.2 Implement the locked-row revocation function. Test grant removal and one revision rotation for trash with and without a grant.
- [x] 1.3 Document lock order, ownership, revision comparison, transaction scope and results. Test rollback after revocation and before the tasting update.

## 2. Separate public and private sharing

After group 1, work inside `features/sharing/` alongside group 3. Reserve old modules and shared tests for group 4.

- [x] 2.1 Implement owner queries, issue, consent and revoke. Check no mutation on GET, idempotent POST and DELETE, conflict precedence and no unintended revision change.
- [x] 2.2 Separate the public query and serializers. Check the exact allowlist with and without notes, both tracking modes, per-occurrence strengths and the pinned wheel.
- [x] 2.3 Move the views and header declarations. Check guest reads, owner writes, missing CSRF, a foreign session, unsupported methods and private cache directives.
- [x] 2.4 Check unknown, revoked, replaced, trashed and deleted links. Require identical unavailable responses. Check no-store and the existing log filter.

## 3. Separate tasting trash

After group 1, work inside `features/tastings/trash/` alongside group 2. Use the existing locked-row function without edits.

- [x] 3.1 Move trash listing to the shared pager. Test descending ties, cursor ownership, 100-item boundaries and the original query budget.
- [x] 3.2 Implement trash and restore in one transaction per request. Test state mismatches, private restoration and the old link after reissue.
- [x] 3.3 Move purge validation and deletion. Check empty, duplicate, malformed, oversized and out-of-range batches. Preserve the limit before deduplication.
- [x] 3.4 Exercise restore versus purge with independent connections. Check the original race test and retention of foreign rows, unrelated teas and wheels.

## 4. Integrate both lifecycle paths

Wait for groups 2 and 3. One owner switches both URL modules and retires the old modules.

- [x] 4.1 Switch handlers for management, public review, trash, restore and purge. Check route resolution, operation IDs, schemas and headers.
- [x] 4.2 Move all seven sharing tests into the feature. Record the mapping. Retain the 0008 to 0009 cleanup case and restore the latest migration state.
- [x] 4.3 Race two issuers and then race issue against trash. Require one grant for concurrent issue and none after trash commits.
- [x] 4.4 Retire the old modules after an import scan. Check the acyclic graph and absence of direct HTTP dependencies in services.
- [x] 4.5 Run `share.spec.js`, `privateLists.spec.js`, `history.spec.js` and `review.spec.js`. Check revocation, focus refresh, anonymous isolation and interrupted purge.
- [x] 4.6 Run the backend command. Record evidence without tokens or private notes in `verification.md`. Repeat lifecycle checks after merge before the model move.
