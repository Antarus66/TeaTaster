# Citrus implementation tasks

## 1. Confirm the shared baseline

- [x] 1.1 Check the chosen Full wheel against `pages-prototypes-painted-wheel--e` and the three [reference images](references/desktop.png). Verify the ordered seed, 16 families, 44 subgroups, 136 distinct aroma keys and 12 fresh fruits in three languages. Compare the approved pair at `pages-prototypes-citrus--a` and `pages-prototypes-citrus--a-tower` with the Orange peel references in [design.md](design.md). Preserve the existing Quiet and Painted studies.
- [x] 1.2 Confirm integration of `add-flowing-hues-wheel` with its versioned hierarchy, revision 3 dispatch, browser, historical tests and legacy scoping. Pin the target commit. Compare the Citrus margins against the Flowing geometry and verify a free revision. Cloudy Mountains reserves 4, so use 5 for Citrus.
- [x] 1.3 Agree on the exact edition and revision pair, UUID continuity, immutable reference and independent valid and invalid examples for the four consumer groups in [design.md](design.md). Allocate migrations and serialize common appearance, catalog and generated file edits.

## 2. Prepare publication without a new offer

After group 1 the Django wheels owner can work in `backend/tea/features/wheels/`, the seed and migrations alongside group 3. Coordinate migration order with other backend work. Keep shared API generation with one integrator.

- [ ] 2.1 Build the independent seed and versioned Citrus publication with atomic Head then Wheel locking. Preserve existing UUIDs, names, older labels, access, default, visible choices and staff overrides. Fail safely on collisions, ambiguous keys or incomplete translations.
- [ ] 2.2 Verify the appearance pairing and the three-level tree in reads and republication. Keep old revision readers. Test initialization, hidden state, superuser authorization, concurrent retry, rolled-back failure, current and pinned lookup, populated upgrades and edited catalogs.
- [ ] 2.3 Verify tasting ownership, saves, idempotent retries, invalid choices, historical reviews and the public field allowlist. Check query counts and rollback. Run `python3 testing/backend/verify.py`, populated upgrade checks and the strict backend gate. Record design review evidence.

## 3. Complete the design system before dependent screens

The frontend owner uses the wheel and profile models under `frontend/src/shared/models/` and the existing controls and drawing code in `frontend/src/design-system/`. Work from the frozen contract after group 1. Leave deployment and production settings alone.

- [ ] 3.1 Add a typed Citrus resolver and layout tests for order, midpoint, readable label bounds, active states and the 620-pixel threshold. Preserve all prior renderers. Confirm compact reflow does not remap wide aroma positions.
- [ ] 3.2 Prepare the single approved decorative illustration with provenance and a paper fallback. Implement the Citrus face and browser with shared theme, tokens, accessible targets and intensity gestures. Update Foundations and run `npm run tokens` if token definitions change.
- [ ] 3.3 Add typed component and gallery stories with deterministic fixtures for wide and compact views, focus, group inspection, selected and empty states, unset and explicit strengths, long labels, keyboard return, touch, image failure and read-only review. Inspect all three languages using `npm run storybook`. Verify shared controls before group 5.
- [ ] 3.4 Implement Orange peel in the shared profile renderer. Use the complete wide midpoint map, five linear radii, actual infusion heights and pinned colors. Draw the paper base, fruit, translucent lobes and ribbons. Test unset versus explicit four, gaps in a series and in a single aroma, single points, coincident values, untracked data, empty layers and infusions 1, 3 and 20.
- [ ] 3.5 Add typed Storybook examples for the two projections with the same six-infusion tasting and independent edge cases. Verify Mandarin at 5, 4 and 2, the unset Wet stone in infusion 5, keyboard and touch tracing, tab retention, independent labels, orbit, zoom, reset, interrupted transitions, reduced motion and unavailable drawing. Compare desktop and phone examples in all three languages with the selected pair before integrating screens.

## 4. Verify the API with independent examples

- [ ] 4.1 After group 2, compare the serving development revision and schema. Regenerate once with `npm run api:generate` and run `npm run api:check` in frontend. Pair types and runtime validators, include separate examples and keep aliases in each feature's types. Require explicit service outputs.
- [ ] 4.2 For wheel loading, run `npm run api:test` and strict `npm run api:verify` for current and pinned reads, both media, alternative and default fixtures, missing versions and hidden entries.
- [ ] 4.3 For tasting submission, run `npm run api:test` and strict `npm run api:verify` for creation, replay, invalid group and foreign IDs, recorded and unset intensities.
- [ ] 4.4 For review, run `npm run api:test` and strict `npm run api:verify` for private detail, ownership denial and unchanged pinned artwork after republishing.
- [ ] 4.5 For sharing, run `npm run api:test` and strict `npm run api:verify` on public detail for old and Citrus revisions, field minimization, revocation and missing resources. Record evidence for every changed variant.

## 5. Integrate and verify

- [ ] 5.1 After groups 3 and 4, wire the Citrus wheel, browser and both Orange peel projections into live, guest, draft resume, preview, owner and public workspaces using the existing view availability rules. Reuse existing controls, preserving selections, filters, focus and read-only restrictions. Keep the existing default and no new offer.
- [ ] 5.2 Verify wide and phone page stories in English, Ukrainian and Czech, including the 320-pixel layout, long labels and desktop and phone reference states. Confirm selection does not resize the wheel, and local images do not affect hit testing. Run `npm run verify:design` and `npm run verify:frontend` without replacing unrelated baselines.
- [ ] 5.3 Run affected gateway journeys for availability, both picking decisions, publication, intensity, tracking, save, replay, review, sharing and profile parity. Confirm all existing wheel identities survive. Switch between all three views, trace a repeated aroma in both projections and verify the same Citrus geometry and recorded values after save, reopening and authorized sharing. Test withdrawal in a disposable local environment.
- [ ] 5.4 Repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` before completion. Record the serving revision, runtime evidence, architecture review, TypeScript decisions, role boundaries and outstanding gaps. Keep user-facing availability closed. A future release needs a separate decision.
