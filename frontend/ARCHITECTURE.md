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
Use `src/features/shell` for navigation, home and workflow composition. Keep only document defaults in `src/styles/globals.css`.
Load shared tokens, fonts and the page background once. Use CSS Modules for controls,
layouts and views. Keep styles with the owner. Share design system styles when the
consumers must change together. Keep a literal class when an existing browser check
or a responsive selector uses it. Apply the module class alongside it and anchor
cross-component selectors to a local class.

Leave public assets, configuration, integration tests, browser
journeys, multi-component stories, Storybook and verification at the frontend root.

| Directory under `src/features` | Responsibility |
| --- | --- |
| memberships | Membership display and administration |
| account | Session, [release decisions](../docs/feature-flags.md), sign-in and logout |
| tea-collection | Tea list, editing, archive and restore |
| history | Applied and editable filters, timeline, paging, trash and restore |
| tasting | Drafts, infusions, selections, live workspace and submission |
| review | Private results, correction, repeat and trash actions |
| sharing | Grants, note consent and public results |
| shell | Home, navigation, language controls and privacy composition |

Start with the feature that owns a rule. For example, draft submission, grouping
and live profile projection belong to tasting. Count production consumers when
deciding what to share. For code used across workflows, choose a role under
`src/shared`. Create a directory only when it has a responsibility.

| Directory under `src/shared` | Responsibility |
| --- | --- |
| types | Contracts for tea, tastings, wheel data and profile views |
| constants | Public identity, shared infusion limits and measurement keys |
| models | Pure calculations grouped by subject, each with a public `index.ts` |
| hooks | Reusable React hooks such as `useSquare` |
| utils | Pure helpers such as the phone wheel sizing calculation |
| http | HTTP transport, CSRF, response validation and pagination |
| i18n | Translation resources, language selection and locale formatting |

Keep HTTP and i18n in their own infrastructure modules. Other shared code uses
the same roles as features. Keep reusable interface controls in `src/design-system`
under elements (Atoms), molecules, organisms and templates. Keep tokens, theme
and assets there too. Keep page layout with its owner.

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
`components/Timeline.tsx`. Apply this rule to features, the design system
and private views. When you add a dedicated test, story, style, type or helper,
move the implementation and its companions into one directory with the component
name. Keep only the primary view and its private views there. Remove that directory
when the last companion goes away. Keep the seven-file limit after each move.
Keep a grouped scenario intact when it covers a composition. Identify the
components in that scenario through real imports and the catalog inventory.
Put providers that render forms or dialogs in `components` and their context
hooks in `hooks`. Page entries, design system theme providers and portal
infrastructure keep their framework or design system locations.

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
| pages | Features and lower layers, including the document stylesheet |
| features/shell | Account, history, sharing and tasting public APIs for Header, Privacy and Home, plus the normal feature dependencies |
| other features | Design system and shared APIs |
| design-system | Shared APIs |
| shared | Other shared APIs and appropriate libraries |
| models, types, constants, utils | Pure modules and locale formatting only |

Keep imports acyclic. Use props for Start, repeat, account state and logout
callbacks. Register and justify any directed feature dependency before use.
The shell may compose its four registered dependencies. No other feature may
import the shell. Shared model subjects are separate modules. Use their public
entries even when importing from another model. Public examples include
`@/features/history`, `@/shared/models/wheel`, `@/shared/types/tea`, `@/shared/http`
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

## Navigation and local work

The shell composes Settings and saved-result Privacy from the same local
draft controls. Sharing owns the controls and confirmation. Tasting owns
the current draft, storage recovery, revision checks and the per-owner
sign-out preference. Keep these bindings inside the existing draft scope.
Changing routes never starts a new tasting or submits a draft.

Account owns document discovery and the member's choice to defer review.
Keep that state above route-specific presentation. The tasting page adapts
`termsForSave` to a synchronous callback for the workspace. Its result is
`proceed`, `waiting` or `review`. Only the first result continues into
submission. For review the page requests the account screen. Invoke this
callback for both Save and Retry after local checks and before locking a
draft. Agreement never resumes the submission automatically. Keep the
server's independent write decision and the exact retry payload intact.

## Public identity

The shell and sharing features import `publicIdentity` from `@/shared/constants`.
Use `documentSubstitutions(publicIdentity)` once when publishing a notice.
Save the rendered text, effective date and digest with its version. A later
rename must leave published versions intact.

Local builds without profile inputs use the Tea Wheel development fixture.
For a release, export the following values and run `npm run identity:check`
from this directory before building. Pass the same values as Docker build
arguments. A change requires a new image. Only supply approved public data.

| Input | Purpose |
| --- | --- |
| `PUBLIC_ORIGIN` | Gateway origin used for the release comparison |
| `TEA_PUBLIC_ORIGIN` | Same canonical HTTPS origin, without a trailing slash |
| `TEA_PUBLIC_DISPLAY_NAME` | Both headers and page metadata |
| `TEA_PUBLIC_SUPPORT_EMAIL`, `TEA_PUBLIC_PRIVACY_EMAIL` | Verified contact addresses |
| `TEA_PUBLIC_OPERATOR_NAME`, `TEA_PUBLIC_RIGHTS_HOLDER` | Operator and copyright attribution, independently assigned |
| `TEA_PUBLIC_BUSINESS_ADDRESS`, `TEA_PUBLIC_BUSINESS_ICO`, `TEA_PUBLIC_BUSINESS_REGISTRY` | Supply all three only for an approved business profile. Otherwise omit all three. |

Preflight checks the format and the origin match. Confirm domain ownership,
mail delivery and the approved publication details separately. Keep credentials
and unrelated personal data out of the build arguments.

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

See the [shell and shared code review](verification/architecture/ownership.md)
for the file moves, dependency decisions and verification results.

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
| Evidence | Check invalid dates, removal, cancel, apply and both filter boards. | Check 204, negotiated JSON, CSRF, ETag, If-Match and failures. |

Review names, exports, public types, effects, narrowing and every retained cast
or suppression. Review a second consumer before sharing an invariant. Share only
when both consumers must change together. Use human review for these decisions.
Automation verifies wiring, structure, imports and coverage. See the
[verification guide](verification/README.md) for commands.

## API contracts

For API, serializer, schema, service or validation work, follow the
[Tea Taster API skill](../.agents/skills/tea-taster-api-types/SKILL.md).
Plan a verification task for each affected feature. From `frontend/`, run
`npm run api:generate` and `npm run api:check` against the updated development API.
Require `npm run api:test` and strict real requests through `npm run api:verify`
after regeneration during implementation and again before completion.
Record current evidence for every changed variant. Missing or failing checks block sign-off.

The [development OpenAPI document](../README.md#api-types-and-response-checks)
is the source for the types, response validators and shared flag constants.
Regenerate them together. Its `/api/v1/schema/?format=json`
address remains stable. Only GET `/api/v1/ready/` survives in that namespace
as a generated operation. All product methods use `/api/v2/`. There is no
browser version selector. The gateway rejects retired product paths with
404. Never use a second API version to retry a failed operation.

Only a feature's `types/` may import `paths` and `components` as types from
`@/shared/types/schema`. Derive separate response aliases for the exact
operation, success statuses and media. For example, a save accepts 200
or 201. Its browser alias selects `application/vnd.tea-taster+json` for
both. Its ordinary JSON probe selects `application/json`. Keep path,
query, header and body types tied to the same operation. Check inputs
before dispatch and narrow validated data into domain models afterwards.

Only `src/shared/http/validation/dispatch.ts` consumes the private
`@/shared/http/validation/validators.mjs` table in production. Never forward a
raw generated module. The two tracked generated files remain in the dependency
graph. Each containing directory can still hold seven authored source files.

### Server-directed requests

Use the [control vocabulary](../backend/PRIVATE_API.md#negotiated-navigation)
at the HTTP boundary. Discover the guest or member through
`GET /api/v2/session/`. A public bookmark uses one anonymous
`GET /api/v2/public/tastings/{token}/` and skips session and draft access.
Keep public tokens, concrete targets, cookies and payloads out of logs.

In feature services, call `navigate<ResponseAlias>` with a literal OpenAPI
operation ID and return `Promise<ResponseAlias>` for the full negotiated
response. Extract its data afterwards. Use `command` only for an expected
204. A visit selects a relation, typed fields and subject, with the
original envelope in `from` for row and detail actions. The shared reader
binds that observation to an account generation. Pass the observation
unchanged. Keep controls, CSRF, ETags, URLs and continuation state in
memory and out of drafts. Recheck owner and pending bytes at explicit
retry. Warn and off modes keep origin, binding and proof checks enabled.

Use the tag for the exact target and media the user reviewed. The
session sign-out and confirmed purge commands expect 204. State changes,
including restore and grant withdrawal, require a 200 response with
the new state and a strong tag. After a stale proof, refresh and wait for
a new user decision. Never replace a missing action with a constructed path.

Use `traverse` for complete private lists. Follow offered continuations
only when they match the `Link` header, filter and current owner.
Refuse partial results. Freeze the reviewed trash entries and their
versions for explicit confirmation. Stop on any uncertain batch and
require a new review. Preserve the owner, draft ID, pending revision and
exact payload across an interrupted save or reload.

Keep direct JSON probes separate in `services/`. Declare
`Promise<ResponseAlias>` and pass the same successful response alias to
`api<ResponseAlias>` or its injected reader. A `Promise<void>` command
may discard a JSON result only after the transport validates the body.
See the [verification guide](verification/README.md#versioned-operations)
for live evidence and retirement checks.
