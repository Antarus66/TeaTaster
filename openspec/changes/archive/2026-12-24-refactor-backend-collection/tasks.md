# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. Start from the passing preparation revision. Run alongside accounts and wheels. Preserve the serializer used by tasting submission.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Separate tea representations

Wait for `prepare-backend-feature-boundaries`. Own `backend/tea/features/collection/`, `backend/tea/teas.py` and `backend/tea/test_teas.py`.

- [x] 1.1 Check the public tea serializer import and inline input against the original schema. Add tests for unknown, read-only and update-only fields.
- [x] 1.2 Move tea type and update representations to `collection/serializers.py`. Check type lookup, blank names, optional producer and nullable year bounds.
- [x] 1.3 Keep archive and restore changes explicit. Test absent fields, explicit false and existing harvest year preservation. Check the original response fields.

## 2. Move the endpoints

After group 1, edit only the collection handlers, routes and tests. Use the existing shared pager and owner filter.

- [x] 2.1 Move type listing and tea creation into generic views. Check type ordering, owner assignment, guest rejection and protected admin writes.
- [x] 2.2 Move list and detail queries. Test active and archived scopes, equal-name page boundaries, owner isolation, method restrictions and unavailable cursors.
- [x] 2.3 Switch the feature routes. Remove `teas.py` when no callers remain. Check the existing inline save import, archive behavior and detail representation.
- [x] 2.4 Move all four collection tests. Add the collection test map under `testing/backend/test_moves/`. Check assertion parity and document the shared serializer in the package.

## 3. Check the collection branch

Wait for group 2. The coordinator owns the shared reference. Leave remaining model and admin changes for final integration.

- [x] 3.1 Test live tea corrections through private and shared history. Check that archive preserves history and prevents a new save with the archived tea.
- [x] 3.2 Run `collection.spec.js`, `privateLists.spec.js` and `save.spec.js` against the isolated stack. Check private cache headers on success and error.
- [x] 3.3 Run the backend command. Record test identities, API comparison and resolved findings in `verification.md`. Repeat the harness after the coordinator merges this branch.
