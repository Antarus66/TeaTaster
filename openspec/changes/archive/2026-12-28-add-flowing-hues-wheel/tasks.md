# Implementation tasks

## 1. Establish the baseline and acceptance fixtures

The reference checks in 1.1 can start immediately. Integration depends on the versioned wheel change. Keep the prototype available for comparison.

- [x] 1.1 Check the [approved reference](references/vocabulary.json) against the desktop and phone examples in [design.md](design.md). Record the 16 families, 44 subgroups, 136 unique seed keys, 12 fruits, three languages, 16 dividers and 28 internal boundaries in acceptance fixtures. Confirm the original story opens and returns to All families.
- [x] 1.2 Verify that `select-versioned-tasting-wheels` is integrated, including its archived specs, 144-choice Minimalist v1, historical reads, free wheel checks and versioned gallery fixture. Run its existing catalog and Minimalist tests unchanged. Record the base commit and which availability changes are present.
- [x] 1.3 Agree on the shared publication contract in [design.md](design.md). Check revision 3 is available, capture v1 and v2 examples with expected UUID continuity and public field sets, and pin the next migration number with `manage-wheel-availability`. Verify proposed examples against the existing API shapes before dependent work.

## 2. Prepare publication and historical reads

After group 1 the wheels owner can work in `backend/tea/features/wheels/`, `backend/tea/seed/`, the seed command, migrations and related tests while group 3 uses the agreed fixtures. Serialize changes to shared migration order and wheel eligibility.

- [x] 2.1 Preserve the original seed. Add a versioned successor with ordered category relationships, localized aliases and approved colors. Compare every path and label to the reference, assert 136 distinct retained aroma UUIDs, and verify that fruit Lime and unrelated choices stay distinct.
- [x] 2.2 Restrict support for the new artwork and revision to the intended Minimalist combination. Test publication, default and alternative reads, pinned versions, unsupported metadata, premium protection and subsequent editorial publication. Document both revisions and the unchanged save input.
- [x] 2.3 Implement guarded, atomic publication for stock installs and populated upgrades. Test repeated seeding, a non-Minimalist default, hidden offers where supported, shared families, unpublished custom edits, concurrent updates, failure rollback and preservation of historical snapshots. Record a tested rollback procedure that preserves both readers.
- [x] 2.4 Add populated v1 draft, saved result, grant and history fixtures to the backend upgrade checks. Run `python3 testing/backend/upgrade.py`, `python3 testing/backend/verify.py` and `python3 testing/backend/verify.py --strict` from the root. Record zero findings and verify that no older fixture was silently replaced.

## 3. Build the shared drawing and browser controls

After group 1 the frontend owner works in `frontend/src/shared/models/wheel/` and `frontend/src/design-system/`. Coordinate shared validation, style eligibility and gallery files with the availability owner. Finish shared components before integrating screens.

- [x] 3.1 Review the component API, tokens and production stories. Extend typed artwork resolution, wheel validation and the shared coordinate model. Test valid v1 and v2, anonymous revision 3, rejected mismatches, unchanged legacy geometry, 360° coverage, Floral at noon and stable profile angles across breakpoints.
- [x] 3.2 Extend AromaCircle with the static glazed surface, flowing washes and family dividers. Add colocated typed stories using real theme and deterministic local data. Compare the swirl, rim, reflection, 16 padded seams, 28 transitions and readable labels to the selected captures. Test missing effects, multiple instances and repeated renders.
- [x] 3.3 Add the shared family browser, compact and wide detail states and accessible pick controls. Exercise pointer, touch, tab order, Enter, Space, Escape, repeat activation, focus restoration, strength entry and cancellation. Verify browsing produces zero picks, leaf activation toggles once and read-only views expose no editing.
- [x] 3.4 Update the permanent gallery thumbnail and applicable preview states. Test that the edition remains one free entry and its actual artwork renders, with all earlier art and visibility rules intact. Document the shared API in `Components.md`. If tokens change, run `npm run tokens`, include generated CSS and verify the Foundations story.
- [x] 3.5 Inspect shared stories via `npm run storybook` from `frontend/` in English, Ukrainian and Czech on desktop and phone. Test 580 and 581 px wheel widths, keyboard access, contrast, long labels and active markers. Run `npm run verify:design` and record results before screen work.

## 4. Verify the integrated API

After group 2 use the updated development gateway. One contract owner serializes the generated pair, independent examples and strict checks with the availability, account and sharing work. These checks can run alongside group 3.

- [x] 4.1 From `frontend/` run `npm run api:generate` and `npm run api:check` against the same candidate. Review both generated files, fingerprints, validators, feature operation aliases and explicit service outputs. Check independent examples for both revisions and document the expected wire differences or unchanged schema.
- [x] 4.2 For wheels run `npm run api:test` and strict `npm run api:verify` after generation. Capture real current, alternative, pinned original, pinned successor and missing version responses, with the exact labels, colors and metadata asserted.
- [x] 4.3 For tastings run `npm run api:test` and strict `npm run api:verify`. Record create, retry and owner detail for both publications, tracked and untracked picks, removed fruit and category rejection on v2, and foreign owner denial.
- [x] 4.4 For sharing run `npm run api:test` and strict `npm run api:verify`. Assert the anonymous wheel has only revision and root, private data is absent, review survives catalog changes, and revocation prevents further access. Record endpoint and status evidence for each case.

## 5. Integrate the tasting and review surfaces

After groups 3 and 4 the screen owner composes the verified controls in existing tasting, preview and review views. Keep gallery policy, administrative actions and deployment files with their current owners.

- [x] 5.1 Connect the existing workspace, guest preview, family browser and Selections. Add permanent page stories for empty, inspected, selected, pending, recovery and read-only states. Check resizing, localized controls, panel scrolling and no document overflow at 1440 × 900, 390 × 844 and narrow landscape sizes.
- [x] 5.2 Verify the guest's first pick, tracked and untracked selection, resetting strength, removing chips, offline resume, save and retry. Exercise existing wheel switching and undo with the picker enabled and the default path with it disabled. Show that changing versions never rewrites another draft or a historical pick.
- [x] 5.3 Connect owner and anonymous inspection and both existing projections. Verify old and new artwork, every infusion filter, identical measurements across views, no private reads during anonymous review and no changes to T room or Lotus folio. Update the relevant review and profile stories and behavior documentation.
- [x] 5.4 Compare production stories with each linked capture and the live winner. Record differences in the shell and leaf-only controls separately from wheel fidelity. Check keyboard, touch, accessibility, responsive fit, long translations and interaction timing. Record owners, boundaries, readability, predictability, cohesion, coupling and TypeScript review with checks and gaps.

## 6. Verify together and retire the temporary study

After group 5 one integrator owns the combined checks and cleanup. Keep the reference available until production parity passes.

- [x] 6.1 Run both backend verification modes and the populated upgrade check again. From `frontend/` run `npm run api:check`, `npm run api:test` and strict `npm run api:verify` on the integrated candidate. Record current evidence for every affected operation. Missing or failing checks block sign-off.
- [x] 6.2 From `frontend/` inspect the permanent stories with `npm run storybook`. Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` through the gateway, including tasting publication, intensity, tracking, save, profile parity, style availability, history review and sharing. Review visual differences under the verification guide, preserve unrelated baselines and record results.
- [x] 6.3 During Apply, after successful comparison and verification, check references and local edits, then remove only this review's disposable exports, helpers and fixtures. Retain the approved evidence, Tea Garden, Porcelain and shared dependencies. Reopen permanent stories, verify retired IDs are absent, repeat affected catalog, design and frontend checks and record cleanup, results and any unresolved gaps.

### Apply evidence and cleanup

[Verification and visual comparisons](verification.md) cover the approved study, publication, preserved drafts, accessibility, API, backend and browser checks. All 12 comparisons against the live study matched the glaze, washes, seams and labels. The permanent catalog and development server in `/Users/Andrii/Code/Pet/tea-flow-d28/integration` agreed on these 25 affected stories. Each reopened without errors.

| Story ID prefix | Suffixes after the double hyphen |
| --- | --- |
| `organisms-aroma-circle-flowing-hues` | empty, inspection, overview, phone, phone-inspection, review |
| `organisms-family-browser` | compact, fresh-fruit, overview, review |
| `organisms-profile-scene` | flowing-hues-profile, flowing-hues-tower |
| `organisms-style-gallery` | flowing-hues, flowing-hues-czech, flowing-hues-phone |
| `pages-history` | flowing-guest, flowing-guest-phone |
| `pages-live-tasting` | flowing-empty, flowing-hues, flowing-pending, flowing-phone, flowing-recovery |
| `pages-review` | flowing-hues, shared-flowing-hues, unavailable-drawing |

The owning checkout at `/Users/Andrii/Code/Pet/tea-taster` repeated all 12 comparisons after merge. Apply then retired the 38 temporary Storybook entries listed below. Both the development server and the static catalog confirmed their absence. Every permanent story above reopened without errors.

| Removed under `frontend/stories/` | Retired Storybook IDs |
| --- | --- |
| `MinimalistPrototype.stories.tsx` and `MinimalistPrototype/`, including the glaze guide and the Flowing wash helper | `pages-prototypes-minimalist-wheel--m-1` through `m-9`, `pages-prototypes-minimalist-in-color--c-1` through `c-9`, `pages-prototypes-botanical-washes--b-1` through `b-9` and `pages-prototypes-glaze--a` through `j` |
| The discarded Silk spectrum export, `IndependentWheelPrototype/art/Silk.tsx` and their exclusive options in the shared study | `pages-prototypes-independent-wheel--a` |

Commit `320c7cb` preserves Tea Garden and Porcelain, their vocabulary, host and artwork. The retained IDs are `pages-prototypes-independent-wheel--b` and `pages-prototypes-independent-wheel--c`. Both desktop and phone screenshots matched the pre-cleanup versions byte for byte. The original eight reference screenshots and three integrated captures remain with this change.
