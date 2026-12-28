# Add Cloudy Mountains

## 1. Confirm the integration base and shared examples

Start here. The selected [B · Morning mist drawing and reference images](design.md#selected-visual-reference) are available independently of the catalog service.

- [x] 1.1 Use a base containing `add-flowing-hues-wheel` and `manage-wheel-availability`. Verify the archived changes, Glazed Cup revision 3, current administrator controls, Tea Room exclusions and original publication reads. Record the base commit and baseline failures.
- [x] 1.2 Confirm the proposed free key, style, artwork 1 and unallocated revision 4 against existing readers and publications. Reserve the next model migration with the account-data owner. Record an independent example for each current, pinned, administrator and public representation, including mismatched pairs that must fail.
- [x] 1.3 Check the reference vocabulary hash against the archived stock attachment. Verify the 16/44/136 tree, 12 Fresh fruit leaves, order, captions, aliases, colors and stable identities in all three languages. Record the expected Lemon and Orchid sector midpoints from the approved drawing for geometry tests. Verify the source illustration hash and the center cell against the approved captures.

## 2. Publish the separate wheel

After group 1 the wheels owner can work in `backend/tea/features/wheels/`, the seed command, the ordered migration and backend tests alongside group 3. Follow the [catalog requirements](specs/wheel-catalog/spec.md).

- [x] 2.1 Register the free style and model choice migration. Test edition, revision, free eligibility and hierarchy validation, including a reserved name or style paired with legacy artwork, a missing translation and an invalid inner or aggregate choice. Verify older supported combinations still pass.
- [x] 2.2 Publish once from verified stock relations under the existing locks. Test a clean install, populated upgrade, repeat and concurrent setup, conflicting keys, custom memberships and injected failure. Assert distinct publication IDs, shared UUIDs, zero duplicate links and rollback of incomplete writes.
- [x] 2.3 Exercise offer and default administration with allowed and denied accounts, CSRF, simultaneous writes, hidden choices, a custom default and production Tea Room exclusion. Verify independent publication, later re-enabling, old pinned reads and immutable history. Document and exercise the disable-and-retain rollback.
- [x] 2.4 Extend populated upgrade coverage with older drafts, results and grants. Run `python3 testing/backend/upgrade.py`, `python3 testing/backend/verify.py` and `python3 testing/backend/verify.py --strict` from the root and record outcomes.

## 3. Build the shared drawing and controls

After group 1, use deterministic fixtures independently of group 2. This group owns shared wheel and profile models, design-system components, their stories and localized artwork copy. Complete it before feature views.

- [x] 3.1 Implement the typed edition resolver and validation for options, full publications and the public subset. Test revisions 1–4, unknown and mismatched input, a missing private edition, invalid tree shapes and the two identical stock trees resolving to different drawings.
- [x] 3.2 Implement the detailed and compact geometry and Morning mist artwork in AromaCircle. Bundle only the selected landscape from the verified sheet as a local design-system asset. Check its single soft fade, color washes, inert center, missing-image fallback, 620/621 px boundary, reference midpoints, visible focus, stable hit areas and unchanged Glazed Cup geometry in typed overview, inspected and fallback stories.
- [x] 3.3 Reuse the inspection provider and FamilyBrowser. Test compact two-line captions and their spoken names, opening and leaving groups, one toggle per pointer, touch or keyboard action, intensity and cancellation, compact markers, untracked state, filter changes and read-only callbacks. Show empty, focused, selected and read-only states in Storybook.
- [x] 3.4 Connect the detailed angles to [both profile views](specs/tasting-profiles/spec.md) and their wheel artwork. Verify repeated occurrences, gaps, unset and explicit strengths, camera changes, reduced motion and unavailable 3D rendering against permanent profile stories and geometry tests.
- [x] 3.5 Extend StyleGallery, WheelPreview and WheelAvailability. Verify the same painted miniature at both sizes, one to four enabled free cards, a hidden subset, premium separation, fixed hover data, static phone behavior, keyboard focus return and localized names with typed stories. Keep the existing flag and entitlement contracts.
- [x] 3.6 Update `frontend/src/design-system/Components.md` and the story guide. If shared tokens change, run `npm run tokens`, include generated CSS and update Foundations. From `frontend/` inspect the shared stories via `npm run storybook` on phone and desktop in English, Ukrainian and Czech. Record the comparisons and run type, unit and architecture checks.

## 4. Check the real service contracts

After group 2 and the resolver in 3.1, the API owner can verify the candidate while remaining shared visuals are completed. Serialize generated output with account-data work and public examples with the sharing owner. Run these commands from `frontend/`.

- [x] 4.1 Against the updated development API, run `npm run api:generate` and `npm run api:check`. Check the generated type and runtime validator pair, feature aliases, explicit service outputs and independent success and failure examples. Document any diff and verify no public fields were added.
- [x] 4.2 For wheels run `npm run api:test` and strict `npm run api:verify` after generation. Capture real current and pinned responses for each default, alternative, disabled and missing version. Check identity, translations, tree and visibility against the examples.
- [x] 4.3 For tastings run `npm run api:test` and strict `npm run api:verify` after generation. Verify tracked and untracked saves, exact replay, conflict, category and foreign-leaf rejection, owner detail and denial to another account. Check pinned IDs and strengths on every read.
- [x] 4.4 For sharing run `npm run api:test` and strict `npm run api:verify` after generation. Verify a real anonymous grant before and after a default change, check the exact revision-and-root field set and confirm revocation. Record endpoint and status evidence for all three features.

## 5. Integrate the existing screens

After groups 2–4, feature owners consume the shared interfaces. Keep changes to shell, administration, tasting, review and their tests within their feature boundaries.

- [x] 5.1 Wire Home, availability and the live [picker](specs/tasting-styles/spec.md). Add permanent stories and gateway cases for guest and member, both flag states and unavailable decision, administrator-selected default, four local choices, production exclusions and hidden choices. Verify the picker never appears on review.
- [x] 5.2 Integrate [responsive live tasting](specs/aroma-tasting-layout/spec.md) with existing panels and save controls. Exercise switching from Glazed Cup and back, compatible IDs across infusions, real incompatibility, offline resume, pending save and retry. Verify accessible list, focus and intensity behavior at phone, boundary and desktop widths.
- [x] 5.3 Connect owner and anonymous [review](specs/tasting-wheel/spec.md). Test All and numbered filters, read-only inspection, both projections, revoked access, missing artwork and previous editions in typed page stories and browser journeys. Verify no private fetch in anonymous review and no record or draft mutation.
- [x] 5.4 Document the permanent story IDs and gateway journeys. Review the four quality decisions, ownership, import boundaries, TypeScript narrowing, effects and seven-file limit. Record the results of `npm run typecheck` and `npm run verify:architecture` from `frontend/`.

## 6. Verify together and retire the study

Run after group 5 on the integrated candidate. Record current evidence for every check. A missing, skipped or failing required check blocks completion.

- [x] 6.1 Repeat the root backend upgrade and both verification commands from 2.4. From `frontend/` repeat `npm run api:check`, `npm run api:test` and strict `npm run api:verify` covering all group 4 operations. Verify compatible clients before advertising the new edition.
- [x] 6.2 From `frontend/` run `npm run storybook`, `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` through the gateway. Compare equal-diameter wheel regions with the four Morning mist captures at 1440 × 900 and 390 × 844. Check all three locales, older wheels and both sides of 620 px. Record intentional host differences without replacing baselines to pass checks.
- [x] 6.3 After parity, recheck local edits and imports in the source checkout. Verify the production asset works offline. Retire only the temporary Morning mist files and settings identified in [design.md](design.md). Preserve the shared helpers, original Quiet and Painted studies, Tea Garden, Porcelain and these references. Verify that `pages-prototypes-cloudy-mountains--b` is gone from both indexes and the original Quiet wheel still renders correctly. Reopen the permanent stories, rerun affected checks and record the replacement IDs, results and any gaps.

### Cleanup evidence

The combined study matched the live production artwork before removal. See [integration.md](integration.md#visual-comparison) for the comparison, exact decoded painting, host differences and test conditions. The pre-removal design run passed all 539 unit tests, 525 catalog checks and 19 visual boards. The full frontend command passed, including the production build and continuity. All affected journeys passed. The switch case confirmed both strengths across three consecutive runs after explicitly checking the first infusion before advancing.

In the original `a59a` checkout, the saved study snapshot still matched every file and the source painting in `eefa` still matched the temporary copy. No external imports used the temporary directory. Removed only `CloudyMountainsPrototype.stories.tsx`, `Landscape.tsx`, `prints.ts` and `paintings.png` under `frontend/stories/QuietWheelPrototype/Mountains/`. Restored `Dial.tsx` and `model.ts` there in the parent directory to their original Quiet settings. The complete remaining Quiet folder matched its pre-study copy. The separate Painted source, shared studies, Tea Garden, Porcelain and reference images remain.

The permanent story IDs include `organisms-aroma-circle-cloudy-mountains--overview`, `--compact`, `--lemon`, `--phone`, `--phone-lemon`, `organisms-style-gallery--cloudy-mountains`, `pages-tasting-wheels--cloudy-mountains`, `pages-live-tasting--cloudy-mountains` and `pages-review--cloudy-mountains`. See the [complete story list](../../../../frontend/stories/README.md#cloudy-mountains) for administration, profiles and the remaining screen states.

After removal, `pages-prototypes-cloudy-mountains--b` was absent from the source and integration indexes, both development and rebuilt static. The original `pages-prototypes-quiet-wheel--f` and the permanent live page showed all 16 families in English desktop and Ukrainian phone layouts. The permanent gallery, administrator preview, wheel, profile and host stories reopened, including Czech and an offline pick. The post-cleanup design run passed all 539 unit tests, 525 catalog tests and 19 visual boards after repeating with a single unit worker. The earlier attempt hit two test timeouts. No comparison gaps remain. See [integration.md](integration.md) for all gateway retries and the exact application revision.
