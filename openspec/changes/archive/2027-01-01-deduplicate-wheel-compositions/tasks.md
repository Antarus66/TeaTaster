# Tasks

## 1. Establish the compatibility baseline

No other change must land first. The backend inventory and independent browser fixtures can proceed together. Agree the ID and revision examples before groups 2 and 3.

- [x] 1.1 Record the checkout, local edits, migration leaf, seed callers, data readers and active overlaps in this change's verification notes. Confirm the wheel, tasting, sharing and deployment owners agree on migration and generated file ownership.
- [x] 1.2 In `backend/tea/features/wheels/tests/`, build fresh and populated fixtures including customized, hidden, retired and pending edits. Assert the starting ordered signatures, stock 48-ID overlap, original 144-aroma edition, old Lotus, independent settings and immutable publication inventory.
- [x] 1.3 Add tests that fail on duplicated active groups, separate frozen trees for the same revision, missing or inverted bindings, and an unintended third composition. Check each failure using a deliberate invalid fixture.
- [x] 1.4 Record the agreed public revision and private artwork tuple for current Lotus after checking collisions. Prepare independent old and new examples, invalid combinations, historical screenshots and the exact Storybook IDs. Verify they distinguish identical trees with different artwork.

## 2. Establish the shared persistence and reader contract

After group 1, one backend owner controls the migration chain, `backend/tea/features/wheels/`, discovery and the seed command. Prepare readers before activation. Group 3 can use the agreed examples independently.

- [x] 2.1 Add protected composition identities, composition-owned family placements, immutable revisions and sparse display overrides. Test unique names, parent scope, order, ring eligibility, invalid overrides and the exclusive `room` binding. Stage required constraints so pre-upgrade rows can be read during backfill.
- [x] 2.2 Implement one pinned root reader for legacy and shared publications. Update serializers, translation review and snapshot checks. Compare legacy roots, IDs, published times and review digests before and after the reader change.
- [x] 2.3 Update the permitted callers in tastings and sharing. Exercise write validation, exact retry, mixed history, owner detail, anonymous allowlists and revocation. Verify stable query counts with multiple publications and unchanged account export IDs.
- [x] 2.4 Preserve historical migration imports and Django model, command and admin discovery. Run migration tests from an empty database and the previous leaf. Update the relational model and reader contracts in `openspec/architecture.md` and review them against those tests.

## 3. Prepare the shared frontend readers and previews

After group 1, one frontend owner controls `frontend/src/shared/models/wheel/`, the design system and the consuming features. Complete shared work before screen integration. Coordinate the publication tuple with group 2.

- [x] 3.1 Extend the pure resolver and validation tests for legacy and current Lotus, grouped structure, current public reads without edition metadata and invalid tuples. Verify an unsupported revision fails safely and a shared tree never selects a renderer by count.
- [x] 3.2 Reuse the existing wheel, preview and profile components, controls and tokens. Test stable family motifs and localized captions, matching still and animated samples, 136 selectable outer aromas, and the historical inner rings. Document coverage in `frontend/src/design-system/Components.md`.
- [x] 3.3 Add permanent typed examples for current and historical Lotus, a locked sample, unavailable data and the Shino variant. Retain prior story IDs. Inspect full wheel, profile and tower through `npm run storybook` on desktop and phone in English, Ukrainian and Czech, including keyboard, touch and reduced motion.
- [x] 3.4 Exercise tasting's existing refresh, switch and undo behavior. Test same-composition selections, cross-composition losses, offline drafts, stale responses, generation changes and pending saves. Verify the review, history and public callers retain pinned output.
- [x] 3.5 Check the feature-level operation aliases, explicit service outputs and shared validators. Add independent examples in `frontend/verification/openapi/cases/` and strict cases in `frontend/verification/api/` for the operation matrix in the design. Verify exact method, template, status, media, field values, rejection location and validator execution. Run typecheck and architecture checks.

## 4. Consolidate current data and publication

Complete groups 2 and 3 before enabling the new publications. Keep migration, administration, seed and publication changes serialized under the backend owner. Use only disposable data for rehearsal.

- [x] 4.1 Add a preflight report for ordered leaf IDs, group boundaries, colors, localization, retired or missing nodes, pending edits and legacy references. Test matching counts with changed IDs, translated names and reordered leaves. Confirm an ambiguous case reports the offending wheel without writes.
- [x] 4.2 Implement the guarded atomic backfill and final constraints. Verify one `TeaWheel` with 60 placements and 136 memberships, one `TeaRoom` with its reference tree, and the exclusive rule across all six current wheel keys. Verify every new non-room wheel shares the same active revision and a wrong assignment fails.
- [x] 4.3 Preserve sparse design differences and historical identities. Remove proven redundant active links and unused duplicate stock groups. Audit for residual copies and compare every prior pinned result, local setting, grant, translation and share against the baseline.
- [x] 4.4 Stop Tea Room edits from republishing Lotus. Implement shared explicit publication and independent artwork changes through existing protected admin operations. Test reference-only changes, visibility, default and order, unauthorized access, CSRF, stale writers, simultaneous publishers and a failure on the final bound wheel.
- [x] 4.5 Reconcile `seed_wheel` and legacy restore handling. Verify fresh setup, two repeat runs, custom data protection and rollback without reintroducing a copy or rewriting a pinned version. Document conflict recovery and verify the procedure with a populated backup.
- [x] 4.6 Run `python3 testing/backend/verify.py` and `python3 testing/backend/upgrade.py` from the root. Record both backend modes, manual review against the seven design questions, callers, scenario evidence, skips and any exceptions. Confirm historical adapters, ownership, queries and rollback work on the integrated revision.

## 5. Verify the API on the updated development gateway

After group 4, reserve one writer for the generated pair under `frontend/src/shared/`. Use the same candidate and independent fixture inputs throughout. One full strict run can supply evidence for multiple features if each case is recorded.

- [x] 5.1 From `frontend/`, run `npm run api:generate` and `npm run api:check` against the updated development API. Inspect generated types and validators together, record fingerprints and investigate any unexpected wire change.
- [x] 5.2 For wheels and the home preview, run `npm run api:test` and strict `npm run api:verify` after generation. Verify current and pinned responses, enabled and hidden choices, localized trees, missing IDs and unsupported revisions.
- [x] 5.3 For tasting and drafts, run `npm run api:test` and strict `npm run api:verify`. Check current and historical saves, valid and forbidden choices, access gates and identical 201 then 200 replay receipts.
- [x] 5.4 For history and owner review, run `npm run api:test` and strict `npm run api:verify`. Verify mixed editions, filters, scoped detail, historical labels, recorded strengths and owner isolation.
- [x] 5.5 For sharing, run `npm run api:test` and strict `npm run api:verify`. Check current and earlier public wheel output, authorized and revoked reads and absence of private fields. Retain the operation evidence from `frontend/test-results/api-contract.json`.

## 6. Check the integrated revision

After group 5, use the same reviewed checkout for completion. Coordinate with deployment owners only for isolated grant, backup and restore checks. No live release is part of these tasks.

- [x] 6.1 From `frontend/`, run `npm run verify:design`, `npm run verify:frontend` and affected gateway journeys for editions, ordering, styles, availability, saves, recovery, history and public review. Check both flag states and tier access. Compare prior story identities and visual boards without replacing baselines to clear failures.
- [x] 6.2 Repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` before completion for every feature in 5.2–5.5. After any contract edit repeat generation and the affected checks. Require current results for every variant.
- [x] 6.3 Rehearse migration, re-seeding and recovery with separated database roles. Record final storage counts, historical comparisons, backend and frontend reviews, TypeScript decisions, design and gateway evidence, and exceptions with owner, scope, reason, evidence and removal condition. Block sign-off on missing checks, drift or unresolved data conflicts.

## Integrated evidence

See the [shared integration report](../2027-01-01-manage-named-wheels/integration.md) for the dependency order, capability checks, database recovery, registry and renderer reviews, Storybook comparisons, strict API matrix and gateway results.
