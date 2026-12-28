# Tasks

## 1. Establish the shared design system contract

No other change is a prerequisite. One integrator owns the shared projection types, test fixture, dependencies and notices. Dependency preparation can proceed alongside the model tests.

- [x] 1.1 Review `frontend/ARCHITECTURE.md`, the component API, tokens and current profile stories. Record the design system owner, feature boundaries, four quality decisions and TypeScript review per [design](design.md#establish-one-drawing-contract), applying Frontend Fundamentals before Google TypeScript Style. Check folder sizes and identify shared components before editing consumers.
- [x] 1.2 Declare and lock the Three.js runtime and development declarations compatible with 0.188.0 in `frontend/`. Verify Node 24 and a clean `npm ci` independent of the study's symlinks. Check `public/third-party.txt`, supply attribution details to `protect-proprietary-source-code` for any root inventory edits and confirm the installed versions and notices.
- [x] 1.3 Carry the existing resolved Flowing hues identity into the design system painter contract. Test private version 2, public revision 3, the same-name historical edition, mismatched versions and unrelated styles against the existing appearance rules.
- [x] 1.4 Recreate the [six-infusion reference](design.md#reproducible-reference) as a deterministic, typed fixture independent of prototype imports. Test the pure point, pigment and consecutive-pair helpers for 39 observations, 29 pairs, the Moss gap, all five radii, unset 4, stable bearings, one unnumbered set, empty groups and numbers 1 through 20.
- [x] 1.5 Define and document the shared frame, well texture input, draw and disposal contracts in the design system. Verify endpoint projection with a test double across lift, zoom, rotation and resize. Run focused unit tests and `npm run typecheck` before splitting the drawing work.

## 2. Draw Pearl trails

After group 1, this group owns only the 2D glaze modules and their colocated tests. It can proceed alongside group 3 using the shared frame and texture contract.

- [x] 2.1 Generate the recessed well, bounded trails, swirl, grain and rim highlights from pinned colors. Test deterministic rendering, strongest visible extent per aroma, single-infusion filtering and the absence of pigment for empty or inner-only picks.
- [x] 2.2 Draw the highlight and outline of every pearl at its projected point. Test coincident occurrences, focus precedence, subdued context and exact marker counts with no decorative targets. Confirm the plan works with WebGL disabled.
- [x] 2.3 Cache the well texture by visible content and bounded resolution. Test invalidation after edits, selection and wheel changes, and verify that moving the camera or pointer does not regenerate the pigment. Document cache ownership beside the renderer.

## 3. Draw Glaze ribbons

After group 1, this group owns the 3D module, reusable numeric strip geometry and their tests. Use a test texture until group 2 supplies the finished well. Leave scene wiring to group 4.

- [x] 3.1 Build the twisted strips and narrow reflective edges from adjacent same-aroma pairs. Test both endpoints against measured coordinates, verify the two runs for 1, 2, 4, 5 and exclude bridges over absent, empty or other-only infusions. Confirm isolated and untracked points produce no ribbons.
- [x] 3.2 Use an orthographic Three.js scene with the glazed dish, local texture, soft light and clear coat. Test alignment with the shared frame during lift, orbit, zoom and resize. Verify selected and subdued layers preserve all heights and the same base plane.
- [x] 3.3 Bound pixel density and render on change. Test repeated create, update and dispose cycles, context loss and initialization failure, including listener and GPU resource cleanup. Document the module's browser-only lifecycle and confirm the 2D path has no Three.js runtime import.

## 4. Integrate and verify shared components

After groups 2 and 3, one integrator owns `ProfileScene`, shared paint dispatch, interaction tests, gallery preview, component documentation and permanent component stories. Finish this work before changing page compositions.

- [x] 4.1 Compose the disk, inert WebGL layer and interactive marks using one projection and the existing motion clock. Test direct and reversed transitions, stale imports, reduced motion, initial frame readiness and a return to the last working infusion. Confirm unchanged rendering on other wheels.
- [x] 4.2 Keep tower failure local and reuse localized alert and retry controls. Test blocked loads, unsupported WebGL2 and lost contexts with panel inspection, working 2D and Full wheel, retained edits, recovery and no stale view after switching tastings.
- [x] 4.3 Exercise point, selector and row traces, single cells, group selection, All, panel tabs and independent Names and Infusions controls. Test existing hit tolerances, overlapping points, keyboard orbit, drag release, zoom, reset, touch, focus and localized hints against the [spec delta](specs/tasting-profiles/spec.md).
- [x] 4.4 Update only the Glazed Cup gallery illustration using the fixed sample and projected strips. Verify wide-screen hover and immediate stop on leave, static touch, keyboard and reduced motion, unchanged premium previews and no private data, requests or WebGL contexts for gallery tiles.
- [x] 4.5 Extend typed `ProfileScene` stories including `FlowingHuesProfile` and `FlowingHuesTower`. Retain the existing 32-point fixture checks and add separate 39-point reference cases, sparse, dense, untracked, empty and failure states. Check `ProfilePanel`, `ProfileWorkspace` and `StyleGallery` stories, update `src/design-system/Components.md` and record verified story IDs. Inspect the shared stories via `npm run storybook` before page work.

## 5. Verify live and saved tastings

After group 4, the tasting and review story files can be updated independently. One owner coordinates the browser suites, parity assertions and story catalog documentation.

- [x] 5.1 Exercise the production workspace in `stories/tasting/LiveTasting.stories.tsx` and `stories/review/Review.stories.tsx`. Add or update typed coverage for guest, member, owner and public views. Verify the pinned artwork with the picker enabled and hidden and document the permanent references in `stories/README.md`.
- [x] 5.2 Update affected browser tests to target the interactive layer explicitly. Retain the exact marker comparison in `browser/profile/profile-parity.spec.js` and verify the completed composite independently through save, first review, reload and public sharing for tracked and untracked tastings. Confirm unchanged saved fields and no additional public requests for private data.
- [x] 5.3 From `frontend/`, run `npm run storybook` and compare the production pages with all four [revision 1 captures](design.md#selected-design) and both original stories where available. Check English, Ukrainian and Czech on desktop and phone, 320 px layout, focused controls, translated long names, sparse and 20-infusion records. Record story IDs, sizes, comparisons and any gaps.

## 6. Complete combined checks and retire the study

After group 5, serialize gateway runs that mutate the disposable catalog or flags. The integrator owns final verification and cleanup in the source checkout.

- [x] 6.1 From `frontend/`, run `npm run verify:architecture`, `npm run verify:design` and `npm run verify:frontend`. Review visual differences under `frontend/verification/README.md` without replacing baselines simply to pass. Check built chunks and initial requests for deferred Three.js, test repeated view switches and record performance, results and gaps.
- [x] 6.2 Follow the disposable gateway guide with mock OAuth and admin fixtures. Run `npm run browser -- browser/profile/profile-live.spec.js browser/profile/profile-review.spec.js browser/profile/profile-parity.spec.js browser/profile/styles.spec.js browser/profile/style-release.spec.js browser/tasting/flowing.spec.js browser/tasting/availability.spec.js browser/tasting/publication.spec.js` in the appropriate flag states. Verify the actual gateway port after restarts, document both states and account for skips and failures.
- [x] 6.3 Only after matching permanent stories and repository checks pass, review references and local edits in the source checkout. Remove only the two temporary exports and exclusive files [listed in the design](design.md#reproducible-reference). Verify the temporary Storybook IDs are gone, reopen both permanent views, rerun affected catalog checks and record results, remaining gaps and any ownership conflicts. Preserve the reference captures.

### Prototype retirement for 6.3

Compared revision 1 of `pages-prototypes-glazed-cup--c` and `pages-prototypes-glazed-cup--c-tower` with `pages-review--pearl-trails` and `pages-review--glaze-ribbons` in English and Ukrainian at 1440 × 900 and 390 × 844. Both production views preserve all 39 observations and the tower shows six levels. See the [comparison and gateway results](verification.md#page-comparisons).

After merging into `main` at `694de0dd`, checked the owning checkout at `/Users/Andrii/Code/Pet/tea-taster`. Only the two selected exports used the untracked study. Removed `frontend/stories/GlazedCupPrototype/` with `GlazedCupPrototype.stories.tsx`, `Study.tsx`, `Study.module.css`, `brew.ts`, `frame.ts`, `porcelain.ts` and `kiln.ts`. Replaced the two local study links with the identical locked Three.js packages and retired `frontend/node_modules/.cup-story/`. Kept all four [reference captures](design.md#selected-design), shared code and other prototypes.

Reopened [Pearl trails](http://127.0.0.1:6024/?path=/story/pages-review--pearl-trails) and [Glaze ribbons](http://127.0.0.1:6024/?path=/story/pages-review--glaze-ribbons) after cleanup. The live index lost exactly the two temporary IDs. The live and rebuilt catalogs retained both views under `organisms-profile-scene`, `pages-live-tasting` and `pages-review`, plus `pages-review--public-glaze-ribbons`. All seven passed in the live catalog at both reference sizes. See [final verification](verification.md#final-prototype-retirement).

Ran `npm run verify:design` after retirement on the merged frontend, then on `2adfa963` with the corrected gallery fixture. Lint, types, 567 unit tests and 529 catalog checks passed. The board stage passed all 19 on a separate rerun with the original references. No ownership conflicts or outstanding cleanup.
