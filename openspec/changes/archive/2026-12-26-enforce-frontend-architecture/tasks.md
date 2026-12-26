# Tasks

This single change has two ordered phases. Groups 1–5 deliver the harness. Groups 6–15 restructure the actual code and verify integration. Keep production sources in place through task 5.5. Run npm commands from `frontend/`.

**For every checkpoint** read [Frontend Fundamentals](../../../../.agents/skills/frontend-fundamentals/SKILL.md) first. Use [Google TypeScript Style](../../../../.agents/skills/google-typescript-style/SKILL.md) second for TypeScript and TSX. Apply the [quality table](design.md#quality-decisions-for-every-checkpoint) before choosing a boundary and when reviewing the diff. Record the affected paths, decisions and behavioral evidence in the change verification record. Close findings or document the precise remaining gap.

**For every move** update its path map and current documentation, retire resolved allowances, run the focused checks and compare case identities. At each feature checkpoint run `npm run verify:frontend`, inspect affected production examples using `npm run storybook` in both locales and sizes and run the relevant browser journeys. Keep existing product requirements, assertions, visual references and tolerances intact. Do not mark an unverified task complete.

## 1. Phase 1 — Prepare one isolated frontend worktree

One frontend owner uses one new worktree. Follow [design section 6](design.md#6-frontend-worktree-and-integration) at Apply.

- [x] 1.1 Record the original root, branch, full SHA, index, untracked paths, occupied worktrees and active plans. Check that main contains `e902b86` and identify concurrent changes before selecting the baseline.
- [x] 1.2 Create the isolated frontend worktree from the recorded main SHA. Review the exact plan, including metadata and nested spec, and both installed skill files. Include only missing reviewed inputs in the planning commit. Compare each file with the approved version and verify no unrelated files or secrets entered the diff.
- [x] 1.3 Validate the planning commit. Check the worktree’s absolute root, branch, HEAD, OpenSpec root and both local skill names. Confirm the original and other checkouts are untouched.
- [x] 1.4 Allocate unique dependency and build directories, disposable Compose project, database, gateway port and browser sessions. Verify gateway readiness, matching `BASE_URL` and isolated publication data. Serialize fixed callback and Storybook ports.
- [x] 1.5 Record shared-file ownership with `extend-selected-wheel-segments` and `harden-production-deployment`. Confirm who handles root guidance, renderer paths and deployment fixtures before editing.

## 2. Phase 1 — Capture current behavior

After group 1, use the application and backend from the recorded main SHA. Store baseline evidence separately from implementation edits.

- [x] 2.1 Record the implementation revision, environment, tool versions, active deltas and existing working changes. Inventory every requirement and scenario under `openspec/specs/` and verify the inventory against `openspec list --specs` and the full specifications.
- [x] 2.2 Capture case identities and results for `npm run verify:design`, `npm run build` and the built route manifest. Record the static story index, public component and overlay symbols, board IDs and hashes of the 19 references. Confirm all discovered cases have outcomes.
- [x] 2.3 Run the current browser suite against the disposable mock-OAuth Compose stack in the README with its local admin fixture, `MOCK_OAUTH=1`, `TEST_ADMIN_PASSWORD` and the actual gateway `BASE_URL`. Record scenarios, skips and failures without credentials or personal data. Confirm the publication test uses disposable data.
- [x] 2.4 Build a scenario-to-evidence table in the change verification record. Use the capability groups in the design. Check English and Ukrainian at desktop and phone sizes with `npm run storybook`, including computed header, drawer and display wordmark weights. Record pre-existing differences separately from regressions.
- [x] 2.5 Map every authored production module, companion test, style, story and supporting fixture to its owner and destination. Compare the map with the tracked source inventory. Mark shared callers, existing suppressions, cycles and untested behavior.
- [x] 2.6 Add characterization coverage for missing frontend behavior, including synthetic pre-move draft and pending-save fixtures, request payloads and private versus public rendering. Run those checks against the existing code and record the supplemented baseline. Flag any unverified requirement explicitly.
- [x] 2.7 Read the backend instructions and architecture. Map each API caller to the feature in the proposal. Record access rules, locks, transaction boundaries and evidence for each affected scenario.
- [x] 2.8 Follow `testing/backend/README.md`. Run `python3 testing/backend/verify.py` from the root. Record every stage and the reference revision. Resolve blocked checks before migration. Keep the 396 original scenarios separate from later additions.

## 3. Phase 1 — Connect the skills to the harness

Use the baseline and ownership map from group 2. Keep the approved architecture and the design-system rules. The frontend owner edits only frontend guidance in shared files.

- [x] 3.1 Write `frontend/ARCHITECTURE.md` with the source tree, feature register, role and naming conventions, history example, dependency table, limits, exceptions and procedure for new features. Check the examples against valid and invalid fixture trees.
- [x] 3.2 Add the priority and decision table to the guide. Walk through a filter edit, one shared visual control and two independent rules that happen to have the same value. Verify every decision has a named owner.
- [x] 3.3 Link the two local skills from root `AGENTS.md` and the unmanaged part of `frontend/AGENTS.md`. Require Frontend Fundamentals first and Google TypeScript Style second for TS and TSX. Check links from both locations and compare the Next-managed blocks and existing UI selection rules.
- [x] 3.4 Add frontend-scoped context, proposal, design, task and Apply guidance to `openspec/config.yaml`. Inspect the resolved instructions in an isolated example. Check frontend-only, backend-only and mixed changes retain their own requirements without duplicate YAML keys. Preserve existing backend Apply and Archive guidance.
- [x] 3.5 Define the review record with path, principle, consequence, decision, TypeScript considerations, tests and remaining gaps. Demonstrate it on `HistoryFilters` and the shared HTTP client. Check the examples require an actual decision beyond a rule name.
- [x] 3.6 Add local skill-reference checks to the architecture command's test suite. Prove valid wiring passes offline and a missing skill, broken path, wrong skill name or reversed precedence fails with an actionable diagnostic.

## 4. Phase 1 — Implement and test structural enforcement

Group 3 defines the policy. Keep diagnostics and checker fixtures under frontend verification and tests. The same owner maintains the rule IDs and severity table.

- [x] 4.1 Implement the source inventory and directory checks under `verification/architecture/`. Test seven versus eight files, nested files, exclusions, unknown roots, unregistered features, hidden omissions, invalid role names and a story misplaced under pages.
- [x] 4.2 Detect named visual units and companion files, including default and wrapped exports. Test colocated stories, private helpers, grouped stories, misplaced styles, orphaned tests and two primary components sharing a folder.
- [x] 4.3 Implement size diagnostics. Exercise seven versus eight files and subdirectories, five versus six levels, 50 versus 51 function lines and 200, 201, 300 and 301 component lines. Verify warning-only success and narrowly justified component exceptions.
- [x] 4.4 Resolve canonical source targets using the project TypeScript configuration. Exercise aliases, relative traversal, type references, re-exports, lazy imports, local requires and CSS. Confirm missing local targets fail visibly.
- [x] 4.5 Enforce the dependency table and public entries. Test valid page composition, private feature access, cycles, model imports of React or views, disallowed infrastructure effects and production dependencies on stories, tests or fixtures. Inspect the reported dependency chain.
- [x] 4.6 Implement the bounded legacy inventory and one-way transition rules. Prove a known violation passes within its bound and a new edge, equal-count substitution, increased limit, stale allowance or unscanned root fails. Verify strict mode without the inventory on a clean fixture.
- [x] 4.7 Test one-way forwarding and the move map. Verify legitimate public redirection works and a reverse edge, new private dependency hidden behind a rename or unused bridge fails.
- [x] 4.8 Compare test, journey, public export, catalog, board and route identities across mapped file moves. Test a valid move, a missing case replaced by another of equal count and a newly skipped case. Verify that the latter two cannot pass preservation review.
- [x] 4.9 Exercise the new rule modules against their own fixtures. Review names, result types, error paths, diagnostics and module responsibilities using the quality table. Confirm rule behavior agrees with the guide and no check claims to infer subjective design quality.

## 5. Phase 1 — Gate production restructuring

Groups 2–4 supply the original coverage, tested rules and skill wiring. Package scripts, CI and verification documentation belong to the frontend owner.

- [x] 5.1 Add `verify:architecture` and `verify:frontend` to `package.json` and document both in the verification guide. Preserve `verify:design` and separate browser journeys. Check error propagation, readable diagnostics and warning-only success using isolated fixtures.
- [x] 5.2 Add the frontend architecture pull-request job under `.github/workflows/` with Node 24, the committed lockfile and the same local command. Verify clean-install parity and a failing fixture. Document the job name and record whether remote required-check protection is confirmed.
- [x] 5.3 Freeze the original violation inventory and transition map. Run the new checks on the existing tree, then inject an eighth file, forbidden dependency and missing test separately in isolated copies. Confirm each failure names the correct rule or lost identity. Remove the injected files.
- [x] 5.4 Run the architecture command from a clean checkout of the proposed harness revision. Confirm both skill files are present, test for a broken reference in an isolated copy and verify the same failure from the CI entry point.
- [x] 5.5 Run `npm run verify:frontend` on the existing application. Compare outcomes with group 2, inspect the diff for production edits and record the harness revision and quality review. Resolve harness regressions before enabling Phase 2.

## 6. Phase 2 — Prepare source discovery

Wait for 5.5. Keep the old source discoverable while introducing the new tree. Preserve the deployment and UI contracts.

- [x] 6.1 Introduce `frontend/src/` and `@/*` resolution in TypeScript, Next, Vitest, Storybook and the catalog symbol checker. Verify the same component resolves through the alias and its existing relative path.
- [x] 6.2 Extend ESLint, presentation rules and test discovery across both trees. Confirm a moved case runs exactly once, node-environment server tests still run, Playwright cases stay out of Vitest and unthemed controls still fail.
- [x] 6.3 Update Storybook discovery and coverage for old and new roots. Verify dedicated and grouped stories against production symbols, overlays and existing IDs. Test that a deliberately missing export still fails.
- [x] 6.4 Mount `frontend/src` alongside remaining legacy mounts in `compose.override.yml`. Preserve public assets and container dependencies. Verify reload through the default, callback and test gateways and confirm the built-image configuration has no source dependency.
- [x] 6.5 Check the path map against collected test, story and route identities. Verify the transitional rules permit old consumers of public entries and reject new dependencies on legacy internals. Record the tooling review.

## 7. Phase 2 — Extract infrastructure and domain contracts

After group 6, migrate dependencies before their consumers. Retain public signatures and wire formats through the transition.

- [x] 7.1 Separate `api` and request failures from the session provider. Distinguish a 204 response from data without claiming an absent body has type T. Test empty and JSON responses, CSRF, revision headers and existing failure messages.
- [x] 7.2 Extract cursor paging from `privateLists.ts`. Narrow unknown envelopes using the existing accepted inputs. Run private-list tests for cancellation, bad responses, duplicate IDs and repeated cursors. Leave purge behavior in the legacy owner until history moves.
- [x] 7.3 Move generic sizing and storage primitives only where callers require them. Check element resize, unmount and unavailable browser storage. Verify no feature-specific side effects enter shared helpers.
- [x] 7.4 Move localization resources and generic formatting to shared code, preserving `ua` and `uk-UA`. Coordinate the locale path with `testing/deployment/privacy.cjs`. Verify language persistence, fallback, plurals, review dates and the deployment fixture's locale lookup.
- [x] 7.5 Extract tea fields, kinds and transformations from `TeaForm`. Check form-to-wire conversion, type IDs, null years and inline tea creation against the existing tests.
- [x] 7.6 Extract draft, observation, metadata, measurement, intensity, summary and public display contracts. Compare exact saved and correction payloads, optional keys and public fields. Typecheck without domain imports from React or UI modules.
- [x] 7.7 Move pinned wheel validation, tree and layout calculations behind the wheel entry point. Test stable IDs, ordering, colors, historical schema validation and missing versions.
- [x] 7.8 Move profile contracts, geometry and pure interaction rules. Break the geometry type cycle at its shared contract. Verify folds, wash, projection, interaction and live versus saved parity. Document the entries, review type boundaries and run `npm run verify:frontend`.

## 8. Phase 2 — Reorganize the existing design system

Group 7 supplies stable contracts. Complete shared visual work before feature consumers. Coordinate renderer paths with the existing wheel change.

- [x] 8.1 Move tokens, fonts, theme, paper assets and global styles with their consumers. Update token generation, prebuild checks, preview imports, guide links and path-sensitive tests. Run `npm run tokens -- --check` and compare generated values, CSS order, fonts and the Foundations stories.
- [x] 8.2 Move primitive controls into named `elements/` directories with their dedicated stories, styles and tests. Keep the Atoms catalog titles, documented exports, focus behavior and vendor-control boundaries intact.
- [x] 8.3 Move molecules, organisms, overlays and templates in dependency order. Separate independently maintained controls while retaining small private render helpers. Verify API documentation, grouped catalog coverage, interaction tests and dialog focus.
- [x] 8.4 Extract the shared controlled tea and metadata fields and read-only result presentation. Verify edit and live forms share field semantics while the public result receives no private controls.
- [x] 8.5 Isolate wheel rendering, labels and input handling. Narrow target and intensity types where safe. Compare selected and ordinary radii, adjacent segments, keyboard, touch, lazy loading and immutable review using the existing cases.
- [x] 8.6 Separate profile scene rendering, motion, panel and workspace controls from workflow adapters. Verify canvas output, fallback, orientation, focus and interrupted transitions. Check the adapters use public contracts without feature imports in the design system.
- [x] 8.7 Inspect affected live catalog stories in both languages and sizes, including Foundations, Atoms, overlays, profile controls and comparisons. Run `npm run verify:frontend` and relevant wheel and profile journeys. Confirm unchanged reference hashes and pixel tolerances. Record the review for visual ownership, renderer effects and type contracts.

## 9. Phase 2 — Migrate history first

After group 8, use history as the reference for later features. The existing home route supplies Start through the public history API.

- [x] 9.1 Move HistoryFilters, its styles, typed story, test and pure filter model into history. Remove imports of types from Timeline and TeaForm. Verify filter model tests and `organisms-historyfilters--board-11` and `organisms-historyfilters--board-15`.
- [x] 9.2 Separate editable and applied criteria and name date validation and display conditions. Narrow the indexed filter value before use. Verify invalid dates, removal of the last filter, cancellation and a single atomic apply.
- [x] 9.3 Move Timeline, HistoryResults and request orchestration. Name the paging, error and cancellation paths. Check late responses, locale changes, empty results and filter-driven page resets.
- [x] 9.4 Move TastingBin, restore and purge into history. Keep snapshot batching independent of read pagination. Verify sequential 100, 100, 1 batches for 201 confirmed IDs, account changes and ambiguous failure.
- [x] 9.5 Expose history through its public entry. Verify History desktop, phone, drawer, loading, failure and empty states, history and private-list journeys and `/trash`. Record the four decisions and TypeScript review before using this pattern elsewhere.

## 10. Phase 2 — Migrate tea collection and account

Follow the verified history example. Complete collection and account as separate checkpoints. Keep the existing provider lifecycle while tasting remains in the legacy tree.

- [x] 10.1 Move collection reads and archive paging out of `pages/collection.tsx`. Keep loading, failed and empty responses distinct. Test complete pages, account changes and late responses.
- [x] 10.2 Move edit, archive and restore orchestration and the corresponding visual components. Keep the inline form independent of collection management. Verify create, cancel, edit and restore failure with collection journeys and History tea stories. Record the collection review.
- [x] 10.3 Split session resolution and refresh from sign-in UI. Give unresolved, guest and member states explicit meanings without changing callers. Test retry, focus, cross-tab refresh and session failure.
- [x] 10.4 Move provider actions, login controls and profile card and menu into account. Preserve the existing POST, return path and CSRF behavior. Verify both sign-in entry points, keyboard focus, Guest and Profile stories and auth journeys.
- [x] 10.5 Compose logout with before/after draft callbacks. Test failed storage, successful logout, pending-save retention and cross-account isolation. Record the account review and verify the feature dependency graph.

## 11. Phase 2 — Migrate live tasting

Use the verified account contract after group 10. Keep persistence, selection and saving changes independently testable.

- [x] 11.1 Move draft storage, locking and compare-and-swap into the draft service. Replay the synthetic pre-move storage cases, checking keys, schema, expiry, stale tabs and pending saves.
- [x] 11.2 Move draft state transitions and provider wiring. Review the initialization effect and any suppression in `Drafts.tsx`. Verify guest claim, resume, discard, empty slots, navigation and sign-out cleanup without a second Start.
- [x] 11.3 Move selections, aroma list and phone state. Keep display adaptation separate from pick and intensity changes. Verify chip removal, tracked and untracked picks, scrolling and active state after resize.
- [x] 11.4 Move Tracking, Counter and AssignInfusions. Name the assignment conditions. Test reversible mode changes, missing assignments, matrix cancellation, retained hidden values and infusion limits.
- [x] 11.5 Move the live profile adapter and workspace controller out of the route. Check the existing Live tasting and Selections stories, language changes and app, phone, tracking, intensity and live profile journeys.
- [x] 11.6 Separate eligibility, measurement validation, tea lookup and submission construction in Save. Compare exact tracked, untracked and inline tea payloads, including omission of hidden fields.
- [x] 11.7 Isolate persistence, revision matching, owner recheck, POST and receipt acknowledgement. Test stale revisions, wrong receipts, retry of the identical payload, 400, 403, 409 and uncertain outcomes. Verify exactly one saved result and record the tasting review.

## 12. Phase 2 — Migrate review and sharing

After group 11, consume stable tasting callbacks from the shell. Keep public and private controllers independent while both use shared presentation.

- [x] 12.1 Move owner detail loading and historical filtering into review. Test pinned labels, missing wheel, archived teas and read-only strength in Saved Workspace, Missing Wheel and review journeys.
- [x] 12.2 Move corrections, repeat and trash actions behind typed review callbacks. Narrow failure values safely. Verify retained edits on failure, immutable picks, active-tea repeat behavior and navigation after trash. Record the review feature findings.
- [x] 12.3 Separate sharing grant requests from local recovery preferences in Privacy. Preserve revision and note consent rules. Verify create, copy, revoke, cancel, failure and no request for an unopened drawer.
- [x] 12.4 Move public loading into sharing. Distinguish loading, unavailable and available results. Test late-response rejection, focus and pageshow refresh, revocation and absence of session and draft providers.
- [x] 12.5 Exercise consent, shared intensity, anonymous and signed-in review, trash invalidation and restore through sharing and profile parity journeys. Record the review of private/public coupling and TypeScript payload boundaries.

## 13. Phase 2 — Complete shell and route cutover

After group 12, keep all route changes under one frontend owner. Use one cutover for the complete Pages Router tree.

- [x] 13.1 Move layout, header, language controls, profile slots, member heading and guest composition to the shell or their owning feature. Test navigation, drawer dismissal, language restoration, preview and retained in-progress edits.
- [x] 13.2 Preserve provider order, `_app`, `_document` and `_error` semantics. Test document-specific style authorization, error status, server rendering and public-route isolation before the route move.
- [x] 13.3 Move all of `pages/` to `src/pages/` together. Preserve required default exports, parameter handling and the `/trash` alias. Verify no root pages directory remains, compare built route patterns and exercise direct and client navigation to every public route.
- [x] 13.4 Update page stories and integration tests to use the intended public entry points. Confirm the production build retains client-only wheel loading, translations and error rendering. Record shell and route review evidence.

## 14. Phase 2 — Retire legacy code and check the frontend against main

After group 13, keep the backend fixed at the recorded main revision. Coordinate documentation and fixture paths with the deployment owner.

- [x] 14.1 Group remaining cross-feature stories, integration tests, Storybook checks, browser journeys and verification helpers by purpose within the directory limit. Update discovery, fixture imports and documented journey paths. Compare all case identities and preserve prototype discovery outside pages.
- [x] 14.2 Remove legacy roots, forwarding files, transitional globs, legacy mounts and the migration allowance mechanism. Normalize coverage paths and retire the move map after proving identity parity. Update current README, integration, architecture, agent and verification references. Verify there are no live stale paths and that reintroducing a legacy directory fails.
- [x] 14.3 Run `npm run verify:architecture` in strict final form on a clean checkout. Confirm no dependency cycles, unowned source, migration exemptions or lost files. Document advisory warnings and any individually justified size exception.
- [x] 14.4 Review all migrated areas and remaining source against the original ownership map, including helper and fixture moves. Verify every source has a destination or explained removal, every checkpoint has review evidence and unrelated style edits have been excluded.
- [x] 14.5 Run `npm run verify:frontend` with the reference environment. Compare actual case outcomes, route identities, public visual symbols, static story IDs and all 19 boards with group 2. Verify the production build and report missing, skipped or failed cases individually.
- [x] 14.6 Inspect affected production examples using `npm run storybook` in English and Ukrainian at 1440 × 900 and 390 × 844. Record exact story IDs, focus and keyboard checks, touch emulation, errors, empty states and any device coverage gaps.
- [x] 14.7 Repeat the disposable browser suite with the same backend as group 2. Check all three reload configurations, standalone build, document styles, isolation and privacy. Record the frontend SHA and differences from the baseline.

## 15. Phase 2 — Check the complete application

After group 14, use the same frontend worktree. No separate backend merge is necessary.

- [x] 15.1 Compare the candidate with the recorded main SHA. Check that the backend implementation, reference files and empty backend allowance list remain intact. Record any new commits on main.
- [x] 15.2 Review the diff against the ownership table. If the API or shared fixtures changed on main, repeat the affected comparisons on a common revision. Record both SHAs.
- [x] 15.3 Check both skills, their priority and the resolved instructions for frontend, backend and mixed work. Check the existing OpenSpec schema, UI rules and backend checks.
- [x] 15.4 Run `npm run verify:frontend` in frontend and `python3 testing/backend/verify.py` at the root. Compare HTTP operations, tests, migration and schema results with group 2. Block integration on any missing stage or contract difference.
- [x] 15.5 Check the gateway evidence for account isolation, callbacks, inline tea creation, draft replay, publication and profile parity. Check history queries, corrections, trash, restore, consent and revocation. Repeat affected journeys if the candidate changed since 14.7.
- [x] 15.6 Reconcile all scenarios and quality reviews with the evidence. Run `openspec validate --all --strict`. Report the worktree, branch, candidate SHA, results, skips and staging gaps. Keep unresolved regressions and missing evidence open.

## 16. Refine the frontend rules and apply them

- [x] 16.1 Update the guide, component checks and fixtures. Keep the seven-file limit.
- [x] 16.2 Require absolute imports. Check source aliases, Node aliases, CSS, re-exports and lazy imports.
- [x] 16.3 Add formatting and lint checks for blank lines around each `if` statement.
- [x] 16.4 Move each single-file component to its parent. Update the imports, screen entries and ownership records.
- [x] 16.5 Format the frontend. Check that the formatter preserves comments, branch order and application behavior.
- [x] 16.6 Run frontend, browser, backend and OpenSpec checks. Check the development containers and record the results.

## 17. Refine markup and style ownership

- [x] 17.1 Document and test loop spacing, named JSX callbacks, markup review and global CSS limits.
- [x] 17.2 Apply spacing and move callbacks into the owning scopes in source, stories and tests.
- [x] 17.3 Review each JSX block over 100 lines. Extract focused subcomponents without changing behavior.
- [x] 17.4 Move view styles into scoped modules. Preserve tokens, responsive rules and interaction states.
- [x] 17.5 Verify discovery, Storybook, visual references, production build, browser journeys and OpenSpec. Record evidence and gaps.

## 18. Review the 48 remaining advisories

- [x] 18.1 Record the baseline. Apply Frontend Fundamentals first and Google TypeScript Style second.
- [x] 18.2 Review the shared controls, profile drawing and interactions before dependent features.
- [x] 18.3 Clarify feature and shell responsibilities. Preserve state, focus, routing and persistence.
- [x] 18.4 Test ordered writes and stale acknowledgements. Keep all existing tests and visual references.
- [x] 18.5 Verify the frontend, gateway journeys and visual comparisons. Record each decision and the remaining warnings.
