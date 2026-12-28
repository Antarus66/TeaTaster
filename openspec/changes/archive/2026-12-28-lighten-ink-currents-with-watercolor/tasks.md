# Tasks

## 1. Shared Watercolor painter

The brush helper and its tests can start independently of the other profile changes. Keep this group within `frontend/src/design-system/profile/styles/` and use the existing typed geometry.

- [x] 1.1 Implement the [selected brush treatment](design.md#draw-one-wash-per-visible-position) with pinned leaf colors, translucent washes, highlights and tinted edges. Test light, dark and green aromas, projected tip alignment at different angles, and canvas state restoration.
- [x] 1.2 Test the per-frame wash selection and fade on lift. Cover equal and different effective levels, recorded four versus unset, single-group filtering, traces, sparse numbers, untracked data and empty groups. Confirm all measured occurrences remain intact and run `npm run typecheck` from `frontend/`.

## 2. Integrate the shared scene

After group 1, verify the `replace-ripple-pools` split before wiring the painter. One integrator coordinates shared files with the owners in [Impact](proposal.md#impact).

- [x] 2.1 Verify that the flat Ripple pools painter and sample path are independent of Ink currents. Record reference renders for Full wheel and both Ripple pools projections before changing shared code. If the split is absent, wait for its owner.
- [x] 2.2 Route only `brush` through Watercolor in the existing projection pass. Preserve markers, annotations and hit testing. Extend `profile/styles/parity.test.tsx` and its canvas mock for radial gradients. Check mark parity with Classic, animated and reduced-motion endpoints, and the unchanged renders from 2.1.
- [x] 2.3 Add permanent typed `ProfileScene` coverage for the flat brush profile and verify `BrushWakes`, `SparseInk` and the existing Full wheel story. Document the style boundary in `src/design-system/Components.md`. Inspect the stories with `npm run storybook` before dependent page and sample work.

## 3. Cover the two views and their previews

After group 2, the page stories and browser tests can proceed alongside the six sample images. Verify the gallery after both paths are complete.

- [x] 3.1 Extend the production `BrushWakes` journey in `stories/profile/TastingStyles.stories.tsx` to exercise both projections. Compare the Spring Mist scene with the [four approved captures](design.md#selected-design) and the original story. Check English, Ukrainian and Czech at 1440 × 900 and 390 × 844. Record the story IDs, focus, layout, empty and fallback results.
- [x] 3.2 Extend the affected `browser/profile/` checks for infusion 3, All, Jasmine tracing, a single cell, keyboard and touch rotation, zoom, reset, label toggles and reversal. Verify that the panel, working infusion and pinned data survive switching views and that a live visual choice is never persisted.
- [x] 3.3 Capture the six localized Spring Mist prints from the production stories using `verification/stylePrints.mjs` in isolation. Check that the asset diff contains only `profile/ink.webp` and `tower/brush.webp` for `en`, `ua` and `cs`. Verify `PreviewOnly`, fixed sample isolation, hover and return, reduced motion and unavailable images. Record the permanent examples in `stories/README.md`.

## 4. Verify and retire the study

Combine all prior groups before these checks. Keep the approved prototype available until the production comparison passes.

- [x] 4.1 From `frontend/` run `npm run verify:design` and `npm run verify:frontend` including architecture checks. Review differences per `verification/README.md` and retain the original baselines unless a visual change is intentionally reviewed. Record ownership, boundaries, the four quality decisions, TypeScript findings, coverage and remaining gaps.
- [x] 4.2 Against the disposable gateway with mock OAuth and the applicable flag and grant states, run `npm run browser -- browser/profile/profile-live.spec.js browser/profile/profile-review.spec.js browser/profile/profile-parity.spec.js browser/profile/styles.spec.js browser/profile/style-release.spec.js`. Record results for live, owner, public, locked and granted cases, including skips. Confirm the [acceptance scenarios](specs/tasting-profiles/spec.md) and unchanged access.
- [x] 4.3 After the checks and comparisons pass, check local edits and references in the source checkout. Remove only the five temporary files under `frontend/stories/InkCurrentsPrototype/` listed in [Selected design](design.md#selected-design). Preserve shared fixtures. Run `npm run build-storybook` and `npm run test:storybook`, confirm the temporary ID is absent and permanent stories pass, and record the results. Run `openspec validate lighten-ink-currents-with-watercolor --strict` from the repository root.

## Implementation and review

The frontend design system owns the brush renderer. The existing profile scene and gallery pass it the resolved style. No changes to editing, persistence, release decisions, permissions, the API or shared tokens.

- **Readability.** `watercolor.ts` separates pigment choice from the two washes and fine threads. Color comes from the pinned leaf and existing panel and muted tokens.
- **Predictability.** Each frame tracks coincident aroma IDs and effective levels locally. Repeated washes reach full weight by 20% lift. Every measured point remains available to the existing selection and hit testing.
- **Cohesion.** The projection paints Watercolor behind the marks and annotations. The same painter serves live tasting, saved reviews and gallery animation.
- **Coupling.** Only `brush` dispatches to Watercolor. The shared scene keeps the camera, timing, filtering and labels. TypeScript uses type-only imports, readonly marks, a narrowed selection and a surface style that excludes `brush`. Type checking passed.

### Visual checks

Compared in Chromium from `/Users/Andrii/Code/Pet/tea-taster` with `npm run storybook` on port 6091. The source checkout contained the independent Ripple pools split before integration. The before and after renders of `organisms-profile-scene--ink-currents`, `--ripple-wheel`, `--ripple-overlay` and `--ripple-pools` had zero changed pixels.

| Permanent Storybook IDs | Result |
| --- | --- |
| `organisms-profile-scene--watercolor`, `--brush-wakes`, `--sparse-ink` | Checked both motion preferences and a mid-lift reversal. Spring Mist has 42 observations. Sparse has 19. The 20-infusion example has 100. Empty and inner-only show zero points and the empty message. An unavailable wheel shows the recovery alert. |
| `pages-review--watercolor-profile`, `pages-review--watercolor-tower` | Compared with `pages-prototypes-ink-currents--a` in English, Ukrainian and Czech at 1440 × 900 and 390 × 844. All 12 canvases matched exactly. The scene regions matched the four approved captures pixel for pixel. One Ukrainian desktop 3D capture differed outside the canvas during settling. A settled repeat matched exactly. The active view tab retained focus. The panel sat beside the desktop stage and below the phone stage without horizontal overflow. |
| `pages-tasting-wheels--brush-wakes` | Applied Ink currents, visited 2D and then 3D with infusion 3 active on both sizes in all three languages. |
| `pages-tasting-wheels--preview-only`, `--desktop`, `organisms-style-gallery--missing-image` | Verified 3D first, then 2D, using fixed Spring Mist images with no editable content. Escape returned focus. Only the hovered brush card animated and returned to the wheel. Reduced motion kept a still. An image failure showed the unavailable message. |

Captured the prints with an isolated copy of `verification/stylePrints.mjs` restricted to the two requested views. Of 36 original asset checksums, only `profile/ink.webp` and `tower/brush.webp` changed in each of `en`, `ua` and `cs`. The real gateway test with a simulated premium grant distinguished unset Jasmine in infusion 1 from an explicit four in infusion 3, preserved the gap and trace, and restored the pinned Tea Room drawing on reload with an identical draft.

### Gateway verification

Using the disposable local Compose gateway and mock OAuth, all 25 tests passed with flags off in `profile-live`, `profile-review`, `profile-parity`, `styles` and `style-release`. After the flag-on API restart, all 10 tests passed in `profile-live` and `style-release`. No skips. These covered live drafts, owner and public records, locked samples, active and withdrawn grants, reload and sharing. No access or persistence code changed.

The permanent review stories also passed keyboard rotation, zoom, reset, phone touch rotation, infusion 3, Jasmine tracing and return to Full wheel in all three languages. On a phone the Raspberry tip exposed the unset-strength hint. Simulated canvas loss allowed retry and return to Full wheel.

### Integrated checks before study removal

Ran on isolated frontend snapshots to keep concurrent catalog and gateway outputs separate. The Watercolor sources, stories, journey and six images matched the source checkout. Unrelated disposable design studies were excluded.

- `npm run verify:design` passed lint, type checking, 540 unit tests, the Storybook build and 512 catalog checks. The first board run differed on board 1 at x = 25–30 along the form edge by one RGB level. Repeated captures alternated between exact agreement and the same difference. A later board 18 diff matched the pre-implementation diff byte for byte. All 19 passed together on a serial rerun. No reference or threshold changed.
- `npm run verify:frontend` passed in full, including architecture, formatting, lint, type checking, 540 unit tests, 512 catalog checks, all 19 boards, production build and coverage continuity. The existing function-length warning on `paint` remains. It coordinates the passes in drawing order and delegates the new brush details to `watercolor.ts`.

### Study retirement

After comparison and the integrated checks, verified local references, untracked ownership and the five original SHA-256 checksums in `/Users/Andrii/Code/Pet/tea-taster`. Removed only `frontend/stories/InkCurrentsPrototype/{InkCurrentsPrototype.stories.tsx,Study.tsx,Study.module.css,InkScene.tsx,brush.ts}`. Kept the shared profile fixtures, approved screenshots and unrelated studies.

The refreshed development and built indexes dropped only `pages-prototypes-ink-currents--a` (451 to 450 entries). Reopened all eight permanent examples listed above on desktop and phone. All four scene regions still matched. After removal, `npm run verify:design` passed 540 unit tests and `npm run build-storybook`. `npm run test:storybook` passed 510 of 511 checks on the first attempt. The 1440 px header hover check timed out, then passed with `--last-failed`. All 19 boards passed together on a serial rerun after intermittent form-edge differences on boards 1 and 16. The board 16 diff matched the pre-implementation diff byte for byte.

During verification other changes added Shino to the gallery and updated Glazed Cup and Ripple pools. The gallery story now checks the number of choices against the fixture and the premium catalog. No Watercolor change writes a Ripple asset or selects a Ripple renderer. Rechecked the merged checkout at `694de0dd` with type checking, story lint, a fresh Storybook build, 11 passing focused catalog and header tests, and live and locked stories in all three languages at both sizes. All four approved regions still matched. The full frontend and gateway runs above preceded those concurrent merges.

All 25 focused Watercolor and mark parity tests passed on the merged renderer. The six Watercolor images and affected sources matched the final tested snapshot. `openspec validate lighten-ink-currents-with-watercolor --strict` and the scoped Git whitespace check passed.

### Archive integration

The separate Ripple redesign was still pending on main. To keep the Watercolor commit independent, Brush wakes uses the new wash and Ripple pools keeps the existing painter. The three original flat preview images were copied byte for byte to dedicated Ripple sample paths before updating the six Watercolor prints. The profile and gallery specs now distinguish the two treatments. The isolated candidate passed type checking, 32 unit tests, the Storybook build and 10 focused catalog tests.
