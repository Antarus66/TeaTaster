# Tasks

Run npm commands in `frontend/` with Node 24 and backend verification from the repository root. Use disposable local data for API and gateway tests. See the [design](design.md), [history delta](specs/tasting-history/spec.md) and [API delta](specs/api-resources/spec.md).

## 1. Establish the parity fixture

Start here. This group owns only the test evidence and the agreement between backend and frontend.

- [x] 1.1 Record the working revision, source edits, owners and overlap with the changes listed in the [proposal](proposal.md). Confirm Storybook `pages-prototypes-history-cards--b` revision 1 against the five [captures](design.md#selected-design). Preserve the selected local files through parity review.
- [x] 1.2 Freeze a representative input and expected output for the [display contract](design.md#display-contract). Use a saved result to check two different strengths for one ID, skipped infusion numbers, an unset strength, inner choices and unpicked positions. Record current query counts, response bytes and list request counts for comparison.

## 2. Build the shared passive drawing

After group 1 this can proceed alongside group 3. Own the shared profile and wheel models and design-system components. Coordinate changes to the common renderer and public exports with their active owners. Keep the screen independent until this group passes.

- [x] 2.1 Adapt the compact face and group model to the review geometry through the shared public APIs. Test normalized points, pigments and sector order against owner review across supported designs, legacy publications, changed memberships, same-name wheels and retired or disabled editions.
- [x] 2.2 Provide the passive overhead drawing and its accessible label. Add typed examples and tests for distinct records sharing a face, untracked data, empty groups and unavailable artwork.
- [x] 2.3 Remove the inspection trigger, dialog, zoom and infusion controls from history. Verify that even an unavailable drawing supplies no interactive child and the saved review retains its own controls.
- [x] 2.4 Document the shared APIs in `src/design-system/Components.md`. Use existing semantic tokens and historical colors. For any necessary token additions run `npm run tokens` and review Foundations and generated CSS. Run focused model and component tests, `npm run typecheck` and `npm run verify:architecture` before screen integration.

## 3. Return the pinned observations with the timeline

After group 1 this can proceed alongside group 2. Own the history read, serializers, view schema and tests in `backend/tea/features/tastings/` and the private API documentation. Coordinate shared query edits with the publication and vocabulary changes.

- [x] 3.1 Extend the owner-scoped timeline query to load numbered or unnumbered groups, ordered picks and recorded strengths in batches for the filtered page. Add query tests for one and twenty rows, distinct publications, duplicate IDs across groups, empty groups, equal timestamps and no serializer queries.
- [x] 3.2 Build one display face per referenced saved publication from the approved snapshot readers. Verify historical editions, translations, layout, inherited colors, legacy and unavailable cases against the matching owner detail. Check that filters still use the full active owner vocabulary.
- [x] 3.3 Add explicit history serializers for row profiles and page faces. Describe both 200 media and unchanged error responses in the development schema and `backend/PRIVATE_API.md`. Test pagination, review controls, private caching, no extra detail fields and unchanged public, trash and receipt responses.
- [x] 3.4 Test owner isolation, invalid filters, anonymous denial, metadata correction, trash and restore. Run `python3 testing/backend/verify.py` and record both verification modes and the seven design review answers with callers and evidence. Confirm read-only access and no new migrations, locks or write paths.

## 4. Connect and verify the history API

Start after groups 2 and 3. One writer owns generation, history types and services, validation examples and strict cases. Serialize the generated pair, fixtures and service edits with the calendar and other active contract changes.

- [x] 4.1 Against the updated development gateway run `npm run api:generate` and `npm run api:check`. Review the generated schema and validators together, their fingerprints and the actual timeline operations and media. Confirm unrelated contracts are unchanged.
- [x] 4.2 Keep operation-specific types in `features/history/types/`. Preserve explicit service results and negotiated controls, validate joins and adapt the page to the shared model. Update typed fixtures without weakening the contract or changing B’s appearance. Test malformed references, duplicate faces, invalid numbers and strengths, missed pages, superseded reads and account changes.
- [x] 4.3 Add independent valid and invalid examples to `verification/openapi/cases/examples.mjs` and real cases in `verification/api/`. Check exact validator dispatch, no mutation or warnings and rejection at the expected field. Exercise both timeline readers, repeated and mixed publications, sparse, empty, untracked and unavailable data, filtered pages, controls, 400, 403 and 406.
- [x] 4.4 For history after regeneration run `npm run api:test`, `npm run typecheck`, `npm run verify:architecture`, `npx vitest run src/features/history src/shared/http --environment jsdom` and strict `npm run api:verify`. Verify private detail parity and actual timeline method, template, status, media, fields and validation in `test-results/api-contract.json`. Block integration on missing, stale, skipped or failing evidence.

## 5. Integrate the square album

Start after group 4 passes. History owns `HistoryResults`, its card composition, layout, localized copy, permanent history stories and browser tests. Coordinate the shared page, stories and journeys with `add-tasting-history-calendar`.

- [x] 5.1 Float the square at the top right of the card body. Flow all chips to its left and then underneath at every width. Preserve the heading and ruled footer. Test two 432 px cards, one 358 px card, 320 px long labels, missing values, newest first and rotation.
- [x] 5.2 Make each whole card a single accessible link to the saved degustation. Verify title, padding, profile, chips, footer, touch, focus, keyboard and no popup. Preserve page retry, owner isolation, drafts and separate saved review behavior.
- [x] 5.3 Add permanent typed examples using production components in `stories/shell/History.stories.tsx` and colocated stories. Cover English, Ukrainian and Czech, mixed editions, crowded and untracked sessions, loading, failures, recovery, empty history and no matches. Update `stories/README.md` and verify the catalog IDs.
- [x] 5.4 Exercise the real gateway under `browser/history/` and `browser/profile/`. Check saved publications, sparse groups, access changes, filters, pagination, correction, restore and owner switch. Require zero wheel or detail reads before navigation. Compare size, first paint, scrolling and cleanup with task 1.2.
- [x] 5.5 Check the history frame against current calendar work. Preserve the month, Day filter and sticky or stacked placement where integrated. Exercise widths around 960 px, a 41-result month where applicable and ordinary list navigation. Reconcile overlapping home scenarios before sync so old three-row measurements cannot overwrite the album.

## 6. Verify integration and retire the selected prototype

Start after group 5. Use the same candidate for combined checks. Keep unrelated work, studies and reference images intact.

- [x] 6.1 Use `npm run storybook` to compare the permanent views to B and record revision 2 differences from the five original references. Verify 1440 × 900, 390 × 844 and 320 × 568, English, Ukrainian and Czech, keyboard and touch, ten Spring Mist chips, 23 observations, chip flow and one link without a popup. Record permanent IDs.
- [x] 6.2 Run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys` with the disposable gateway. Review affected history and filter boards per `verification/README.md`. Preserve unrelated baselines. Record ownership, boundaries, readability, predictability, cohesion, coupling, TypeScript and effect review, tests and gaps.
- [x] 6.3 During Apply, after production parity passes, check references and local edits. Remove only the five exclusive files listed in the [selected design](design.md#selected-design) under `frontend/stories/HistoryCardsPrototype/`. Recheck the catalog for absence of the temporary ID and exercise the permanent stories. Rerun backend verification, `npm run verify:design`, `npm run verify:frontend`, `npm run verify:journeys`, `npm run api:check`, `npm run api:test` and strict `npm run api:verify` for history on the final candidate. Record current source and pair fingerprints, per-variant results and remaining gaps. Withhold sign-off if any required check is missing or fails.

## Apply evidence

The user revised B during Apply. [Revision 2](design.md#selected-design) uses a top-right float and one card link. See [measurements and checks](verification.md#revision-2). Compared the five original views before removing the prototype. The body flow and single destination supersede the original enlarged view. Production verification on the isolated checkout at 5163e468 passed 776 unit cases, 807 catalog checks and all 19 boards. The 8 affected Linux boards passed. Confirmed no outside consumers and byte-for-byte agreement with the saved prototype on the source checkout under `/Users/Andrii/Code/Pet/tea-taster`.

Removed only these five exclusive temporary files from `frontend/stories/HistoryCardsPrototype/` during Apply.

- `Cards.tsx`
- `HistoryCardsPrototype.stories.tsx`
- `ProfilePreview.tsx`
- `cards.module.css`
- `ceremonies.ts`

Permanent stories include `pages-history--square-album`, `--album-untracked`, `--album-unavailable`, `organisms-history-album--many-aromas`, `--sparse`, `--long-names` and `organisms-profile-preview--tracked`. The retired ID was `pages-prototypes-history-cards--b`.

After cleanup, verified both indexes and reopened the permanent examples on port 6047. The temporary ID is absent. The mixed-edition story preserves the historical vocabulary even when the current menu changes. The fixed samples reproduced the English phone and 32-chip captures exactly. Checked all three locales, the three target widths, keyboard, touch and passive states.

Isolated checkout `5163e468` with the calendar, history application and permanent stories. Source `a36b72ba0966dde89b31f68357104f08f4c8796ea35418b81e61b005ec4e12f9`, generated pair input `6b929889b2b0460527f61f55e56ad1ee231af04aacf3bf8e7af987ad467642b4`. See [variant evidence](verification.md#after-prototype-retirement). After removal, backend verification, `npm run verify:design` (776 unit, 806 catalog, 19 boards), `npm run verify:journeys` (173) and strict `npm run api:verify` including `api:test` and `api:check` (448 responses, 210 retired denials) passed.

`npm run verify:frontend` passed the production build and continuity with 719 stories, 776 unit cases, 806 Storybook tests, 19 boards and 173 browser cases. The build and strict report have identical source and pair fingerprints. Checks cover this change and the merged calendar. Concurrent unrelated wheel work remains outside this snapshot.
