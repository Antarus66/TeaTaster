# Tasks

## 1. Pair consecutive observations

This group can start independently in `frontend/src/shared/models/profile/` and its tests. The model owner coordinates the small extraction from Glazed Cup's profile contract with the wheel owner.

- [x] 1.1 Check the [wheel architecture](../../../frontend/src/design-system/wheels/README.md) against the [design](design.md). Record the owner, public boundaries, overlaps from the [proposal](proposal.md) and four quality decisions. Run the existing wheel catalog, appearance and publication validation tests to establish the supported identities.
- [x] 1.2 Extract the adjacency rule from `wheels/designs/GlazedCup/profile/contract.ts` into a pure helper exported by `@/shared/models/profile`. Use existing outer points and published selection IDs. Keep ribbon emphasis local to Glazed Cup and run its contract tests to verify unchanged pairs and active states.
- [x] 1.3 Add and run model tests for matching IDs, different IDs with equal names or colors, unordered input, singletons, missing numbers, empty and inner-only groups, other aromas, 1 and 20, and 19–20. Assert the exact pairs, unchanged measured points and unscored fallback.

## 2. Add the shared trace to the design system

After group 1 passes, one owner integrates the rendering adapter, projection painter, interactive stage, component documentation and scene stories. Coordinate stage edits with history profiles and painter edits with Cloudy Mountains. Keep the existing wheel registry and publication resolver unchanged.

- [x] 2.1 In `ProfileScene/useStage.ts`, derive eligible pairs from tracking, tower view and a whole-aroma selection using the existing stage model. Test All, hover, cell, group, hidden labels, a different working infusion, 2D and untracked data. Verify history stills, the inspector and gallery animation omit the optional painter input.
- [x] 2.2 Add the typed ink adapter under `wheels/rendering/` using the resolved style, face and scene pigment. Test exhaustive artwork coverage, Shino bearings, Citrus pigment, appearance changes and fallback. Keep public metadata lightweight. If tokens change, run `npm run tokens` and verify generated CSS and Foundations.
- [x] 2.3 Add the shared fine stroke under `profile/projection/`. Test the three passes, lower endpoint clearance, lift, canvas restoration, camera alignment, unchanged targets and custom surface overrides. Add typed `ProfileScene` stories with real Shino petals. In Storybook compare Moss, Lemon and All with the [approved views](design.md#selected-storybook-reference) and confirm A still paints once.
- [x] 2.4 Document the stage and rendering boundaries in `frontend/src/design-system/Components.md` and the wheel README. Run focused projection tests, `npm run typecheck` and `npm run verify:architecture` in `frontend/`. Check the seven-file limit, public imports, registry guard and lazy tower loading. Confirm no dependency on study code or new public control.

## 3. Verify each design and compatible collection

After group 2 verifies the shared contract, work in separate `frontend/src/design-system/wheels/designs/` directories can proceed independently. One owner handles any common adapter, painter and story edits and then checks all designs.

- [x] 3.1 Apply the selected ink treatments to Lotus folio, Ink currents, Ripple pools and Mountain fan. Exercise each on both TeaWheel and TeaRoom with compatible publications. Extend the illustrated collection tests or profile parity tests to compare outer positions and pigments with the actual tree. Check typed stories for clear endpoints and no lines after clearing.
- [x] 3.2 Use the same geometry with Tea Room and Cloudy Mountains inks. Verify their styled stories and local tests preserve existing washes, artwork and inspection at different angles and zoom levels.
- [x] 3.3 Reuse the eligible Citrus pair for the isolated mesh and replace its emphasized tip stroke with one fine line. Verify the overview surface survives different aromas on adjacent layers and the isolated trace breaks at a missing middle occurrence in Citrus tests and stories.
- [x] 3.4 Draw the Glazed Cup trace between base and pearls only for the flowing face. In tests and stories compare the historical 144-aroma Minimalist projection, verify ribbons and gaps, and check lazy loading, failure and retry.
- [x] 3.5 Use `editionSample` for current stock examples and pinned fixtures for alternate collections and archived versions. Inspect each registered design with and without a trace. Run `npm run build-storybook` and `npm run test:storybook -- wheels/` from `frontend/` to verify the reading pane retains one row per design, original destinations and version links.

## 4. Verify the tasting views

After group 3, the profile owner updates workspace, live, review and shared stories and tests. Gateway tests in `frontend/browser/` can be written independently against the verified component behavior.

- [x] 4.1 Add or extend typed production stories and interaction tests for the row, selector, plotted point, single cell, infusion filter, All, trace changes and view switching. Assert five Jasmine segments, three Moss segments, two Lemon segments and zero Coffee segments, with the exact endpoints in the [scenarios](specs/tasting-profiles/spec.md).
- [x] 4.2 Cover removal, re-adding, rescoring and switching between named wheels that use one style. Verify pairs and inks update with the current tree. Check tracing causes no writes and test keyboard, touch, accessible inspection, empty data, reduced motion and failure/retry.
- [x] 4.3 Run and extend the affected disposable gateway journeys under `browser/profile/`, `browser/tasting/editions/` and `browser/tasting/publication.spec.js`. Compare live, owner and authorized revision-only public results before and after a named wheel changes. Verify saved marks and gaps stay pinned, including when a selection's wording changes. Check the history preview stays in 2D.
- [x] 4.4 Update `frontend/stories/README.md` where coverage changes. Run `npm run storybook` from `frontend/` and compare the permanent views with A revision 2 on desktop and phone in English and Ukrainian. Check Czech layout, focus, zoom, rotation and the narrowest supported width. Record story IDs, comparisons and any gaps.

## 5. Check integration and retire the study

After groups 1–4 pass, one owner runs the combined checks and handles only the temporary files listed in the [design](design.md#selected-storybook-reference).

- [ ] 5.1 Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` from `frontend/` with the disposable gateway configured for journeys. Review differences per the verification guide, record the TypeScript and architecture review and resolve regressions before cleanup.
- [x] 5.2 Once production parity is verified, check references and local edits, then remove only the five exclusive files in `frontend/stories/AromaLinksPrototype/`. Keep the captures and shared fixtures. Rebuild and inspect Storybook, verify the temporary ID is absent and permanent stories still work, rerun the frontend and design checks and affected journeys, and record the results and any remaining gaps.

## Archive review follow-up

The [verification record](verification.md#gateway-and-integration) reports that the full design, frontend and gateway runs did not each pass in one invocation: a static contrast check, formatting and interrupted or timed-out journeys remained. The targeted trace journeys and prototype retirement were verified. Repeat the required combined checks on the current integrated revision and record their results before archiving; retain the completed prototype cleanup in task 5.2.
