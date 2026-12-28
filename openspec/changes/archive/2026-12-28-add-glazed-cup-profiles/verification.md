# Glazed Cup implementation review

## Ownership and contracts

The frontend design system owns drawing and input. The existing tasting and review features supply data and permissions through ProfileWorkspace. Shared models retain ownership of angles, intensity, planes and revision resolution. No server, schema, API or feature decision changes are involved.

- **Readability.** Keep the artwork decision at the painter and separate the well, ribbons and lifecycle. ProfileScene already has seven files, so new drawing modules and tests belong under design-system/profile.
- **Predictability.** Derive display values from the same immutable points and projection as the accessible controls. Keep true heights across gaps and limit the strongest observation rule to decorative pigment.
- **Cohesion.** Reuse the disk, ProfilePanel, CameraControls, InfusionMarkers, Alert and Button with existing localization and tokens. Keep resource disposal with the drawing owner.
- **Coupling.** Only the lazy renderer depends on Three.js. Gallery tiles and 2D use pure numeric inputs. The page stories use production components and an independent local fixture.
- **TypeScript.** Use explicit type imports and aliases, read-only points and tagged selections. Narrow optional infusion numbers and rendering failures. Keep browser effects out of model code.

## Dependency inventory

Node 24.17.0, clean npm ci. Runtime three 0.188.0 uses the MIT license reproduced in frontend/public/third-party.txt. Development declarations use @types/three 0.188.0. Include this runtime in the next root distribution inventory maintained by protect-proprietary-source-code. No vendor assets or remote requests.

## Shared scene checks

- The isolated Pearl trails worker compared the 704 px well and four filtered 160 px renders with the study byte for byte in Chromium with WebGL disabled. The reference returned 39 marks. A dense 136-pigment check bounded the texture at 209 px. The Glaze ribbons worker verified numeric camera alignment, rendering in Chromium and a single context loss callback.
- The combined projection, profile controller, scene, workspace and gallery run passed 79 tests and TypeScript. A Chromium run on port 6049 checked reversal mid-lift, keyboard rotation, simulated context loss, return to the 2D plan and successful retry with infusion 3 retained. The plan made no Three.js requests. The hover illustration completed both projections and stopped on leave with no Three.js or API requests. Reduced motion kept the tile still.
- Inspected organisms-profile-scene--pearl-trails and --glaze-ribbons (39 points and six tower levels), --cup-dense (129 points, 20 levels), --cup-sparse (12 points, two levels), --cup-session (five, unnumbered), --cup-empty, --cup-recovery with retry, and --flowing-hues-profile and --flowing-hues-tower (32 points). Also checked organisms-profile-panel--table, templates-profile-workspace--member and organisms-style-gallery--flowing-hues. Kept the shared header, paper, accessible panel, camera, wheel edition and keyboard handling.

## Page comparisons

The 6049 integration catalog uses the production workspace and a local six-infusion fixture. Compared the two 6024 prototype stories at 1440 × 900 and 390 × 844 in English and Ukrainian with pages-review--pearl-trails and pages-review--glaze-ribbons. Rechecked Czech at 320 × 740 and 1440 × 900. Each plan and tower had 39 observations and a fitted width, with six numbered controls only in the tower. The well, curling pigment, wheel bearings, gaps and glossy ribbon edges match the selected references. Corrected the initial low labels by leading from the strongest visible pearl and clearing the printed rim. Production retains its localized labels, accessible controls and independently scrolling panel, including the larger mobile number targets.

Tested pages-live-tasting--pearl-trails (member, picker available), pages-live-tasting--glaze-ribbons (guest, picker hidden), pages-review--pearl-trails (owner) and pages-review--public-glaze-ribbons (public revision only). Keyboard and emulated touch traced five Moss observations, focused one cell and returned to all 39. No API requests or page errors occurred in these offline examples. Device keyboard testing remains outside the browser emulation.

Independent review found a cold-import zoom reset. The motion clock now holds its current pose while the module loads, verified by the interrupted request test and new reduced-motion tests from the full wheel and a zoomed plan.

## Gateway parity

All four cases in browser/profile/profile-parity.spec.js passed on the local isolated gateway, including tracked and session Glazed Cup. Exact comparisons cover the marks canvas and, for the glazed tower, a nonempty rendered layer composited with the marks. The tracked fixture retains a 1 to 3 gap and adds an adjacent 3 to 4 pair. Saving, opening the owner result, reloading and visiting the shared result produced identical images and intensity descriptions. Saved groups and scores matched the input.

Architecture inspection passed for 763 sources. The existing stage and motion hooks retain one shared timing, input and resize lifecycle for every wheel. The Glazed Cup functions with length advisories keep related label drawing, the per-pixel enamel calculation and renderer cleanup together. The design system owns those routines. They have separate tests for coordinates, pixels and disposal. No lint disable or architecture exemption was added.

## Motion and rendering cost

Chromium tracing of the six-infusion live journey showed the compositor waiting on WebGL readback for more than two seconds on individual frames under load. The shader begins compiling on the flat part of a requested lift. A hidden layer skips drawing. Intermediate frames use fewer triangles and a 160,000 pixel limit on the pottery alone. At rest the renderer restores the detailed curved surface at up to two device pixels per CSS pixel and four million pixels overall. The marks, text and pointer calculations use the original projection throughout. The selected design retains its clear coat, reflective edges and exact measured endpoints. The scene tests compare corresponding mesh corners and confirm reuse between changes in detail.

Rechecked the production tower at 1440 × 900 in English, Ukrainian and Czech, 390 × 844 in English and Ukrainian, and 320 × 740 in Czech after tuning. Each had 39 points, six levels and two canvases. Inspecting the English desktop and Ukrainian phone captures showed the same interrupted Moss trail, spacing between pearls and gloss on the curved rims. These checks used local browser emulation. They do not measure performance on physical phones.

## Reference images and ownership

The design run at d4dbe8b passed 549 unit tests and 502 catalog checks. Initial board failures on 1 and 18 differed by a single channel level in a six-pixel-wide area at the far left of the desktop paper. Board 16 also varied by up to four levels on the right in subsequent captures. Retained the failed captures for review. All 19 passed together on a repeat with the original references and tolerances.

The isolated integration checkout preserved the approved captures and permanent stories. After the merge, the owning checkout contained the tracked proposal and task list. Only the two temporary stories used the seven study files. See [task 6.3](tasks.md#prototype-retirement-for-63) for the removed paths and final checks.

## Verification on the original e145240 base

- The static build with the optimized renderer passed all 502 catalog checks and all 19 boards together. The catalog included the previously intermittent keyboard, drag and header hover checks. Repeated the live Storybook reversal, lost context and retry with infusion 3. No Three.js request occurred in the initial plan.
- Used a disposable gateway with mock OAuth, the test admin and its own database. Checked the observed port after each restart. With flags off, the eight task 6.2 suites plus the affected language suite covered 33 cases. The combined run on port 55257 passed 30 directly. The live transition, Tea Room session parity and gallery checks passed together on retry after gateway readiness recovered. The Glazed Cup tracked and session comparisons passed directly. With flags on, all three style-release checks passed on port 55256. No skips. Removed the disposable services and volume after verification.
- Early runs under high host load had timeouts, an intermittent gallery selection and a fixture request failure while the gateway was unhealthy. The successful retries kept the original browser deadlines. These timings describe local browser performance under load.
- On the approved base, the combined frontend command first stopped at catalog timeouts. Its rerun passed architecture (40 cases and 763 inspected files), formatting, lint, boundaries and type checking, then hit one five-second timeout in the read-only premium Result test. The isolated rerun passed both Result cases. The full unit rerun passed all 551 tests across 107 files. Ran the remaining stages separately, including the production build and the continuity checker with passing unit, catalog and board reports. Browser discovery counted 152 journeys. Only the affected suites above were executed.
- The production build placed Three.js and the Glazed Cup renderer in three asynchronous chunks, 573,176 bytes together or 142,905 bytes gzipped individually. None appeared in any initial route entry. The 10 initial tasting scripts totaled 440,970 bytes gzipped. Vite warned about the size of the separate admin bundle. No performance thresholds or test baselines changed.

## Compatibility with the newer Mountain fan transition

Local main advanced from e145240 to 09e9f30 during implementation. Kept the verified Glazed Cup changes through ccb6eb6 and incorporated those committed upstream changes on integration only. The shared scene and preview now supply both the resolved style and the published Glazed Cup identity. The projection uses the same camera travel for both. Mountain fan completes its opening before the aromas move. Only Glazed Cup uses the fitted glazed dish, well and lit ribbons. The projection function retains the shared camera, disk, target and return values in one calculation to avoid mismatched transforms during reversal.

Reopened the two production review stories in the combined workspace. The 1440 × 900 English profile and tower captures and the 390 × 844 Ukrainian profile were byte-identical to their pre-integration captures. The Ukrainian phone tower varied by up to three channel levels on 72 pixels of glaze. Inspected both images. All four had 39 points, the tower retained its six levels, and layout and data remained unchanged. Rechecked reversal, context loss and retry, focus, gallery hover and reduced motion. The initial plan and animated gallery made no Three.js requests.

Combined checks against 09e9f30 used the same Node 24 installation and lockfile.

- Architecture passed 40 cases on retry with 763 inspected files and 162 advisory warnings. The first run exceeded five seconds in the ESLint layout fixture. Formatting, lint, source boundaries, type checking and all 552 unit tests passed.
- The rebuilt disposable gateway passed all 34 selected journeys at 55267 with flags off and all four release and grant checks at 55271 with flags on. These runs had no failures or skips. This includes the live transition and all four saved-result comparisons. Removed the test services, volume and integration Storybook server.
- All 19 reference screens passed unchanged. The production webpack build passed. Its ten initial tasting scripts totaled 441,859 bytes gzipped. All three asynchronous renderer chunks were unchanged, with none in any initial route entry.
- The first combined catalog passed 509 of 510 cases including the Mountain fan transition and both glaze interaction tests. The desktop header hover comparison timed out on the original run and an isolated repeat. Separately checked all three tabs at 1440 and 390 pixels. The returned header matched the original image exactly after hover ended.
- A repeat of the full catalog timed out on the 1440 and 390 px header hover comparisons. After pointer exit in one reproduction, the active tab had two changed edge pixels at (104, 10) and (104, 11) with a maximum channel difference of two. The pointer was outside the tab and the hover fill was transparent. Both original tests subsequently passed with the phone case marked flaky. No comparison thresholds, waits, fixtures or reference images were changed to accommodate this.
- The final unmodified catalog run passed all 510 cases together, including the two header hover comparisons. The continuity check passed on the actual reports for 552 unit tests, 510 catalog checks and 19 boards. It discovered 153 browser journeys. The 34 flag-off and four flag-on runs above cover the affected subset. Verification used the component stages of the frontend scripts after the intermittent failures. The tests do not include later commits on main or concurrent working edits.

## Final prototype retirement

After merge `694de0dd`, the source catalog on port 6024 contained both revision 1 studies and seven permanent examples. Confirmed no outside imports of the study. A clean install from the merged lockfile supplied the same files for Three.js, its declarations and six dependencies. Replaced only the study links and installed the missing dependencies in the owning checkout. The four approved design images retained their original hashes.

After removing the study, reopened both Pearl trails and Glaze ribbons under `organisms-profile-scene`, `pages-live-tasting` and `pages-review`, and the public Glaze ribbons review. All seven rendered at 1440 × 900 in English and 390 × 844 in Ukrainian without page errors or horizontal overflow. Each displayed 39 observations. The tower alone had six numbered controls and a second canvas. Both temporary IDs were absent.

The English reviews and Ukrainian tower matched the earlier merged captures pixel for pixel on the first pass. The first Ukrainian plan differed around the printed ring. Reopened both phone stories independently in the source catalog and a fresh Storybook on port 6174 from the merged frontend. The two catalogs produced identical phone images for each view, including an exact match to the earlier plan. No reference or threshold changed. The earlier gateway checks cover the product implementation. Retirement removed only local Storybook material and changed neither the application nor the API.

On a clean copy of merge `694de0dd`, the design check passed lint, types and 558 unit tests, then passed 525 of 526 catalog checks. All seven Glazed Cup references and both glaze interaction tests passed. The unrelated Preview Only story stopped at a hardcoded count of three free choices after Shino became the fourth. Three isolated repeats reproduced it. Commit `2adfa963` already derived the count from the fixture, so the repeat used a clean copy of that commit with the same lockfile.

On `2adfa963`, `npm run verify:design` passed lint, types, 567 unit tests, the Storybook build and 529 catalog checks including Preview Only and both glaze interaction tests. The first board run passed 18 of 19. Preserved the failed comparison and inspected the 914 changed pixels on board 1. Each differed by a single channel level within x = 25–30 and y = 255–461 at the left edge of the paper. Reran the full board stage with `TEA_CANDIDATES=0 npm run test:boards`. All 19 passed with unchanged references and tolerances. The clean runs exclude later concurrent changes on main.
