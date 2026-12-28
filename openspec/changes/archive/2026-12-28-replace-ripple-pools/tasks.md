# Tasks

## 1. Shared design system

Work serially because the gallery, scene and prints depend on the same renderer.

- [x] 1.1 Implement the selected SVG wheel and stone-defined canvas geometry, with focused tests of the shared mapping and measurements.
- [x] 1.2 Connect Full wheel, profile and gallery to the shared art and localized name. Preserve selection, access, the stored key and the 3D renderer.

## 2. Permanent coverage

Use the integrated views to update samples before verifying the complete change.

- [x] 2.1 Update production stories, component documentation and localized Spring Mist wheel and profile prints. Check G against production and compare the unchanged 3D view.
- [x] 2.2 Verify interactions, phone and desktop layouts, languages, access and empty states. Run design, frontend architecture and gateway checks and record results.
- [x] 2.3 After confirming permanent coverage, retire only this review's temporary stories and helpers. Check references, the catalog and strict OpenSpec validation.

## 3. Follow-up to option G

- [x] 3.1 Reduce stone size in single and overlapping profiles. Give hovered stones an outline that follows their shape, retaining hit targets and tooltips.
- [x] 3.2 Use the same stones and water colors in Taste evolution 3D. Preserve the base, camera and observations. Refresh English, Ukrainian and Czech samples and cover both projections in Storybook and regression tests.
- [x] 3.3 Verify profile and tower hover, mobile layouts, sample prints, browser journeys and frontend checks. Record the results.

- [x] 3.4 Keep the Ripple pools rim through 3D transitions, update localized tower prints and check the round trip in both directions.

## Original comparison and verification

[Review, visual comparison and checks](verification.md) cover the main checkout `/Users/Andrii/Code/Pet/tea-taster`. The current-order G scenes agreed with production at 457 and 2,756 sampled vertices for one and six infusions. All three original tower screenshots matched byte for byte. The pre-cleanup design run passed 525 unit tests, 502 catalog cases and 19 boards. The gateway passed 12 cases and four further release checks with the flags on.

Removed the temporary review directory `frontend/stories/RipplePoolsPrototype/` after checking references and local edits. Exclusive files were `RipplePoolsPrototype.stories.tsx`, `Study.tsx`, `Study.module.css`, `Scene.tsx`, `Wheel.tsx`, `catalog.ts`, `water.ts`, `art/Lake.tsx`, `art/pool.ts` and `art/stones.ts`. Rejected options and their two exclusive art helpers were pruned during selection. Shared Aroma Atlas assets and unrelated studies remain.

The permanent stories are `organisms-profile-scene--ripple-wheel`, `organisms-profile-scene--ripple-infusion`, `organisms-profile-scene--ripple-overlay`, `organisms-profile-scene--ripple-phone`, `organisms-profile-scene--ripple-empty`, `organisms-profile-scene--ripple-pools` (the unchanged 3D view), `organisms-style-gallery--ripple-pools` and `pages-tasting-wheels--ripple-pools`.

The refreshed index excluded this review's temporary IDs. Reopened all eight permanent stories. The post-cleanup design run reached four unit timeouts. All 15 cases in those two files passed on a focused rerun with the original limits. The full frontend run also passed all 525 unit cases. See [verification](verification.md) for the comparison and check details.

Final checks passed all 503 catalog cases, including the standalone locked sample story. The first workspace board showed a paper texture difference outside the wheel. The serial rerun passed all 19 original boards. The production build, coverage continuity and strict validation passed. No reference images were changed.
