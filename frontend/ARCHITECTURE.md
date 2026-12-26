# Frontend architecture

## Review order

For frontend planning, implementation, refactoring and review, keep the product contracts, framework requirements,
design system and verification rules. Apply the local skills in this order.

1. [Frontend Fundamentals](../.agents/skills/frontend-fundamentals/SKILL.md) first for every frontend change.
2. [Google TypeScript Style](../.agents/skills/google-typescript-style/SKILL.md) second for TypeScript and TSX.

Record the owner, boundaries, four quality decisions, TypeScript review, checks
and gaps. Complete shared work before dependent views. Run `npm run verify:frontend`
in the frontend directory and the affected gateway journeys.

## Choose an owner

Use `src/pages` for Next Pages Router entry points, parameters and document hooks.
Use `src/shell` to compose providers, navigation and workflows. Keep only document defaults in `src/styles/globals.css`.
Load shared tokens, fonts and the page background once. Use CSS Modules for controls,
layouts and views. Keep styles with the owner. Share design system styles when the
consumers must change together. Keep a literal class when an existing browser check
or a responsive selector uses it. Apply the module class alongside it and anchor
cross-component selectors to a local class.

Leave public assets, configuration, integration tests, browser
journeys, multi-component stories, Storybook and verification at the frontend root.

| Directory under `src/features` | Responsibility |
| --- | --- |
| account | Session, sign-in and logout |
| tea-collection | Tea list, editing, archive and restore |
| history | Applied and editable filters, timeline, paging, trash and restore |
| tasting | Drafts, infusions, selections, live workspace and submission |
| review | Private results, correction, repeat and trash actions |
| sharing | Grants, note consent and public results |

Use `src/domain/{tea,tasting,wheel,profile}` for contracts and deterministic
calculations. Use `src/shared` for HTTP, generic hooks, translations, storage
primitives and utilities with no workflow policy. Use `src/design-system` for
elements (Atoms), molecules, organisms, templates, tokens, theme and assets.
Put a reusable control in elements before using it. Keep page layout with its owner.

Register a new kebab-case feature and its public `index.ts` in this table and
[policy](verification/architecture/policy.mjs). Record the reason and test the
allowed and forbidden dependencies. Use only necessary roles. Choose from
`components`, `hooks`, `services`, `models`, `types`, `constants`, `enums`,
`utils` and `fixtures`. Register a named subfeature before repeating roles.
Use PascalCase for visual units, camelCase for helpers and useName for hooks.
Prefer literal unions when callers need no runtime enumeration.

```text
src/features/history/
  index.ts
  components/Timeline.tsx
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

Put a single-file component directly in its parent directory. For example, use
`components/Timeline.tsx`. Apply this rule to the shell, features, design system
and private views. When you add a dedicated test, story, style, type or helper,
move the implementation and its companions into one directory with the component
name. Keep only the primary view and its private views there. Remove that directory
when the last companion goes away. Keep the seven-file limit after each move.
Keep a grouped scenario intact when it covers a composition. Identify the
components in that scenario through real imports and the catalog inventory.
Routes and providers without standalone UI do not need a component folder.

## Imports

Use `@/*` for `src/*`, including sibling files, styles, types, re-exports and
lazy imports. For example, import `@/features/history/components/Timeline`.
Import other modules through their public API. Never use relative module paths.

Use the package aliases in [package.json](package.json) for native Node scripts,
test tools and the shared schema. Use `@stories/` for grouped stories.
For CSS imports and asset URLs, the webpack loader needs a leading tilde.
Use `~@/` for source files and `~@public/` for public assets.
Use `@/` in CSS module `composes` declarations. Keep file discovery patterns and output paths in the tool configuration.

| Source | Permitted targets outside its module |
| --- | --- |
| pages | Shell, features and lower layers |
| shell | Features, design system, domain and shared |
| features | Design system, domain and shared |
| design-system | Domain contracts and shared infrastructure |
| domain | Other domain APIs and pure shared utilities |
| shared | Other shared APIs and appropriate libraries |
| models | Pure calculations and contracts only |

Keep imports acyclic. Use props for Start, repeat, account state and logout
callbacks. Register and justify any directed feature dependency before use.
Public examples include `@/features/history`, `@/domain/tea`, `@/shared/http`
and `@/design-system`. Secondary design system entries cover overlays, theme,
token CSS and lazy rendering. The policy also lists three public screens.
Import Home, LiveWorkspace and SharedResult directly from their registered
screen entries in the corresponding pages. Keep them out of provider exports.
Next then loads the route styles on navigation with the document nonce.
Keep tests, fixtures, stories and verification out of production dependencies.
Dedicated tests can exercise internals.

## Code style

Use the [Prettier settings](.prettierrc.json) for JavaScript, TypeScript, JSX,
TSX and CSS. Use two spaces, single quotes for strings and double quotes for JSX
attributes. The target width is 100 characters. Keep long URLs and literal values intact.

Group imports before declarations. Keep type imports explicit and combine imports from
the same module. Preserve stylesheet order and imports that initialize a module.
Use one variable per declaration. Give multiline branches and loops braces.

Use one blank line between independent declarations, effects, handlers and the
rendered view. Use one blank line before and after each `if` and loop when another
statement is present. Include `for`, `for...in`, `for...of`, `while` and `do...while`.
Keep the final condition of a `do...while` with its body. Include consecutive guards. Keep an `else if` or
`else` with its `if`. Leave block boundaries free of extra lines.
Separate CSS rules and test cases.

Pass named functions to JSX props. Define handlers in the component or its item
renderer, close to the state they use. For example, use `onClick={saveTea}`.
Build lists and compute values before the surrounding JSX. Apply this to stories
and tests too. Preserve conditional evaluation and event timing.

Extract small subcomponents for a distinct field group, row, visual layer or
interaction. Review each JSX block over 100 physical lines. When a split would
obscure a single responsibility, record why the block stays together.
Do not squeeze code together to meet an advisory line count.

Run `npm run format` in `frontend/` to apply Prettier and the ESLint spacing rules. Use `npm run format:check`
and `npm run lint` for read-only checks. The [ignore list](.prettierignore)
excludes framework output and the generated token stylesheet.

## Local checks

| Rule | Action |
| --- | --- |
| FILES | Fail above 7 direct JS, JSX, TS, TSX, module variants or CSS files, including companions. Split by responsibility. |
| WIDTH / DEPTH | Warn above 7 direct subdirectories or 5 levels below a feature. |
| COMPONENT / FUNCTION | Warn above 200 physical component lines or 50 production function lines. Fail above 300 component lines. |
| CALLBACK / STYLE | Fail for inline JSX callbacks, new global stylesheets or view selectors in the document defaults. |
| MARKUP | Warn above 100 lines per outer JSX block. Review the split with Frontend Fundamentals. |
| OWNER / LOCATION | Register each root, feature and role. Flatten single-file views. Group dedicated companions. |
| IMPORT / EDGE / CYCLE | Use absolute imports. Resolve local targets. Use public APIs and remove forbidden dependencies. |
| SKILL / COVERAGE | Restore the intended local guidance or the missing identity. |

The line count includes comments and blanks. A final newline adds no line.
Exclude configuration, framework declarations, dependencies, build output,
generated assets, translations, fonts and references. For a component exception,
record the exact path, reason, upper bound and review condition in the policy.
Remove it when the reason expires. No exception applies by default.

## Review record

For each checkpoint record the affected paths, owner, preserved behavior,
decisions below, checks and gaps. For a finding include the line, consequence
and correction. State which project constraint determines a trade-off.

| Decision | HistoryFilters | Shared HTTP |
| --- | --- | --- |
| Readability | Name the invalid date condition in the filter model. | Give empty and JSON responses explicit names. |
| Predictability | Cancel leaves applied criteria intact. Apply submits once. | The caller initiates the request and handles failure or cancellation. |
| Cohesion | Keep draft criteria, controls and interaction tests together. | Keep CSRF and response handling with transport. |
| Coupling | Accept the history contract without importing Timeline. | Do not import session state. Keep cursor size and purge batch size independent even when both equal 100. |
| TypeScript | Narrow the field key before indexing criteria. | Narrow unknown envelopes. Never present an empty response as data. |
| Evidence | Check invalid dates, removal, cancel, apply and both filter boards. | Check 204, JSON, CSRF, revision headers and failures. |

Review names, exports, public types, effects, narrowing and every retained cast
or suppression. Review a second consumer before sharing an invariant. Share only
when both consumers must change together. Use human review for these decisions.
Automation verifies wiring, structure, imports and coverage. See the
[verification guide](verification/README.md) for commands.
