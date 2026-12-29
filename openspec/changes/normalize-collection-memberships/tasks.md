# Normalize collection memberships

## 1. Account for all source material

Require separate-sensory-vocabulary with exact identity and reference parity. Archival provenance review and independent fixture capture may run together. Reserve the backend harness changes for one integrator.

- [x] 1.1 Record the verified migration state and build a source comparison in the backend harness. Verify that missing dormant entries, duplicate dispositions and changed local labels fail even when published roots still match.
- [x] 1.2 Implement a read-only reconciliation plan for placed members, reference sources, unplaced drafts and legacy WheelFamily rows. Test custom counts, root leaves, hidden children, empty branches and ambiguous ownership without altering the database.
- [x] 1.3 Document the provenance test for the 16 unplaced Minimalist families and 144 links. Compare original labels, positions, keys and historical versions. Test an edited lookalike and prove it cannot be archived as stock.

## 2. Establish independent placements

After group 1 one wheels owner controls migrations, constraints, discovery, assembly and the write cutover. Use the existing descriptor interface without parallel edits to the vocabulary.

- [x] 2.1 Replace family exclusivity with collection-scoped placement and same-collection parent references. Test reuse across both collections, draft and root-holder constraints, root position collisions, foreign parents and cycles at commit.
- [x] 2.2 Introduce ordered placement memberships and contextual labels, colors, rings and visibility. Verify duplicate positions, mixed category and leaf slots, repeated descriptors, override clearing, order changes and restoration of retired children.
- [x] 2.3 Backfill placements and members from editable sources. Preserve direct root choices, declined or unpublished changes, unassigned drafts and immutable source archives. Verify all 422 fixture links have exactly one disposition and all 230 active IDs survive.
- [x] 2.4 Project complete trees from the new structure alongside the old reader on an isolated upgrade. Compare serialized roots, stable family keys, membership IDs, every design override, historical versions and separate dormant data. Prove a mismatch blocks contraction and document the new model in the architecture.

## 3. Switch both editors and publication

After parity in group 2 the wheels owner serializes services, admin and seeding. Independent consumer tests can use the unchanged publication contract.

- [x] 3.1 Replace the global reference rebuild with placement-scoped edits. Verify automatic TeaRoom publication with multiple, hidden and zero bound wheels, restore, reference-only rename, moving root choices and no change to TeaWheel.
- [x] 3.2 Adapt family inlines, ordering and collection publication under the shared lock order. Exercise changing one reused family, draft placement and removal, ambiguous targets, stale revisions, access, CSRF, explicit TeaWheel publication and a failing final wheel. Verify atomic rollback.
- [x] 3.3 Switch seed, review and snapshot callers. Compare nine defaults and additional named wheels across compatible designs. Verify independent occurrence labels, renderer depth, empty-branch handling and no copied membership or frozen tree on assignment or repeat seeding.
- [x] 3.4 Remove the superseded global fields, FamilyAroma, WheelFamily and duplicate reconstruction only after all inputs reconcile. Test model discovery and clean migration state. Update the backend upgrade and recovery instructions and run fresh, pre-split, interrupted, populated and repeated upgrades plus restore with separated roles.

## 4. Verify consumers on the migrated candidate

After group 3 one integrator owns the disposable gateway, generated pair and evidence. Run feature cases on the same revision. A single strict suite run can supply evidence for several features when each case actually ran.

- [x] 4.1 Check operation aliases, explicit service outputs and shared HTTP validation against the v2 operations in the design. Verify independent valid, invalid and no-body examples under `frontend/verification/openapi/cases/` and real assertions under `frontend/verification/api/` for every affected variant, including shared family placements. Confirm exact response keys, validator execution and rejection paths.
- [x] 4.2 From `frontend/` run `npm run api:generate` and `npm run api:check` against the updated development API. Compare both fingerprints and inspect types and validators together. Stop on unexpected drift.
- [x] 4.3 For wheels run `npm run api:test` and strict `npm run api:verify`. Assert current and pinned responses for inline and shared versions, all three languages, access, hidden choices and exact selection IDs.
- [x] 4.4 For tasting and drafts run `npm run api:test` and strict `npm run api:verify`. Prove authorized saves, 201 then 200 with the same receipt, altered retries, invalid choices and strengths, premium gates and purged replay.
- [x] 4.5 For history and owner review run `npm run api:test` and strict `npm run api:verify`. Check mixed versions, original ID filtering, detail, corrections, trash and owner isolation.
- [x] 4.6 For sharing run `npm run api:test` and strict `npm run api:verify`. Check permitted and revoked anonymous reads, consent, optional notes, exact measurements and the public allowlist.
- [x] 4.7 For accounts/data run `npm run api:test` and strict `npm run api:verify`. Check recent-proof access and refusal on GET `account/export/`, original ordered picks and no internal vocabulary metadata.

## 5. Verify the integrated change

After all groups, the integrator verifies one combined revision. Missing, stale, skipped or failing required checks block handoff.

- [x] 5.1 Run `PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests`, `python3 testing/backend/verify.py`, its `--strict` form and `python3 testing/backend/upgrade.py` from the root. Record zero findings, no legacy exceptions, original client compatibility, query counts and rollback evidence. Complete the seven-question review with a caller and test for each answer.
- [x] 5.2 Verify the existing shared design system without extending it. Inspect `Pages/Wheel catalog` and `Pages/Administration/Named wheels` with `npm run storybook` on phone and desktop. Check English and Ukrainian plus Czech labels where supported. Run `npm run verify:design`, `npm run verify:frontend`, typecheck, architecture checks, affected feature and shared HTTP tests and the admin, switch, resume, save, history and public gateway journeys. Record any differences without replacing baselines.
- [x] 5.3 Before completion repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` for 4.3–4.7. Repeat generation after relevant edits. Record source and pair fingerprints, method, template, media, status and case results from `frontend/test-results/api-contract.json`. Validate this change with `openspec validate normalize-collection-memberships --strict` and confirm all scenario evidence.
