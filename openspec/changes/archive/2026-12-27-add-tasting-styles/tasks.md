# Tasks

## 1. Account grant and session

Accounts owns the backend, migration and operator documentation. This group can start alongside group 3. Coordinate the migration head and session files with the account changes named in the [proposal](proposal.md#impact).

- [x] 1.1 Add default-false `premium_styles` to Identity in `backend/tea/features/accounts/` with an additive migration. Test populated and new accounts, unchanged owner keys, model and admin discovery, erasure and any installed export path. Run `python3 testing/backend/upgrade.py` from the root and record the results.
- [x] 1.2 Implement grant and revoke by exact identity UUID behind a trusted management command. Lock the row in a transaction and update only the flag. Test discovery, invalid and missing targets, retries, concurrent changes, rollback, role independence, isolation and absence of self-service writes. Document and rehearse both commands on disposable accounts without printing private details.
- [x] 1.3 Update `_session_response`, AccountSerializer and the schema for `v2_session`. Test both 200 media types, null guests, required booleans, grant and revocation on refresh, unchanged query counts, private caching, safe HEAD, 406 and missing-identity 503. Check CSRF, logout, callbacks and public response isolation.
- [x] 1.4 Run `python3 testing/backend/verify.py` from the root. Record both command modes with zero findings, the seven design review answers with callers and evidence, original client compatibility and a coordinated rollback that preserves grants.

## 2. Generated contracts and account consumer

After group 1, one owner updates the generated pair, verification cases and account consumer. This can run alongside groups 3 and 4. Serialize regeneration with any other schema change.

- [x] 2.1 Check the revision, local edits, mounted source, readiness and served development schema on a disposable gateway. With Node 24 in `frontend/`, run `npm run api:generate` and `npm run api:check` against that same gateway. Review both `src/shared/types/schema.ts` and `src/shared/http/validation/validators.mjs` together for the intended diff and matching fingerprints. Never edit generated output by hand.
- [x] 2.2 Cover both GET 200 representations in `verification/openapi/cases/examples.mjs`. Verify exact lookup, unmodified valid guest and account examples, rejected missing, null and nonboolean grants at the right path, documented errors and bodyless 204 with `npm run api:test`.
- [x] 2.3 Extend `verification/api/` with independent real assertions for guest, member, administrator, granted and revoked accounts, GET 406/503 and DELETE 204/400/403/406. Check method, route template, status, media, field values, no-body rules and actual validator execution via strict `npm run api:verify` on a fresh isolated database. Simulate only identity providers.
- [x] 2.4 Keep Discovery, Session and User derived from the exact negotiated response in `src/features/account/`. Preserve readSession and endSession signatures. Test nullable users, missing or malformed access, stale responses, refresh and logout without local overrides. Run typecheck, account and shared HTTP tests and `npm run verify:architecture`.
- [x] 2.5 Verify account after regeneration with `npm run api:test` and strict `npm run api:verify`, and repeat before sign-off. Document the session field and record case outcomes in the evidence described in group 6.

## 3. Shared style and geometry

The shared frontend owner can start independently of the backend using the [design](design.md#decisions). Finish the common types and tests first. The wheel and profile painters may then proceed in separate component folders with one owner for public exports.

- [x] 3.1 Model exactly five linked choices and the free and granted sets. Test that unknown choices, unsupported pairs, stale access and absent grants cannot activate premium artwork. Verify that both Ink choices use one wheel and one 2D plan.
- [x] 3.2 Build parity tests from the pinned Classic `layout` and `profileGeometry` outputs. Compare ordered IDs, paths, levels, names, ring membership, spans, inherited colors and points. Verify 120 aromas, 14 families, 12 subgroups, 10 taste/texture and 12 character choices, both Lime IDs, Sea at 9° and Sweets at 54°. Repeat with a different archived version and changed order, count and nesting.
- [x] 3.3 Build the independent Lotus petals, Ink streams and Mountain fan from the selected sketches, with matching selection marks and all original choices. Fit real contents, including narrow groups, without the study's equal sectors or rotation. Verify the parity suite, Classic selection extension, style-specific highlights, chip removal, keyboard, touch and intensity markers in permanent typed wheel stories and component tests.
- [x] 3.4 Add Lotus Petals and Open blooms from the same measured tips. Test exact plan and tower coordinates for all five strengths, unset versus recorded four, first infusion at zero, missing levels, untracked data, empty layers and coincident picks. Check both projections in permanent typed stories.
- [x] 3.5 Add the shared Ink plan with Brush wakes and Ripple pools, and the Mountain plan with Paper folds. Test every style against the same measurements, visible traces, table entries and hit targets. Cover sparse and overlapping layers, label controls, camera reset, interrupted transitions, renderer failure and reduced motion in stories and tests. Verify Classic Shallow folds and wash remain unchanged.

## 4. Shared gallery and fixed examples

After group 3, the design-system owner completes reusable controls, assets, translations and stories before screen edits. Coordinate shared token and locale files with other changes. Group 2 can continue independently.

- [x] 4.1 Render and version local stills for all three premium choices from one synthetic Spring Mist fixture using the corrected wheel and profiles. Document regeneration and verify all nine view combinations in English, Ukrainian and Czech, including identical Ink wheel and plan assets.
- [x] 4.2 Compose the Style trigger, cards, lock state and dialog from shared buttons, tabs, dialog and semantic tokens. Update Components.md and typed stories. If tokens change, run `npm run tokens`, include CSS and update Foundations. Verify active state, preview labels, desktop and phone layouts, 44 px targets, focus containment, Back, Escape, Close and focus restoration.
- [x] 4.3 Implement the image-only viewer with 3D first, descriptive alternatives, localized example label, retained view across thumbnails and recoverable asset errors. Test that inputs exclude account and tasting data. Verify no camera, gesture, playback, editing, application or tasting request is available and the background remains inert.
- [x] 4.4 Inspect permanent component stories with `npm run storybook` at 320, 390 and 1440 px in all three languages. Compare with the [chosen screens](design.md#selected-design), record intentional catalog differences and verify shared controls, geometry and accessibility with `npm run verify:design` before screen integration.

## 5. Live and private workspaces

After groups 2 and 4 pass, shell owns access composition and the shared header integration. Live tasting and private review can then proceed in their respective feature folders. Sharing owns public isolation checks. Each feature verification below may cite the same current full contract run for a common revision.

- [x] 5.1 Pass only validated eligibility through shell. Scope the active style to the open workspace and account. Test Classic on entry, the linked selection across tabs, fallback on sign-out, account change, revocation, stale or failed access and drawing failure. Verify unavailable wheels and home behavior in permanent shell stories.
- [x] 5.2 Verify shell after regeneration with `npm run api:test` and strict `npm run api:verify`, repeating before sign-off. Exercise sign-in, session refresh and logout journeys with two accounts and check for stale grants.
- [x] 5.3 Connect live tasting to the shared controls. In page stories and gateway tests, switch from each tab and preserve edits, infusion, trace, panel, camera, draft revision, retry and pending save. Compare payloads and verify switching alone issues no write.
- [x] 5.4 Verify tasting after regeneration with `npm run api:test` and strict `npm run api:verify`, repeating before sign-off. Run profile, intensity, tracking and save journeys. Change real selections and strengths between visits and verify identical sample pixels and requests for each style, view and locale.
- [x] 5.5 Connect private review without changing read-only permissions. Test current, archived and empty records in page stories and gateway journeys. Verify pinned labels and colors, inspection continuity, sample independence across records and no change to the review or sharing controls.
- [x] 5.6 Verify review after regeneration with `npm run api:test` and strict `npm run api:verify`, repeating before sign-off. Confirm granted and ungranted private reads retain the same tasting content and owner restrictions.
- [x] 5.7 Verify sharing after regeneration with `npm run api:test` and strict `npm run api:verify`, repeating before sign-off. Check public stories and the share journey for Classic only, no session lookup, no grant or style in URLs or payloads and no effect from the owner's access.

## 6. Combined verification and handoff

The integration owner runs these checks on the combined candidate after group 5 and coordinates final evidence and scoped cleanup. No other change should regenerate the contract pair during verification.

- [x] 6.1 Inspect the permanent gallery, examples, live and review stories beside `pages-prototypes-tasting-styles--a` in `npm run storybook`. Record desktop and phone comparisons in English, Ukrainian and Czech, the 840/358 px reference wheels, centered tabs, crowded names, keyboard and reduced motion. Review visual differences under the verification guide without replacing baselines to pass.
- [x] 6.2 Run root `python3 testing/backend/verify.py`, then frontend `npm run verify:frontend` including `npm run verify:design` and `npm run verify:journeys` against the isolated gateway. Record owners, boundaries, readability, predictability, cohesion, coupling, TypeScript review, story IDs, checks and gaps. Confirm no dependency on temporary fixtures.
- [x] 6.3 As the final Apply task, after successful comparison and verification, remove only `frontend/stories/StyleSwitchPrototype.stories.tsx` and its verified exclusive `frontend/stories/StyleSwitchPrototype/` helpers and prints. Preserve unrelated studies and the ten references. Recheck the catalog and permanent interactions, rerun `npm run verify:frontend` and affected journeys, then `npm run api:check`, `npm run api:test` and strict `npm run api:verify` for groups 2 and 5. Record the final revision, source and pair fingerprints, methods, templates, media, statuses and case outcomes from `test-results/api-contract.json` without secrets. Resolve any missing, stale, skipped, warning-only or failing evidence before sign-off and clean up only the disposable stack used here.

### Gallery A implementation and cleanup

On main at `d48bb5f693fe5c3a4cfe6f7b9e0415d40643406e` with local changes, compared revision 1 of `pages-prototypes-tasting-styles--a` with the permanent live and owner stories on desktop and phone. Verified English, Ukrainian and Czech, the image-only viewer, linked choices and the intentional catalog differences in [the review](verification.md). The pre-removal checks passed with 361 Storybook checks, 19 boards and 108 gateway journeys. The production components had no dependencies on this study.

Removed only `frontend/stories/StyleSwitchPrototype.stories.tsx` and the exclusive `frontend/stories/StyleSwitchPrototype/` directory, including BloomPlan, Switcher, Tasting, catalog and 15 prints. All 22 files were local to this decision. Preserved the ten reference screens, Aroma Atlas, other prototype work and shared fixtures.

The refreshed Storybook index contains 301 permanent and unrelated stories, including all 24 Aroma Atlas entries. The old gallery ID is absent. Reopened and exercised `organisms-style-gallery--free`, `--unlocked`, `--phone`, `--czech-sample`, `--missing-image`, `pages-tasting-styles--free`, `--unlocked`, `--failed-refresh`, `pages-review--all-infusions`, `--private-styles`, `--archived`, `--empty-styles`, `--public`, `--missing-wheel` and `pages-history--guest`. The illustrated views are covered by `organisms-profile-scene--lotus-folio`, `--petals`, `--open-blooms`, `--ink-currents`, `--brush-wakes`, `--ripple-pools`, `--mountain-fan` and `--paper-folds`.

After removal on the same checkout, `npm run verify:frontend` passed including architecture, lint, formatting, typecheck, 369 unit tests, 360 Storybook checks, 19 boards, the production build and continuity. Reviewed the advisory function length and directory counts. Each view retains one artwork or gallery responsibility and each folder stays within the enforced source-file cap. `npm run verify:journeys` passed all 108 gateway journeys. Both backend verification modes passed including all 274 current Django tests. The standalone development API check, unit contract cases and strict isolated verification passed for account, shell, tasting, review and sharing. See [the recorded fingerprint and session cases](verification.md#strict-api-evidence-after-prototype-removal).
