# Ripple pools verification

## Ownership and review

The tasting workspace, gallery, availability view and saved review use the shared design system. The new files in `AromaCircle/Illustrated/Ripple` own the printed wheel. The files in `profile/styles/ripple` own the overhead drawing and the stones and water shared by both projections. Existing calls still supply the versioned model, access decisions, event handlers and projection. The only new files under public styles are six localized, flat Spring Mist images. The follow-up replaces the three tower prints. The change leaves the backend, transport, flags, saved editions and reference boards intact.

- **Readability.** The illustration, labels, water and stone painting have separate owners. Small private components describe the boat and temple.
- **Predictability.** Reuse the versioned bearings and radius, including the unknown-strength fallback. Use matching observations for paint and inspection. The same selection can be removed and re-added without randomizing a stone.
- **Cohesion.** The premium name formatter supplies sample, administration and review names. Preview prints and hovered wheels use the same style keys.
- **Coupling.** Only production components, shared data types and theme primitives enter the runtime. The scored six-infusion fixture stays in Storybook. The 3D projection retains the profile rim and original surface geometry. It shares the profile gradient and textured stone paths.
- **TypeScript review.** Reuse the style union, readonly profile points, infusion and selection contracts. The drawing receives the active infusion only when there is one. Preserve the mark list for point inspection and camera behavior. Browser drawing stays inside the existing rendering lifetime.

## Original comparison before the stone refinement

Verified using the development Storybook in the main checkout at `/Users/Andrii/Code/Pet/tea-taster`. The two G states were reopened with the pinned order at 1440 × 900 and 390 × 844 in English and Ukrainian. The approved art and the production scene used the same six Spring Mist infusions with the same illustrative strengths.

- Compared actual canvas paths after removing viewport scale. The single pool matched at 457 vertices and six overlaid pools matched at 2,756 vertices. Maximum normalized error was below 2 × 10⁻¹⁵. The single scene had 16 equal radial intervals and each overlaid pool had six. All contours used one center.
- The full wheel uses the landscape inside a narrow taste and character band when those choices exist. Subgroup labels appear in the engraved tracks. The historical sample preserved 142 choices and 26 outer categories. The live edition preserved its own 144 outer leaves. The lake disappears from the flat profile. The empty fixture had zero marks.
- In the live selection story, adding a note, changing its strength from five to two, removing it and restoring the original canvas all passed. Also checked touch selection on a Ukrainian phone, All, camera rotation, return to wheel, desktop hover and restoration, the locked viewer, its three tabs and Escape. The English name appears once. Ukrainian and Czech retain their existing localized strings.
- Captures of the 896 × 972 Spring Mist tower stage before and after the change were byte-identical in English, Ukrainian and Czech. No stored tower image changed. The six new stills use only the original locked sample observations. The illustrative scores in the comparison stories do not change the locked example.

## Automated checks

Used Node 24, Chromium and isolated copies of the edited paths against 09e9f30 to keep simultaneous local changes out of the results. The actual checkout also ran the development catalog. No visual baselines were replaced.

- The focused geometry, appearance, gallery and parity run passed 32 tests. Both projections retain Classic's measured point list, including sparse, untracked, empty and unrated cases.
- The disposable Compose gateway passed 12 tests in `browser/profile/styles.spec.js`, `browser/profile/style-release.spec.js` and `browser/tasting/availability.spec.js`. All four release tests also passed with test flags enabled.
- Before prototype removal, `npm run verify:design` passed 525 unit tests, 502 catalog checks and all 19 boards. The integrated scenario exercises an edit, strength change, removal and the preserved tower base. The dedicated locked Ripple pools story was added for the final run.
- Initial runs of the architecture formatting test exceeded its five-second budget with other processes running. Fewer workers passed the unmodified test. All 40 architecture tests, static checks, formatting, lint and type checking passed after the component placement and callback corrections.

## After removing the G study

The refreshed index contained all eight permanent IDs listed in [tasks](tasks.md). Each reopened in the running catalog. There were no remaining imports or entries for the temporary review. The earlier Aroma Atlas study remains a separate reference. Rechecked the nine localized wheel, profile and tower captures after concurrent edits to the other wheels. The images matched. The live edit and camera round trip also passed again.

The standalone `npm run verify:design` rerun passed lint and type checking, then exceeded the unit test time limits on three language cases in `parity.test.tsx` and one tracking case in `Tracking.test.jsx`. Both files passed all 15 tests when run together with one worker and the same limits. The parallel `npm run verify:frontend` run used the same Ripple pools files and passed all 525 unit cases. Both commands run `verify:code` and `verify:render`.

The full frontend command passed its source checks, unit tests, catalog build and 503 browser cases. It stopped at the first workspace board. I kept its actual, expected and difference captures and inspected the 914 changed pixels. All were in the paper texture at x 25–30 and y 255–461, outside the wheel. The earlier catalog also reproduced that difference. Rerunning the unmodified board suite with one worker passed 19 of 19. The production webpack build then passed. No snapshots, comparison rules or time limits were changed.

The final continuity check passed on the completed reports for 525 unit cases, 503 catalog cases and 19 visual boards. It also checked the inventories of routes, styles, stories, components, overlays and browser journeys. Only the affected gateway journeys were executed. Strict validation passed for the change. The change remains active for review.


## Follow-up to G · Smaller stones and matching water

The follow-up supersedes the original comparison of unchanged tower prints. At this stage the Full wheel illustration and 3D base were unchanged. The rim correction below supersedes the earlier base comparison.

- **Readability.** The flat pool and raised levels call the same stone painter. Each level draws its own stones before the next level. The gradient stops are defined once in `pigments.ts`.
- **Predictability.** The single-infusion stone size falls from 15.5 to 10.5 drawing units and the overlay size from 8.6 to 6.5. Pointer and touch distances remain unchanged. A gold and ivory stroke follows the inspected silhouette. Matching occurrences keep a lighter edge.
- **Cohesion.** The design system owns the stone texture, hatching, wash and preview prints. The scene keeps its existing camera, hint and observation list.
- **Coupling.** Only Ripple pools bypasses the common circular hover indicator. No other wheel, data contract, theme token, access decision or camera setting changes.
- **TypeScript review.** Reuse the projection, selection and readonly plane and point types. The existing typed Profile scene stories now also cover the measured 3D view and Ukrainian phone layout. Both drawing tests check that the outline follows the stone path, that hovering introduces no arcs and that both projections use the same gradient endpoints.

### Browser observations

- In Organisms / Profile scene, checked Ripple Infusion, Ripple Overlay, Ripple Empty, Ripple Phone, Ripple Pools, Ripple Evolution and Ripple Evolution Phone. Hovered Fig in infusion 3 at level 4 and Pear in infusion 3 at level 3. Pointer exit restored the exact prior canvas in both views. The 3D camera rotated and reset. The empty view had zero points.
- Tapped Fig and Pear on a 390 × 844 Ukrainian phone. Following Pear from the tower to the profile isolated two occurrences. The return to the tower kept all 42 measurements available.
- In Organisms / Style gallery / Ripple Pools, opened the profile, tower and wheel prints in English, Ukrainian and Czech. All nine prints loaded and Escape closed the dialog. Only the six profile and tower images were refreshed. A second capture matched all six files byte for byte.
- In Pages / Tasting wheels / Ripple Pools, selected an aroma at strength five, checked the new profile point and switched to the tower. The original Ink currents base was still present. The live preview was restarted after a simultaneous integration left the development server serving an older geometry module.

### Follow-up checks

The shared checkout changed during verification. Used two disposable snapshots with the working design system and local fixtures for the longer commands. Neither snapshot was a Git worktree. No reference board, tolerance, fixture observation or test timeout was changed.

- The shared checkout passed 35 focused profile, appearance, gallery and geometry tests after integration with Shino and Glazed Cup. TypeScript, Prettier and ESLint passed for the integrated work. Live Storybook was checked on port 6084.
- The frontend run on the 21341d4 base passed the architecture checks, 542 unit tests and the catalog build. Full catalog runs reported an intermittent screenshot timeout on the header hover check at 390 and 1440 pixels. Both header checks passed together on a separate run. All 19 boards passed with a single worker. The production webpack build passed.
- The design run on the d048570 base passed 548 unit tests. Its first catalog run passed 523 of 525 checks. The snapshot had a pre-Shino count of three free choices in the gallery story, preventing the Preview Only and live Ripple pools interactions from starting. Rebuilt with the working checkout's current count based on the offered choices. All 27 affected catalog checks then passed, including both header sizes, every Tasting wheels story and the Ripple pools editing journey. All 19 reference boards passed.
- The disposable gateway covered style release, the style picker and administration. Thirteen of 14 cases passed together. Lotus artwork recovery observed the prior draft key once and passed twice when repeated unchanged. All four style release cases passed with test flags enabled. Removed the disposable containers and their volumes.
- For the frontend snapshot, ran the two header hover tests separately from the other 507 catalog cases. Both groups passed. Playwright merged the two reports. The continuity check accepted 542 unit tests, 509 catalog cases and 19 visual boards. It also checked the inventories of routes, styles, stories, components, overlays and browser journeys. Only the affected gateway journeys were executed.

## Rim correction

The design system now selects artwork by edition throughout the transition. Removed the halfway artwork substitution from AromaCircle and its redundant state from the gallery animation. The projection still tilts the wheel and hides the center landscape. Profile geometry, stones, camera and access behavior are unchanged.

The live Ripple Infusion story retained one SVG with 142 choices from the profile to 3D and back. A browser observer saw only Ripple pools at 103 distinct lift values in English at 1140 × 860 and 112 in Ukrainian at 390 × 860. Ripple Evolution, the live editing journey and the saved premium review now check the Ripple pools rim. Captured the tower print again in English, Ukrainian and Czech.

The animated gallery preview kept Ripple pools at all three stops. The gateway saved-review journey passed. The gallery hover journey timed out loading Shino once and passed unchanged on rerun. Strict validation passed.

Both frontend verification commands initially stopped at a selection-tray button count in concurrent work. Excluding that work in the temporary copy based on 2adfa963, all 578 unit cases and the production build passed. The catalog passed 539 of 541 checks, including the new Ripple pools round trip. The two header hover timeouts passed separately. The visual comparisons initially differed in the paper texture at x 25–30, outside the wheel. The final serial run passed all 19 boards with unchanged references. The aggregate commands did not finish in one run.
