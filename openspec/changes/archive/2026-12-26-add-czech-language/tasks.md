# Tasks

## 1. Agree on contracts and evidence

Start here. One integrator owns the contract examples, architecture notes and changes to the compatibility checks. Use the existing frontend paths after confirming the in-progress refactor has left them stable.

- [x] 1.1 Record the [approved menu](design.md#1-keep-the-approved-picker-compact), locale table and response examples in the implementation notes. Include one UUID named “Citron” then “Citronová kůra”, a retired category, a custom leaf and a pre-Czech draft. Verify that every fixture distinguishes wheel ID from format revision.
- [x] 1.2 Update the language and wheel sections of `openspec/architecture.md` and `frontend/INTEGRATION.md`. Trace the documented sources through the actual seed command, version read, history and public serializers. Identify the owner of the migration, translation review and release checks.
- [x] 1.3 Define the intentional migration, schema, model, command, seed and HTTP differences under `testing/backend/` for explicit review. Retain the original references and legacy inventory. Add harness tests showing that unrelated field, route, permission or historical label drift still fails. Run the backend harness unit suite and record the expected differences before adapting production code.
- [x] 1.4 Establish the terminology and fixture keys across both seed editions and all interface sections. Verify 146 original nodes, 170 expanded nodes, 142 choices and matching frontend seed keys. Prepare the [tea terminology glossary](design.md#review-czech-in-the-context-of-a-tea-ceremony) before drafting copy. Verify the intended sense, source context and example use for each ambiguous term, including all four repeated English names. Record unresolved questions for the catalog owner.

## 2. Add versioned catalog translations

After group 1, the wheels owner has exclusive use of `backend/tea/features/wheels/`, model discovery, the new migration, seed resources and management commands. Group 4 can proceed independently on the agreed labels and payloads.

- [x] 2.1 Register the per-version Czech label model and add a nullable current catalog field for upgrades. Verify uniqueness, model discovery, migrations on empty and populated data, and zero changes to stored roots, head, published times and IDs.
- [x] 2.2 Supply reviewed Czech resources for both original and print editions without modifying frozen inputs. Test complete path, source-label, kind and key matching. Include the six source label changes and both added branches. Reject a customized source as an automatic seed match. Review each label against its edition, ring, parent path, neighboring choices and both source languages. Test the two “Lime” IDs, fruit versus taste labels, the two meanings of “Alcohol” and astringency versus bitterness against the reviewed glossary.
- [x] 2.3 Implement and document the `wheel_translations` (originally `wheel_czech`) export, dry-run, import and coverage operations. Test per-version approvals, current and retired catalog rows, duplicate, blank, unknown, missing, stale and conflicting entries, and a repeated identical import. Verify exports contain only catalog and review data. Check that review evidence identifies the source paths, meaning decisions and reviewer. Exercise an unresolved term and a moved node whose previous approval no longer applies.
- [x] 2.4 Recheck the inventory under the head lock and commit a reviewed batch atomically. Test a racing publication, a failed write and a mixed customized installation. Prove a failed import leaves all original data and approvals intact and prevents activation.
- [x] 2.5 Publish a complete set of labels inside each new wheel in the existing transactions. Extend admin editing, search and validation to Czech. Test missing labels, staff permissions, stale edits, a Czech-only rename, move, retirement, restoration and rollback. Run `seed_wheel` twice on both fresh and customized fixtures and assert stable counts, IDs and edits. Document how admins check the wording of newly created, moved or renamed entries in context before publishing.
- [x] 2.6 Add the wheels-owned read projection and current and pinned API examples. Test both revisions, absent pre-upgrade mappings, historical renames, unpicked nodes and the nameless root. Compare stored JSON before and after each read and check the additive response with the previous client.

## 3. Connect saved and public responses

After 2.6, tastings owns `tastings/queries.py` and `tastings/serializers/`. Sharing owns `sharing/queries.py` and `sharing/serializers.py`. They can use the verified wheels projection independently. The group 1 integrator owns the combined schema review.

- [x] 3.1 Load translations with private details and the history version batch. Include `cs` in filter and card choices. Test mixed-version labels, nearest colors, first occurrences, identical translated names, newest applicable filter labels, pagination, trash and owner isolation. Compare query counts for small and full pages.
- [x] 3.2 Extend the public wheel projection while keeping its field allowlist. Test anonymous and signed-in reads of an old link, note consent, trash and revocation. Verify there is no version ID, review data, private identity or extra request and existing URLs remain usable.
- [x] 3.3 Update API examples and review the exact OpenAPI and runtime diffs against 1.3. Compare original fields and exercise unchanged save, retry, correction, grant and error contracts. Run `python3 testing/backend/verify.py` and its `--strict` form and investigate every difference.

## 4. Complete shared frontend resources and controls

After group 1, the frontend owner controls `src/shared/i18n/`, `src/domain/wheel/`, `src/domain/tasting/`, `src/design-system/`, `.storybook/` and shared fixtures under `frontend/`. Finish these dependencies before group 5. Coordinate final seed parity with 2.2.

- [x] 4.1 Add the typed registry and Czech resources. Cover every existing key and the additional status and draft recovery messages in all three languages. Test recursive key and placeholder parity, nonblank Czech text, exact seed parity and the unchanged `ua` preference. Read each string with its screen, action and populated values before translating. Record the chosen Czech terms for tasting, brewing, successive infusions, sensory notes and written notes. Test grammatical forms in complete prompts, errors and accessible names.
- [x] 4.2 Implement document language, storage restore, selection, count forms, date formatting and collation through the registry. Test all three languages, unknown and blocked preferences, listener cleanup, 0/1/2/4/5/11/21/22 counts, Czech “ch” ordering, ID ties, date boundaries and reading units.
- [x] 4.3 Extend wheel types, validation and the shared category and leaf resolver for legacy and complete responses. Test all 170 names, 142 choices, partial mappings, both format revisions, review grouping, live sorting and unchanged geometry and save payloads.
- [x] 4.4 Add licensed Latin Extended subsets, document their source and update Foundations. Use offline typography tests to verify actual Lora and Source Sans 3 glyphs, weights, fallback and legibility. Run `npm run tokens` and include generated CSS if token definitions change.
- [x] 4.5 Compose the controlled picker from the shared menu and overlay controls, document its API and add colocated typed stories. Check the selected mark, language tags, tooltip, 44 px hit areas, keyboard traversal, pointer, touch, dismissal and focus return against the selected screenshots.
- [x] 4.6 Localize the shared status message, accessible names, measurement and profile controls. Exercise their stories and tests with long Czech labels, all intensity states and error cases. Verify no English-only status literals or unresolved placeholders remain.
- [x] 4.7 Expose all three languages in Storybook with isolated instances. Update shared current and historical fixtures, the landscape comparison, locale-dependent story controls and catalog guide. Run the static catalog tests for the changed examples and prove that switching never touches real preference, draft or session data.

## 5. Integrate the application

After group 4, use the agreed fixtures for screen work. Verify draft recovery against 2.6 and saved and public behavior against group 3. Keep shell, tasting, history and review changes with their owners. Serialize edits to shared browser helpers and grouped stories.

- [x] 5.1 Connect `LangControls` in the shell and public header, app preference effects and localized error titles. Update unit and journey selectors from code labels to native names. Add permanent guest, member, loading and unavailable public examples. Test reload, another tab, switching back, blocked storage and dismissal without starting a draft.
- [x] 5.2 Add the tasting-owned recovery hook and bounded public label cache. Feed the verified presentation tree into live views. Test an offline older draft before and after first download, reconnect, mismatched source, eviction, stale response, owner change, denied storage and locked retry. Compare stored draft bytes, edit time and submission before and after label recovery.
- [x] 5.3 Exercise live wheel, chips, assignment matrix, measurements, save errors and both projections with reviewed Czech fixtures and typed stories. Test switching during edits and tracing. Verify selected IDs, filters, scores, camera and focus survive and no request is resubmitted. Add a two-infusion Storybook example with both “Lime” choices, intensity feedback and a notes field. Verify the meanings remain clear in isolated chips, full announcements and saved review.
- [x] 5.4 Connect history choice types, filters, cards and dates to shared resolvers. Check collection, account, privacy and trash text. Add Czech stories and tests for a paginated mixed-version timeline, tentative filters, removal names and empty states. Verify tea data and entered text stay verbatim.
- [x] 5.5 Add Czech owner and public review coverage for historical categories, repeated strengths and profile labels. Check revocation, unavailable results, consent and absence of public requests for session, draft or wheel data. Verify the same IDs and colors across card, detail and public views.
- [x] 5.6 Extend the language and publication gateway journeys using the disposable administrator. Test Start before rename, Czech rename and retirement, resume, save, sharing, switching on an existing link and Taste again. Rehearse the same catalog edits in the deployment fixture with its owner.
- [x] 5.7 Conduct the owner-authorized AI review in Czech. Follow the two-infusion example on desktop and phone through preparation, the three views, saving and shared review. Record the reviewed wording, resource revision, wheel versions, reviewer, issues and retest results. Resolve every ambiguity in the reviewed resources. Keep deployment approval separate.

## 6. Verify the integrated change and retire the prototype

Start after groups 2–5. One integrator runs the combined checks and owns the final evidence and deletion of the two temporary paths.

- [x] 6.1 Rehearse the documented fresh install, populated upgrade, incomplete import, retry and client rollback on isolated databases. Record per-version coverage, head and original-root comparisons, historical responses and old-client behavior. Verify release instructions withhold Czech until all mappings and copy are reviewed. Keep actual deployment approval separate.
- [x] 6.2 From `frontend/`, run `npm run storybook` and compare the permanent picker and integrated pages with B revision 1 in all languages at 1440 × 900 and 390 × 844 plus 320 × 568 stress cases. Inspect keyboard, touch, overlays, overflow, SVG and canvas. Record story IDs, screenshots and reviewed differences.
- [x] 6.3 Run `npm run verify:frontend` including `npm run verify:design`, the affected journeys and `npm run verify:journeys` on a disposable mock OAuth gateway with the synthetic admin. Re-run both backend verification modes from the root. Record scenario results, owners, paths, four frontend quality decisions, TypeScript findings, skips and gaps. Preserve existing reference evidence.
- [x] 6.4 Only after verified production parity, check references and local edits, then remove `frontend/stories/CzechLanguagePrototype.stories.tsx` and its exclusive `frontend/stories/CzechLanguagePrototype/HistoryPreview.tsx`. Rebuild and recheck catalog, frontend coverage and OpenSpec validation. Confirm the temporary ID is gone, permanent stories pass and unrelated prototypes remain. Record final results.

## Verification record

For 5.7 the owner accepted a [documented AI review](evidence/ceremony-walkthrough.md) of the standard Czech resources. The review covers desktop and touch-emulated phone journeys. Production approval, target catalog coverage and custom historical mappings remain separate checks.

After the wording corrections, 6.3 passed 29 architecture tests, 168 unit tests, 301 Storybook checks, 19 boards, the production build and continuity checks. The publication test checked Lemon before switching to Citron and passed three repeats. A fresh mock gateway passed all 103 journeys. Both backend verification modes passed with zero skips. See the [implementation record](implementation.md#task-57-corrections) for the exact stories, review decisions and test correction.

For 6.2 and 6.4, the integration checkout is `tea-taster` on main at d2b461e with the local frontend path changes. The live Storybook comparison matched `pages-prototypes-czech-language--b` against `pages-history--desktop` in en, ua and cs at 1440 × 900, 390 × 844 and 320 × 568. Button and item bounds, labels, selected mark, language tags, keyboard focus and dismissal agreed. The real history shows more records than the excerpt. See the [evidence](implementation.md). Before removal, verify:design passed 167 unit checks, 300 Storybook checks and all 19 boards. The mock gateway passed all 102 journeys plus a focused rerun covering legacy recovery, trace and save errors.

The only source import of the temporary preview was its own story. Both hashes matched the approved revision. The cleanup removes only `frontend/stories/CzechLanguagePrototype.stories.tsx` and `frontend/stories/CzechLanguagePrototype/HistoryPreview.tsx`. The chosen screenshots and the separate Aroma Atlas prototype stay in place.

After cleanup, both indexes excluded `pages-prototypes-czech-language--b`. Reopened `molecules-language-picker--native-names`, `molecules-language-picker--czech-phone`, `pages-live-tasting--czech-ceremony`, `pages-history--czech-history`, `pages-review--czech-review` and `pages-review--czech-public`. All six Aroma Atlas stories remain. The rebuilt frontend passed 29 architecture, 168 unit, 299 catalog and 19 board checks plus the Next build and continuity inventory. All 103 gateway journeys passed. Both backend verification modes, the populated upgrade and strict OpenSpec validation passed. See the [implementation record](implementation.md) for all checks, reviewed board differences and the separate deployment checks.

## 7. Treat all wheel languages equally

The owner requested one language path for the full ceremony. Keep existing labels, stable URLs, the reviewed version-specific mappings and the approved picker.

- [x] 7.1 Publish all configured labels together. Isolate upgrades for previously missing languages, preserve existing mappings and keep the catalog checks atomic and repeatable.
- [x] 7.2 Use the same language registry for rendering, validation, draft recovery, offline storage and retry notices. Cover complete, partial and legacy input without language-specific branches in feature code.
- [x] 7.3 Verify current and pinned wheel responses and historical draft recovery after type generation and before sign-off.
- [x] 7.4 Verify all three names in timeline choices, cards, private detail and correction responses after type generation and before sign-off.
- [x] 7.5 Verify all three names and the allowlist on anonymous reads with and without consent after type generation and before sign-off.
- [x] 7.6 Recheck populated upgrades, backend contracts, live Storybook, frontend verification, browser journeys and strict API evidence. Document extension boundaries and release checks.
