# Deduplicate sensory descriptors

## 1. Establish a reproducible audit

Require normalize-collection-memberships with preserved placement, draft and archive sources. Language fixture review and tasting-owned aggregate checks can proceed independently of the wheel inventory.

- [x] 1.1 Add reference and customized fixtures and failure controls to the harness. Verify that 237 physical descriptors, 230 distinct active IDs, 48 shared IDs and seven historical-only entries are counted independently of design count and local captions.
- [x] 1.2 Implement a private read-only audit command and stable inventory digest over vocabulary, local labels, archive, translations and publication context. Verify deterministic ordering, normalized multilingual matches, nominated synonyms, unchanged raw strings, no writes, bounded reads and no personal data.
- [x] 1.3 Add collision evidence through a tasting-owned aggregate query and exact publication checks. Test conflicts in a placement, separate families, dormant branches, a historical-only version and a saved tasting. Confirm no wheels-to-tastings import and no raw observation data in the report.
- [x] 1.4 Document the operator workflow, evidence format and review criteria. Exercise the audit on both Limes, Sandal and Sandalwood, Muscat and Nutmeg, Skin and Leather, and Raw ground and Damp soil. Confirm no example is treated as an approved merge.

## 2. Add auditable canonical identity

After group 1 one owner controls the tea migration sequence, wheel resolver and decision ledger. Review fixtures can be prepared independently of the schema migration.

- [x] 2.1 Add canonical and prior-occurrence references, decision records and constraints. Test references, uniqueness, retirement, self-links, chains, cycles, provisional types and every pre-existing UUID resolving to itself on upgrade. Verify zero automatic decisions.
- [x] 2.2 Implement exact manifest validation and dry run for merge, distinct and defer. Test unknown fields, duplicate inputs, changed source context, contradictory decisions, missing reviewer or evidence and stale approvals. Verify identical projected results without writes.
- [x] 2.3 Implement atomic reviewed application, including approved survivor selection, alias flattening, sparse local override preservation and decision history. Test concurrent writers and old draft saves, failure on the final write, identical retry, conflicting request reuse and lossless refusal of collisions.
- [x] 2.4 Document the canonical and occurrence model, operational permissions, backup, rollback and corrective review. Rehearse interrupted upgrade, restore and reviewed compensation on disposable data. Verify later dependencies block an unsafe reversal.

## 3. Enforce reuse and verify existing choices

After group 2 the wheels owner integrates all writers. Separate feature tests can proceed against fixed canonical and historical UUID fixtures. Use synthetic approvals only for verification.

- [x] 3.1 Route admin, seed, import and membership writes through the same key resolver. Test old seed and UUID aliases, attempted reactivation, concurrent creation, exact reviewed keyless repeats, expired review bindings, unkeyed homonyms, autocomplete, unchanged access and CSRF. Verify known identities cannot be recreated as independent choices.
- [x] 3.2 Use a reviewed synthetic cross-collection pair to prove one fewer canonical meaning, unchanged physical history, one canonical membership target and preserved source UUIDs and labels. Test reordering, replacement, new links, duplicate prevention, repeated seeding and no publication on merge.
- [x] 3.3 Compare all projected outputs and published hashes with independent fixtures. Verify exact-ID switching, old and new submissions, intensity eligibility, lost receipts, purge and replay, private history and public allowlists. Confirm an alias never grants eligibility or access.
- [x] 3.4 Run a final read-only audit and reconcile physical rows, aliases, unresolved cases and survivors. Test a zero-merge run and report the remaining review queue. Keep any application to real data dependent on a separate approved manifest.

## 4. Verify consumers on the migrated candidate

After group 3 one integrator owns the disposable gateway, generated pair and evidence. Run feature cases on the same revision. A single strict suite run can supply evidence for several features when each case actually ran.

- [x] 4.1 Check operation aliases, explicit service outputs and shared HTTP validation against the v2 operations in the design. Verify independent valid, invalid and no-body examples under `frontend/verification/openapi/cases/` and real assertions under `frontend/verification/api/` for every affected variant, including approved synthetic aliases. Confirm exact response keys, validator execution and rejection paths.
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
- [x] 5.3 Before completion repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` for 4.3–4.7. Repeat generation after relevant edits. Record source and pair fingerprints, method, template, media, status and case results from `frontend/test-results/api-contract.json`. Validate this change with `openspec validate deduplicate-sensory-descriptors --strict` and confirm all scenario evidence.
