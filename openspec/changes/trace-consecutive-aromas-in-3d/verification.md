# Implementation review

The profile model owns numeric adjacency. The design system owns trace eligibility, palette selection and projection. The public wheel metadata, published IDs, workspace, panel, controls and API stay intact. The history still shares stage preparation and the Cloudy Mountains work shares the painter. Leave their layout and interaction state to their owners.

| Decision | Implementation |
| --- | --- |
| Readability | Separate eligibility from frame drawing. |
| Predictability | Use the narrowed whole-aroma selection and original point references on each eligible frame. |
| Cohesion | One adjacency rule serves all artwork. The design layer chooses ink. |
| Coupling | Keep canvas code out of the model and metadata entry. Preserve lazy 3D loading. |

The initial catalog, appearance and publication validation suites passed all 34 tests with jsdom.

## Rendering review

The TypeScript adapter narrows the existing selection, handles every registered artwork and distinguishes the flowing face. The model exposes readonly pairs. The private stage input reuses the measured points and published label colors. The painter uses the current camera and restores canvas state. A custom surface keeps control of its own painting. The overhead history still bypasses the interactive trace. The public registry, generated contracts, theme and baselines are unchanged.

- The model, geometry and Glazed Cup contract checks passed 14 tests. The projection and Citrus checks passed 25. They cover sparse groups, exact IDs, changes of strength and collection, all nine designs, both compatible illustrated collections and historical Minimalist.
- The selected study and permanent review matched for Shino, Ink currents, Mountain fan, Lotus folio and Ripple pools at 1440 × 900 in English, 390 × 844 in Ukrainian and 320 × 700 in Czech. For Moss, Lemon and All, all 15 comparisons agreed on the three paint passes, widths, opacities, pigments, endpoint clearance and coordinates relative to the canvas center. The phone layouts differed in canvas height by about 2.8 CSS pixels.
- In the running Storybook, checked `organisms-profile-scene--fine-lines`, `pages-tasting-wheels--fine-lines`, `pages-review--fine-lines` and `pages-review--shared-fine-lines`. All 20 viewport and locale checks passed across English and Ukrainian at desktop and phone sizes and Czech at 320 pixels. In the review, checked keyboard rotation, zoom, reset, row and cell selection, and clearing. Jasmine drew five segments, Moss three, Lemon two and Coffee none.
- The interaction test checks actual canvas cutouts, hover, plotted point selection, labels, 2D and 3D switching, and filtering to one infusion. The isolated catalog build passed 18 wheel and trace checks and a separate 18 focused story, accessibility and recovery checks including unavailable WebGL and retry.
- Retired only the five files specific to `AromaLinksPrototype`. Kept all four reference captures and the shared fixtures. The five wheel catalog versions now open `pages-review--fine-lines` with their original wheel argument. The running and rebuilt indexes contain the four production stories and omit `pages-prototypes-aroma-links--a`.

## Gateway and integration

- Used a disposable gateway with mock sign-in. The 38 affected journeys passed across `browser/profile/`, `browser/tasting/editions/` and `browser/tasting/publication.spec.js`. The tests cover the rendered pixels of the same trace across live, owner and shared views, the 1–3 gap, the 3–4 connection, withdrawal, pinned publications, saved labels and public access.
- The history list rendered chips in the gateway at the time of the check. Inspected `organisms-profile-preview--tracked` separately in Storybook. The inert still opened the overhead inspector with zero links and no 3D stage. Kept this check separate because the history preview is being developed in parallel.
- The complete unit run passed 775 tests in 135 files. The architecture suite passed 45 tests and the source scan passed with 207 warnings. ESLint, TypeScript, formatting on the touched files and all 19 visual boards passed. No reference images were replaced.
- The full `verify:frontend` run stopped at formatting in `browser/history/historyFilters.spec.js`, `browser/visual/responsive.spec.js` and `src/design-system/organisms/ProfilePreview/ProfilePreview.tsx` during parallel edits. The complete `verify:journeys` run stopped after 46 passes and five account timeouts, with one interruption and 120 unrun. All five timed-out cases passed when rerun separately.
- After retiring the study, repeated the four pixel parity journeys, the Citrus gap journey, and all 11 live, review and publication journeys successfully. The final publication check compares the gap in the live draft before the wording changes with the original selections in the owner and shared results after publication.
- A separate production build passed. The full `verify:design` run passed lint, type checking, unit tests and the Storybook build. It passed 738 of 739 browser checks. The static `organisms-profile-preview--inspect` check reports a color contrast violation on the All control in the 2D history inspector. The live development story passed a separate accessibility scan, but the static failure reproduced in a fresh build. This control and the parallel history work are outside the trace change. Ran the visual boards independently because this failure stops the combined command.
- With the history album integrated later in the session, `pages-history--square-album` showed 23 points and opened the 2D inspector with zero links at both 1440 and 390 pixels. The fresh static build passed the history album, all four Fine Lines stories and the trace interaction test. The changed trace files matched the isolated verification copy. A later formatting check still flagged `browser/history/historyFilters.spec.js`.

The implementation and study retirement are complete. Full repository verification remains open for the static contrast failure, formatting and the unfinished gateway suite.
