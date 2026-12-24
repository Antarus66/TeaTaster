# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. The harness must pass before any file moves. All application paths below start at `backend/` unless stated otherwise.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Preserve the application reference

Wait for the implementation of `establish-backend-architecture`. The preparation owner controls the comparison code in `testing/backend/`.

- [x] 1.1 Check the harness commit and reference revision against `4e25840`. Record any source drift in `verification.md` before proceeding.
- [x] 1.2 Run `python3 testing/backend/verify.py`. Require the 38 original tests and 23 API operations. Record remaining findings from `--strict`.
- [x] 1.3 Capture route resolution, reverse names, HTTP methods and readiness states in tests. Run them against the original code first.
- [x] 1.4 Check how the harness compares test identities. Add the relocation support from design section 4 if necessary. Test missing, skipped, duplicate and valid targets.
- [x] 1.5 Document how each worker records test moves and resolved allowances. Prove that the original reference remains unchanged.
- [x] 1.6 Build the comparison cases for all 23 operations and routes outside OpenAPI. Check identical results on two original installations.
- [x] 1.7 Test the comparison with deliberate response, OPTIONS, header, schema and database differences in disposable fixtures. Require each difference to block acceptance.
- [x] 1.8 Connect the comparisons to the required backend check. Test a missing comparison and a changed reference. Require both failures before any move.

## 2. Extract shared code

After group 1, use `tea/common/` and the files in design section 2. Keep the edits to legacy callers together.

- [x] 2.1 Move strict input handling into `common/serializers.py`. Test unexpected fields, nonobjects and read-only input in all three consumers.
- [x] 2.2 Move the owner filter into `common/permissions.py`. Test anonymous, authenticated, foreign and alternate owner fields. Update every caller to pass a user.
- [x] 2.3 Separate the page representations from cursor processing. Test active, archived and trash scopes with equal sort keys. Check old cursors against the new reader.
- [x] 2.4 Retire `pages.py` after switching both consumers. Run the private API tests for malformed cursors, page sizes, headers and query counts.
- [x] 2.5 Extract the tea and wheel serializers to their feature packages. Check inline saves, archived output, pinned results and the exact generated components.

## 3. Separate fixtures and routes

After group 2, the preparation owner controls project routing, feature URL modules and shared tests. Coordinate the deployment fixture with its existing owner.

- [x] 3.1 Replace `tea/tests.py` with the test package in one commit. Move account, admin and private API cases as specified. Check discovery from a fresh process.
- [x] 3.2 Extract the OAuth and tasting helpers into `tea/tests/fixtures.py`. Update all browser, deployment and test imports. Prove that helpers do not query the database on import.
- [x] 3.3 Record the moved test IDs in the preparation map. Check that the original assertions still run exactly once.
- [x] 3.4 Move readiness logic into `config/health.py`. Separate the HTTP and schema definitions from URL registration. Test healthy, unavailable and pending migration responses.
- [x] 3.5 Compose the six URL modules through `tea/urls.py`. Leave each route on its current handler. Compare every route, reverse name and API operation.
- [x] 3.6 Check the mock stack and the base image separately. Exercise the mock login, readiness and documentation routes. Check that production excludes the mock entry point.

## 4. Release the common revision

Wait for groups 1 through 3. The coordinator controls the shared reference and integration branch.

- [x] 4.1 Run the harness and focused browser checks. Inspect the migration history, test map, API diff and original findings. Record results in `verification.md`.
- [x] 4.2 Merge the preparation commits after review. Remove only resolved allowances. Repeat the harness on the combined revision.
- [x] 4.3 Record one passing commit for accounts, collection and wheels. Check that all three assignments use this commit and disjoint write paths.
