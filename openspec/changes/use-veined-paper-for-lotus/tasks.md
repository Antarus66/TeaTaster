## 1. Shared Lotus artwork

The design system owner can start independently in `frontend/src/design-system/wheels/designs/LotusFolio/profile/`. Use the selected references in [design.md](design.md).

- [x] 1.1 Reuse the shared paper tile and theme. Add typed loading and repaint handling with tests for cached, delayed, failed and disposed consumers. Confirm no new request per frame.
- [x] 1.2 Implement the matte fill, clipped grain, vein curves and stamens once for both views. Test tip identity, published colors, selection opacity, depth order, immutable inputs and restored canvas state at multiple pixel ratios.
- [x] 1.3 Derive one decorative stem from populated planes. Test six levels, gaps, one level, empty and untracked data, changing selections and zero lift. Verify projected attachments through rotation and zoom. Document Lotus ownership in the wheel design README.
- [x] 1.4 Anchor 3D fibres to curved petals and keep the shared stem visible over lower blooms. Track grain during rotation, tilt and zoom in Veined paper. Verify the stem through a full turn, preserve observation markers and compare the unchanged overhead view on desktop and phone.

## 2. Production projection and stories

After group 1 passes, one owner integrates the shared projection and consumers. Coordinate shared edits with the changes listed in the [proposal](proposal.md).

- [x] 2.1 Replace the glossy Lotus path with the shared painter. Keep trace derivation enabled. Extend parity and projection tests for saved and current trees, recorded and fallback strength, hit targets, first-infusion height, trace gaps and unchanged non-Lotus rendering.
- [x] 2.2 Verify ProfileScene, history stills and wheel gallery previews redraw after decode without resetting camera or selection. Exercise view transitions, reduced motion, labels, keyboard focus, touch, zoom, reset and read-only review in typed stories.
- [x] 2.3 Update permanent Petals, Open blooms and current Lotus review coverage with production components. Include the same six-infusion fixture for comparison. From frontend run `npm run storybook` and compare against all eight approved captures. Check the original Full wheel, desktop and phone layouts in English and Ukrainian.
- [x] 2.4 Verify permanent links under Lotus folio in the Wheel, 2D and 3D catalog tabs. Update catalog checks, preserving locale, view arguments and other studies. Run `npm run build-storybook` then `npm run test:storybook -- wheels/` and check alphabetical order, search and direct links on desktop and phone.

## 3. Integrated acceptance and handoff

After group 2, verify the integrated frontend before retiring the review files.

- [x] 3.1 Through the development gateway run `npm run browser -- browser/profile/style-release.spec.js browser/profile/profile-review.spec.js` with Lotus available. Cover live switching, saved and public read-only review, selection, gaps and persistence. Add missing Lotus assertions and confirm the same observations and access rules after reload.
- [x] 3.2 Run `npm run verify:design` and `npm run verify:frontend` from frontend. Review visual differences per the verification guide. Record owner, boundaries, readability, predictability, cohesion, coupling, TypeScript effects and contracts, story IDs, checks and gaps. Resolve regressions before cleanup.
- [ ] 3.3 As the final Apply task, confirm the verified replacements and inspect local edits in the source checkout. Remove only the two temporary files identified in design.md and C's exclusive links and expectations where present. Preserve shared fixtures and unrelated edits. Rebuild Storybook, rerun wheel checks and both verification commands, confirm only `tea-views-paper-lotus--c` retires from this review, reopen permanent links and record results or any deferred cleanup.

## Apply evidence

Worktree `tea-taster-lotus-paper`, branch `codex/lotus-veined-paper`, starting at `835fe30b`. The Lotus design system owns this finish. The full wheel, publication metadata, observations, access checks, server and API contracts remain unchanged.

- **Readability.** The Lotus module names its stem geometry, canvas brushes, petal painter and plane callback. The projection still controls draw order.
- **Predictability.** A filtered copy determines depth. Existing coordinates, opacity and mark order survive rotation, focus and sparse levels. One optional image per page can wake mounted views after load. The gallery invalidates its current frame without restarting playback.
- **Cohesion.** Fibre loading and the Lotus painter live with Lotus folio. The history still, gallery and active stage all use the same material.
- **Coupling and TypeScript.** A type-only surface contract in `profile/projection/surface.ts` removes the painter dependency cycle and preserves the existing type export. Typed optional tile input, readonly plane data, local mutable point copies and unsubscribe callbacks keep the effect local. No new public controls or tokens. The only Shino edit wraps one import to satisfy the existing formatting gate.
- **Comparison.** Reopened `tea-views-paper-lotus--c` from the source checkout. All eight captures matched the approved revision. In the permanent `organisms-profile-scene--veined-paper` story the two locales at 1100 × 840 and 390 × 840 match the overhead reference pixel for pixel. Differences in 3D are confined to the stem (12-pixel-wide desktop region, 6-pixel-wide phone region). Its bend now follows the actual intervals so it meets each center even across gaps. No reference images were replaced.
- **Interaction.** Verified the Wheel, 2D and 3D catalog links under Lotus folio, search, transitions and keyboard rotation. At 2× density checked delayed and failed texture requests with touch switching and 39 points, unchanged camera after loading, zoom and reset. Also opened Petals, Open blooms, Lotus session, current and historical Lotus review in both modes, public Lotus tower, `organisms-profile-preview--veined-paper` and the gallery Lotus on Tea Wheel animation.
- **Checks.** All 17 wheel catalog tests and all nine mock OAuth gateway journeys in `profile/style-release.spec.js` and `profile/profile-review.spec.js` passed with premium access enabled on the isolated `tealotus8389` project.
- **Design verification.** `npm run verify:design` passed lint, type checking, 788 unit tests, 819 Storybook tests and 19 visual boards without changing baselines. Frontend verification passed all 45 architecture tests on retry after a load-related timeout. The source scan reported 206 warnings and no errors. Prettier passed.
- **Integration handoff for 3.3.** The selected prototype exists only as local changes in the original main checkout. This work is restricted to the separate Lotus worktree. Its static and live indexes contain the permanent production example and no `tea-views-paper-lotus--c`. Keep the source prototype available until the integration owner can safely retire those two files and their links together with the production replacement. Recheck concurrent edits in `frontend/stories/wheelCatalog/data/editions.ts`, `frontend/.storybook/wheels/originals.json` and `originals.spec.mjs`, preserve other additions and rerun the documented checks there.
- **Final verification.** `npm run verify:frontend` passed the source checks, full render suite, production build and continuity checks. All 174 browser cases were discovered. Nine affected journeys were executed. `git diff --check` and strict OpenSpec validation passed.

## Camera and stem follow-up

The design system owns this correction on `codex/anchor-lotus-paper`. It changes the Lotus renderer and regression tests. The wheel, 2D finish, theme, observations, camera, API and selection logic stay unchanged.

- **Readability.** The petal painter shares the same sampled edges and veins with the grain mapper. The tile sampler and triangle projection have separate responsibilities.
- **Predictability.** Model coordinates identify the fibres. The nearer surface wins at folds. The single stem draws after the petals with openings for observation dots. Labels and hit targets retain their existing order.
- **Cohesion.** The existing Lotus tile supplies both modes. The renderer reuses a bounded canvas and reads the tile once, with matte paint available during loading and on failure.
- **Coupling and TypeScript.** Typed projection and vertex inputs stay local to the Lotus design. There are no new scene props, effects or packages. Tests cover the projected fibre at three camera angles and pixel densities, and the stem draw order.
- **Storybook.** Verified `organisms-profile-scene--veined-paper` through the Lotus folio Wheel, 2D and 3D catalog links. English and Ukrainian overhead screenshots at 1100 × 840 and 390 × 840 matched the original byte for byte. Across 31 successive rotations on each viewport, the shared stem drew after the 39 petals. Drag, tilt, zoom, reset and delayed and failed tile loads preserved the observations. A test spot on the curved paper stayed within 0.3 CSS pixels of its projected position in 13 visible samples.
