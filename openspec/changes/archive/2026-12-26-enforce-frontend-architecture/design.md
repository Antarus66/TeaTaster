# Design

## Context

At `e902b86`, the frontend has 28 direct files in `components/`, 35 in `design-system/` and 40 in `tests/`. History filters depend on types from `Timeline` and `TeaForm`. Draft and review models import UI types. The HTTP client lives in the session provider. Live, owner and public views share rendering code and have different access rules.

The current ESLint command and presentation checker enumerate roots. Vitest filters on `tests`. Storybook discovers three roots and checks symbols against two hardcoded design-system paths. Compose mounts the old directories individually. Changing only import statements can produce a passing but incomplete test run.

## Goals / Non-Goals

**Goals**

- Give a contributor one predictable home for each change and actionable local feedback before review.
- Preserve the existing application from a user's perspective and from the perspective of existing browsers, API consumers, saved data and development tooling.
- Make the first phase independently testable on the existing tree. Finish the second with the entire frontend governed by the same rules.

**Non-goals**

No visual redesign, feature changes, new navigation, App Router conversion, library replacement, version upgrades, new data formats, production launch or corrections to pre-existing product discrepancies. Preserve the existing Storybook-first workflow for future visual changes. No design prototype is needed for this structural change.

## Decisions

### Quality decisions for every checkpoint

Follow the user's requirements, the existing behavioral specifications, the design system and framework constraints. Read the relevant code, consumers, tests and checks before choosing a boundary. Use the repository copies of the following skills, in order.

1. [Frontend Fundamentals](../../../../.agents/skills/frontend-fundamentals/SKILL.md) guides every frontend plan, implementation, refactor and review. Use its [four principles](https://frontend-fundamentals.com/code-quality/en/code/) to choose responsibilities and assess the result.
2. [Google TypeScript Style](../../../../.agents/skills/google-typescript-style/SKILL.md) supplements that review for TS and TSX, including stories and tests. Consult the [style guide](https://google.github.io/styleguide/tsguide.html) where relevant. Keep strict project settings, Next and Storybook default exports, existing file conventions, formatter and lint behavior. Do not convert legacy JS or reformat unrelated code for consistency.

| Review | Evidence to record for the affected code |
| --- | --- |
| Readability | Name the domain condition or operation, identify the main path and describe what a reader can now understand locally. Use descriptive setters and keep exceptional branches visible. |
| Predictability | Show the caller contract for success, absence, error, cancellation and retry where applicable. Name each network, storage or navigation effect and who initiates it. |
| Cohesion | Identify the files, values, transitions and tests that must change together. Co-locate a shared invariant with its owner. Keep independent rules separate even if their values currently match. |
| Coupling | List external dependencies and what can now change independently. Explain why moving code to a shared layer improves both consumers or why it stays local. |
| TypeScript | Prefer descriptive domain names, focused ES module exports and `const` for stable bindings. Infer clear locals. Specify complex public contracts and narrow unknown or nullable inputs. Explain retained casts, `any`, suppressions and non-obvious constraints at their point of use. |

Record one short review per checkpoint in the change's verification record during Apply. Include source paths, decisions for the four principles, TS findings where applicable, behavior checks and residual gaps. For findings include file and line, consequence and correction. A reviewer can record a justified decision to retain sound code. Include the harness, public entry points, helpers, fixtures, styles and final integration in the review. Do not treat an unchanged file path, a passing linter or a skill name in a checklist as evidence of design quality.

### 1. Put application code under one root

Keep `package.json`, framework configuration, environment files, `public/`, `.storybook/`, `verification/`, `browser/`, integration `tests/` and cross-feature `stories/` at the frontend root. Keep the existing prototype location and catalog guide. Use the supported Pages Router layout below. A root-level technical folder per role would continue to scatter feature changes.

```text
frontend/src/
  pages/                  route parameters, entry points, document hooks
  shell/                  header, layout, provider and workflow composition
  features/
    account/              sign-in, session and sign-out
    tea-collection/       create, edit, archive and restore teas
    history/              timeline, filters, paging, trash and restore
    tasting/              drafts, infusions, selections and saving
    review/               owner detail, correction, repeat and trash actions
    sharing/              grant lifecycle, note consent and public result
  domain/
    tea/                  tea contracts and transformations
    tasting/              draft, saved, public, brewing and observation contracts
    wheel/                versioned trees, validation and layout math
    profile/              projection contracts, geometry and interaction math
  design-system/
    elements/             controls and primitives, catalogued as Atoms
    molecules/
    organisms/
    templates/
    tokens/
    theme/
    assets/
  shared/                 http, hooks, i18n, storage and generic utilities
  styles/                 document defaults
```

Name features and subfeatures in kebab-case. Register each feature and its public `index.ts`. Use PascalCase for visual folders and implementations, camelCase for helpers and `useName` for hooks. Use only needed roles from `components`, `hooks`, `services`, `models`, `types`, `constants`, `enums`, `utils` and `fixtures`. A named subfeature such as `tasting/infusions` can repeat these roles. Keep simple choices as literal unions unless a runtime enumeration is useful. Avoid empty scaffolding, numbered overflow folders and per-file re-export layers.

Use the history move as the example in `frontend/ARCHITECTURE.md`.

```text
features/history/
  index.ts
  components/HistoryFilters/
    HistoryFilters.tsx
    HistoryFilters.module.css
    HistoryFilters.stories.tsx
    HistoryFilters.test.jsx
  hooks/useHistory.ts
  models/historyFilters.ts
  models/historyFilters.test.js
  services/historyService.ts
  types/history.types.ts
```

Keep existing JS tests valid. Put a single-file component directly in its parent directory.
Use a directory with the component name only when it has dedicated files.
Keep its tests, styles, stories, types and private helpers there.
Apply the same rule to nested components and the design system.
Use ESLint to keep each `if` statement and each loop separate from adjacent statements with one blank line.
Keep the final condition of a `do` loop with its body. Use named handlers in the component or its item renderer.
Build lists before the surrounding JSX. Check JSX syntax trees in application code, stories and tests.
Warn once for an outer JSX expression above 100 physical lines. Review smaller views too.
Extract a unit when it can own a field group, row, layer or interaction. Preserve DOM order, focus, refs and event timing.
Use CSS Modules for controls, compositions and feature layout. Keep document defaults, tokens, fonts and the background global.
Check selectors and imports. Compare the same boards, responsive views and routes after the move.

Treat an `if` and its `else` branches as one statement. Small private render helpers stay local. Keep a multi-component story or integration test together when splitting it would lose the scenario. Register its covered symbols in the coverage inventory. Check actual production references in the static catalog, including overlays. Preserve the public visual exports, Storybook titles and IDs. A second consumer triggers a review. Share an invariant when the consumers must evolve together. Keep small independent policies local when sharing would bind unrelated workflows. Generic controls belong in the design system from the outset. Treat the approved limits as repository checks. Split around an actual responsibility, retain dedicated companion files and use the existing bounded component exception process if extraction would harm clarity. Reject arbitrary overflow folders, pass-through hooks and line compression.

### 2. Make ownership enforceable at module boundaries

Use `@/*` for `src/*` in TypeScript, Next, Storybook, Vitest and the catalog symbol checker. Use explicit entry points such as `@/features/history`, `@/domain/tea`, `@/shared/http` and `@/design-system`. Use the source alias inside each module too.
Use package aliases for Node scripts and files outside the source tree.
Reject relative imports before checking their resolved targets.
Keep the existing checks for public entry points, cycles and ownership. Enumerate necessary public secondary entries for overlays, theme, token styles and lazy renderers. Import the lazy wheel directly from its documented entry to preserve client-only loading.

| Importer | Permitted targets outside its own module |
| --- | --- |
| Pages | Shell, feature APIs and lower public layers |
| Shell | Feature APIs and lower public layers |
| Feature | Domain, design system and shared APIs. Another feature requires a documented, directed public dependency. Start with none. |
| Design system | Shared utilities and domain contracts. A renderer receives calculated data or callbacks from its consumer. |
| Domain | Acyclic domain APIs and framework-independent shared utilities |
| Shared | Other shared modules and appropriate external libraries |
| Pure models | Pure logic and contracts only. Exclude React, views, storage and network effects. |

Split the API client and errors from `session.tsx` into shared HTTP infrastructure. Keep pagination transport generic and purge behavior in history. Extract tea, summary, display, metadata, measurement, intensity and submission contracts from components and visual contracts. Move domain-aware localization adapters out of generic i18n. Preserve `ua` resources and `uk-UA` formatting. Shared pure wheel and profile calculations stay in domain. Feed the existing shared renderers through adapters so visualization code never reaches into a feature.

Keep stateful providers mounted at their existing lifetimes. The shell supplies account state to draft handling and supplies the existing before/after logout callbacks to account. Compose the privacy drawer from draft and grant operations without introducing a feature cycle. Use one read-only result presentation for owner and public views, with owner actions injected only for private detail. Public routes stay outside session and draft providers. Use callbacks for Taste again and Start. This avoids reciprocal imports and retains a single owner for each state transition.

During migration, let the existing route or provider connect an old controller to a new feature through props. For example, the current home route can give history its Start callback while tasting still lives in the legacy tree. The shell takes over this wiring at cutover. Move generic i18n initialization before moving localized presentation. Keep domain-aware formatters with their current callers until their contracts are available.

#### Refactoring decisions to verify against current callers

| Current boundary | Target and observable constraint |
| --- | --- |
| `session.tsx` and `privateLists.ts` | Give shared transport explicit data and empty-response contracts. Review `undefined as T` and the cast from unknown to a page. Narrow the existing envelope without expanding validation or changing accepted payloads. Keep sequential purge batches in history and cursor paging in transport. Review their two limits independently. |
| `models/drafts.ts`, `Metadata.tsx` and `Result.tsx` | Keep pure state transitions and wire contracts outside views. Distinguish unset strength from a recorded value and public summaries from private data. Preserve field spelling and omitted keys. |
| `AromaCircle`, profile scene and wheel layout | Separate event ownership, deterministic math and painting at tested boundaries. Keep keyboard intensity narrowing, focus handoff, render order and the three radii intact. Avoid a general-purpose controller for unrelated interactions. |
| `HistoryFilters` and `Timeline` | Keep editable filters distinct from applied filters. Give invalid dates and empty filters different outcomes. Keep request cancellation, paging and one atomic apply observable at the timeline boundary. |
| `collection.tsx` and `TeaForm` | Share the real tea fields and serialization contract. Keep archive requests, archive errors and edit state with collection. Inline creation stays in the save workflow. |
| Account and `Drafts` providers | Name the logout snapshot, server logout and subsequent cleanup steps. Preserve their order, failed-storage behavior and pending saves. Check initialization effects before changing hook dependencies. |
| `Tracking`, `AssignInfusions` and `Save` | Name eligibility and stale-revision checks. Separate payload construction from persistence, owner recheck, submission and receipt acknowledgement. Preserve refusal, conflict and uncertain-response behavior. |
| `OwnerReview`, `Privacy` and public token route | Narrow errors, keep owner-only actions outside shared display code and distinguish loading, missing and available results. Preserve focus refresh and ignore stale responses. Keep local draft preferences and remote grants independently controlled. |
| Shell, translation and route entry points | Keep language and provider lifetimes stable through navigation. Retain required default exports, document headers, lazy rendering, bookmark aliases and framework-specific names. |

### 3. Check source structure before moving it

Use `frontend/verification/architecture/` for the policy, source inventory, directory and component checks, dependency graph and command entry point. Reuse TypeScript resolution and ESLint with Vitest fixtures. Text matching alone misses relative traversal, aliases and re-exports. Keep the existing presentation checker responsible for tokens, vendor controls and native controls.

- Scan authored source in `src`, shared stories, tests, browser journeys, Storybook and verification suites, plus every legacy source root until retired. Detect unexpected application roots. Exclude dependency trees, generated files, build and test outputs, static assets, fonts, translations and reference images. Count authored JS/TS variants and CSS including unit tests, stories and modules. Keep root configuration and framework declarations outside source limits.
- Fail above seven direct source files. Warn above seven direct subdirectories or five directory levels below the feature name. Count physical lines once per implementation file including comments and blanks, excluding a trailing newline. Warn above 200 and fail above 300 for components. Warn above 50 lines per production function. Document any necessary component-size exception by exact path, reason, bound and review condition. Prefer extracting a responsibility. Require no permanent exceptions by default.
- Identify primary visual units by their exported React components and role, including default, wrapped and named exports. Check dedicated companions by name and resolved target. Exempt route entry points, providers without standalone UI and local private helpers from the component-folder convention. Test false positives against grouped compositions and negative cases against orphaned companions.
- Resolve local imports, exports, import types, literal lazy imports, local requires and stylesheet dependencies to canonical paths. Check the source owner and final target, including type-only edges. Reject unresolved local references and uncheckable computed application imports. Detect cycles, including type-only cycles. Keep tests and stories outside the production graph and forbid production dependencies on them. Give dedicated tests access to the internals they test.
- Emit deterministic diagnostics with rule ID, location, observed value or edge and suggested correction. Warnings are advisory. A rule failure, unreadable required root or incomplete scan exits nonzero. Use fixtures that intentionally fail without adding broken production files.

### 4. Enforce the transition in the harness

Keep the rules in a single policy module and test agreement with the guide's limits and examples. Point root `AGENTS.md`, the unmanaged section of `frontend/AGENTS.md` and `openspec/config.yaml` context and proposal, design and task rules to the guide. Preserve the Next-managed blocks and existing UI guidance. Require feature ownership, justification for new boundaries, public contracts, shared work first, verification and exception reporting.

Use the repository-relative paths `.agents/skills/frontend-fundamentals/SKILL.md` and `.agents/skills/google-typescript-style/SKILL.md`. Declare the order once in the policy. Verify the references from each entry point resolve to the intended files with the expected skill names and priority. Reuse a marked, human-readable block or explicit policy keys for deterministic checks. Avoid inferring priority from arbitrary prose. Include a clean-checkout test with each skill missing in turn, a broken link, a priority reversal and a valid mixed frontend/backend example.

Give OpenSpec proposal rules the owner and observable scope, design rules the four decisions and TypeScript contracts, task rules the checks and review evidence, and Apply guidance the requirement to read the skills and report findings. Inspect resolved instructions and the review example separately. CI can validate wiring, names, dependency paths, counts, lint and types. It cannot certify that an agent read a document or that an abstraction is appropriate. Review the diff and evidence before closing a checkpoint.

| Command from frontend | Contract |
| --- | --- |
| `npm run verify:architecture` | Run rule self-tests, validate skill wiring and check the whole tree locally and in CI. No browser, service or credentials required. |
| `npm run verify:design` | Retain lint, presentation checks, type checks, unit tests, token check, catalog, accessibility and all 19 boards. |
| `npm run verify:frontend` | Run architecture, design and the production build. Check case and route inventories against the recorded baseline. |
| `npm run browser` | Keep integrated journeys separate on the disposable gateway with mock OAuth and the admin fixture. |

Add a GitHub pull-request check using Node 24, `npm ci` in `frontend/` and the same architecture command. No repository CI workflow is currently tracked. Include rule tests and baseline integrity checks. Document the stable job name for required-check configuration. Confirm repository protection separately before claiming merge enforcement. Keep OS-sensitive board comparisons on the documented reference environment.

Capture existing violations once before production moves. Identify each by rule, exact path and dependency, file set or size bound. Record ownership, reason and removal milestone. Permit no wildcards or automatic refresh. Compare the inventory to the immutable pre-move snapshot in CI and locally. Fail new edges, swapped files at equal counts, growth or unused allowances. Retire entries in the same change that fixes them. For staged moves, keep old importers working through explicitly listed one-way forwarding files at existing paths only. Predeclare temporary edges, disallow reverse dependencies from new source to legacy code, and remove forwarding files and migration mode at completion.

Track path moves separately from violations. An old consumer can replace its existing dependency with the mapped public entry of the same owner. A new private dependency always fails. Record planned bridges in the move map, activate them only while their named callers exist, and reject unused active bridges. Test both a permitted redirection and a new dependency disguised by a rename.

### 5. Prove preservation independently of successful compilation

Capture the implementation base revision, tool versions, test identities and outcomes before any moves. The planning checkout contains 18 capabilities, 126 requirements and 411 scenarios. The backend verifier tracks 396 original scenarios and 15 additional scenarios for backend verification. A matching inventory alone cannot prove behavior. Refresh these counts at Apply and map every scenario to automated evidence, a reproducible manual observation or an explicit unresolved gap. Group scenarios that share evidence. Include implemented active deltas. Preserve separately owned external staging requirements and report their status separately.

Compare identities using suite and case names with an explicit old-to-new path map, catalog story IDs, public visual symbols, board IDs and public route patterns. Supplement discovery with actual execution and outcome comparison. Reject a missing case even if a different one replaced it. Add focused characterization tests for uncovered behavior before moving the affected slice. Keep reviewed baseline files, pixel tolerances, assertions and skip conditions unchanged.

Keep the reviewed case inventory separate from the temporary violation list. Generate it from the test runners' collected cases, Storybook's built index, the public export checker, board definitions and the built Pages Router manifest. Keep browser discovery separate from executing journeys with credentials. Store only sanitized identifiers and outcomes. Once the move is complete, normalize paths to their final locations, retire the move map and retain the coverage check. Any later intentional change to expected coverage needs an explicit reviewed inventory diff.

| Capability group | Required evidence |
| --- | --- |
| `application-platform`, `frontend-compatibility`, `account-access` | Built direct and client navigation, document nonce and headers, error routes, private/public separation, login retry and logout, bilingual reflow, gateway and reload checks |
| `atomic-components`, `design-tokens`, `component-catalog`, `design-system-verification` | Export coverage, installed fonts, keyboard and focus, local and static catalog, axe and 19 board comparisons |
| `wheel-catalog`, `aroma-tasting-layout`, `infusion-selection`, `tasting-profiles` | Publication, pinned versions, selected tips and intensity, keyboard and touch, untracked and tracked groups, geometry and synchronized projections |
| `tasting-drafts`, `tasting-storage`, `tea-collection` | Existing browser state, locks and conflicts, pending retry, save payloads and idempotency, inline creation, paging and archive |
| `tasting-history`, `tasting-wheel`, `tasting-sharing` | Filter and drawer state, correction, repeat, trash and restore, historical wheel, grant consent, focus revalidation and revocation |
| `backend-architecture-verification` | Check the backend instructions, feature boundaries, Python style, frozen references, tests and scenario evidence. |

### 6. Frontend worktree and integration

Use `e902b86` as the original migration baseline.
The backend changed again in `ae94789`.
Use the same backend for both versions in the [integration comparison](verification.md#comparison-with-the-updated-backend).
Keep one frontend owner and one isolated frontend worktree for both phases.
Other work can continue independently. No backend branch or separate integration worktree is necessary.

1. Record the full SHA of local `main` at Apply. Check that it contains `e902b86`.
2. Inspect the index, untracked files, existing worktrees and active plans. Leave the original checkout and other worktrees intact.
3. Use a unique sibling path such as `../tea-frontend-<id>` and branch `codex/<id>/enforce-frontend-architecture`.
4. Include the reviewed change directory, its metadata and both frontend skills if the commit lacks them. Compare their contents before the scoped planning commit. Exclude unrelated files, secrets and environment settings.
5. Isolate dependencies, build output, browsers, Compose projects, databases and ports. Match `PORT` to `BASE_URL`. Serialize fixed Storybook and callback listeners. Use synthetic data for publication.
6. Compare the original and migrated frontend against the same backend revision. If main advances, record the differences. Repeat affected comparisons on a common base before integration.
7. Record the reviewed branch, SHA, checks and gaps. Keep the last passing checkpoint on failure. Do not merge to main, push or deploy.

### 7. Backend compatibility

Read [backend instructions](../../../../backend/AGENTS.md) and the [architecture](../../../architecture.md#backend-architecture) before changing any caller.
Use the [ownership table](proposal.md#backend-contracts) for the current package names.
The frontend communicates through HTTP. Keep the six frontend workflows independent of the Python package layout.

- Keep identity, access checks and owner filtering on the server. Check callbacks, CSRF, private caching and late responses after logout.
- Preserve the draft ID, pinned wheel and exact retry payload. The tasting service owns the atomic write, including inline tea creation. Check rollback and duplicate submissions.
- Check history filters against `tastings/queries.py` and `tastings/serializers/history.py`. Preserve query counts, signed cursors and private field restrictions.
- Keep locks and transactions for trash and revocation on the server. Test stale grant revisions, anonymous output, consent and restore without link reactivation.
- Use the current `testing/mock_wsgi.py` and `testing/deployment/application.py` fixtures. Preserve their feature imports. Keep the locale lookup in `testing/deployment/privacy.cjs` valid after source moves.

Follow [verification setup](../../../../testing/backend/README.md) with Python 3.12, pinned Ruff and Docker Compose.
Run `python3 testing/backend/verify.py` at the repository root for the baseline and final candidate.
Run it again after changes to shared fixtures or backend-facing checks.
Inspect each stage, including HTTP, migrations, seeds, Django tests and schema.
Both command modes require zero findings. Keep `testing/backend/reference/legacy.json` empty of findings.
Keep the frozen backend reference at `4e25840`. It serves a different purpose from the frontend baseline on main.
Never transfer temporary frontend allowances to the backend or regenerate backend expectations.
A missing check, a failed stage or a contract difference blocks integration.

## Risks / Trade-offs

- **Discovery can silently shrink.** Compare inventories before and after each move. Retain the node-environment server tests and keep Playwright suites out of Vitest.
- **Style order and asset URLs can change.** Preserve global import order, generated token values, font and paper resolution, CSS specificity and lazy loading. Compare live stories and static renders on the same host. Preserve diffs on failure.
- **The existing spec and implementation can disagree.** For example, `design-tokens` describes weight 500 for the compact wordmark while the verification guide records 700 in the header and drawer. Measure computed styles before and after. Record any confirmed conflict separately, leave the presentation and requirement intact and withhold a full conformity claim until resolved.
- **Moving controllers can reset state.** Check preserved draft IDs, storage keys, stale-tab protections, unsaved edits, owner changes, pending saves and public refresh across navigation. Replay pre-move synthetic browser data against the migrated build.
- **Concurrent work can change the comparison.** Serialize the paths named in the proposal. Isolate unrelated changes and rerun matched comparisons against the same base.

## Migration Plan

1. **Phase 1 exit.** Establish the isolated frontend base and record baseline evidence. Install the guide, skill references, review procedure, checkers, commands and CI. Run the combined checks on the existing application. Demonstrate a passing unchanged tree and failures for injected regressions. Keep production paths intact until this works.
2. **Phase 2 foundations.** Teach every consumer to discover both trees first. Introduce shared and domain modules, then move the design system as a unit with updated token, coverage, import and documentation paths. Verify public contracts before moving feature consumers.
3. **Feature moves.** Migrate history first, then collection and account, then tasting, review and sharing. Keep routes and shell as composition points across these moves. Move all of `pages/` to `src/pages/` in one cutover because a root Pages Router directory masks the new one. Preserve `_app`, `_document`, `_error`, `/`, `/trash`, `/collection`, `/new-degustation`, `/tastings/[id]` and `/share/[token]`.
4. **Exit and rollback.** After each slice run the architecture and discovery checks, relevant tests and journeys, and the combined frontend check. Revert only a failing slice and its path/configuration edits to the last verified checkpoint. Browser and server data require no migration. Finish with temporary paths and migration allowances removed, a review for every affected area and separate frontend and backend evidence for the same revision.
