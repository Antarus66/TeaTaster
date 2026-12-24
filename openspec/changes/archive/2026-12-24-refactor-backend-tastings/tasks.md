# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. The coordinator must merge the accounts, collection and wheels changes before this change starts. All feature paths below start at `backend/tea/features/tastings/`.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Check the combined dependencies

Require all three incoming commits from the integration sequence. The tasting owner controls the old tasting module and tests.

- [x] 1.1 Check the merged revision with the full harness. Exercise sign-in, inline tea creation, publication and pinned reads together. Record the three input commits.
- [x] 1.2 Add tests for replay after archive, the same draft ID across owners, changed invalid input and a lost response. Run these tests against the old endpoint.
- [x] 1.3 Capture filtered and unfiltered history output, anonymous denials, metadata errors, query counts and receipt fields. Compare with the original API reference.

## 2. Define the feature contracts

After group 1, own serializers, fields, validators and their tests. Publish the names from design sections 1 and 3 inside the feature.

- [x] 2.1 Separate submission, result, summary, group, receipt and correction serializers. Compare generated component names and omitted fields with the reference.
- [x] 2.2 Extract strict integer, positive quantity and boolean checks. Test strings, bools, fractions, nonfinite values, nullability, rating bounds and note limits.
- [x] 2.3 Extract observation rules. Test infusion gaps, duplicate keys, untracked groups, repeated picks, foreign leaves and retired leaves on a pinned version.
- [x] 2.4 Use the wheel eligibility helper. Test invalid intensity keys, normalized duplicates, unrated picks, different groups and the 1 through 5 bounds.
- [x] 2.5 Document the service inputs and query results. Check that callers can import the published serializers without importing views.

## 3. Build the read path

After group 2, this group can proceed alongside group 4. Own `queries.py` and focused query tests. Keep shared endpoint files for group 5.

- [x] 3.1 Implement `active_tastings(user)` and the detail query. Check ownership, deleted rows, related data loading and compatibility with caller locks.
- [x] 3.2 Build filter options and card data separately. Test historical labels, inherited colors, repeated leaves, different IDs with equal names and deleted records.
- [x] 3.3 Implement every filter and date bound. Check local midnight across daylight saving, invalid zones, combined filters and the default UTC zone.
- [x] 3.4 Test descending time and ID order, totals and 20-item pages. Compare SQL query counts for one card and multiple cards. Exclude full wheels from list responses.

## 4. Build the write path

After group 2, this group can proceed alongside group 3. Own `services.py`, feature errors and transaction tests. Test with explicit inputs.

- [x] 4.1 Implement the owner lock and original input fingerprint. Check the original draft UUID handling and replay order before full input validation.
- [x] 4.2 Implement the new save path. Test owned active tea lookup, inline creation, version binding, sparse observation groups and strengths.
- [x] 4.3 Inject a failure during pick creation. Assert that no tea, tasting, group or pick survives. Race two identical requests on PostgreSQL.
- [x] 4.4 Check one 201 and one 200 with identical receipts. Check 409 for conflicting content. Check replay after archive and trash against the old behavior.
- [x] 4.5 Implement atomic corrections. Reject unknown, repeated and empty group edits. Check rollback after a later error and immutable picks, times and strengths.

## 5. Switch endpoints and consumers

Wait for groups 3 and 4. One owner edits `views.py`, `urls.py`, the original module, both legacy consumers and the test map.

- [x] 5.1 Map query results, service results and errors to the original HTTP responses. Compare schemas, examples, statuses, privacy headers and method handling.
- [x] 5.2 Switch `sharing.py` and `trash.py` to the new read contracts. Check public group output, owner-only management and trash summaries.
- [x] 5.3 Move the eight tasting tests and three timeline tests. Move the purge race into trash tests. Check all twelve identities and their assertions.
- [x] 5.4 Retire `tastings.py` and duplicate wheel traversal. Check imports, test discovery and the absence of a reverse import into sharing or trash.
- [x] 5.5 Run save, drafts, tracking, intensity, history, history filters, review and profile journeys. Check owner isolation and restore behavior with the current consumers.
- [x] 5.6 Run the backend command. Record query counts, concurrency outcomes and API results in `verification.md`. Repeat the consumer checks after merge before releasing sharing and trash.
