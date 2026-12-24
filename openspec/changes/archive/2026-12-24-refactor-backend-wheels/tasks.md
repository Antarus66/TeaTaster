# Tasks

Use the [design](design.md) for file contracts. Use the [integration sequence](../2026-12-24-refactor-backend-by-feature/design.md) for shared checks. Start from the passing preparation revision. Run alongside accounts and collection. Reserve a separate catalog for publication tests.

Run the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) before and after the merge. Require zero differences from `4e25840`. Record the result in `verification.md`. Stop dependent work if any comparison fails or lacks evidence.

## 1. Separate snapshot reads and seed data

Wait for `prepare-backend-feature-boundaries`. Own `backend/tea/features/wheels/` and the old wheel, catalog and catalog test files.

- [x] 1.1 Capture the original tree structure, IDs within a database, bilingual labels, colors and ring membership. Compare the original and print fixtures separately.
- [x] 1.2 Implement the two readers from design section 2 in `snapshots.py`. Compare eligibility and inherited colors with both existing tasting helpers.
- [x] 1.3 Move asset loading and initialization to `seeding.py`. Check package paths in the built image and mounted stack. Preserve all frozen assets byte for byte.
- [x] 1.4 Exercise both initialization steps twice. Check the original 14 branches, print expansion to 16, stable IDs and preserved custom edits.

## 2. Separate publication and administration

After group 1, own the catalog registration in `tea/admin.py` and the seed command. Leave other admins unchanged.

- [x] 2.1 Move head locking, revision checks, sibling order and publication to `services.py`. Test invalid parents, cycles, immutable kind and missing translations.
- [x] 2.2 Test two simultaneous publishers with separate connections. Require one winning version. Retarget the failure patch and prove atomic rollback.
- [x] 2.3 Move the form and catalog admin into the feature. Test stale forms, restricted deletion, retirement, restoration and the existing admin paths.
- [x] 2.4 Update `tea/management/commands/seed_wheel.py`. Run the original command on fresh and populated installations. Check the version and node counts.

## 3. Switch all consumers

After group 2, own only the import edits listed in design section 3 outside the feature. Coordinate the deployment fixture with its owner.

- [x] 3.1 Move current and historical GET handlers. Check anonymous access, unknown versions, no-store and the original OpenAPI example.
- [x] 3.2 Switch catalog imports in tests, shared fixtures and the deployment fixture. Remove the old modules after a complete import and patch scan.
- [x] 3.3 Move the seven catalog tests. Record their destinations in the wheels test map. Document the two reader contracts. Check original assertion coverage.
- [x] 3.4 Run the catalog, history and tasting tests. Run `publication.spec.js` with mock OAuth and a disposable administrator. Require an actual test run.
- [x] 3.5 Run the backend command. Record results and resolved findings in `verification.md`. Check deployment fixture imports and the harness after the coordinator merges this branch.
