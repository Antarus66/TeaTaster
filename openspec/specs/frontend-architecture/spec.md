# frontend-architecture Specification

## Purpose

Give contributors predictable locations for Tea Taster frontend code and enforce those boundaries without losing existing behavior or verification coverage.

## Requirements

### Requirement: Discoverable ownership
The frontend SHALL publish a single architecture guide and enforce the documented source roots, feature names and directory roles. Agent guidance and frontend change plans MUST identify ownership, shared dependencies and verification obligations using that guide.
Code specific to one workflow SHALL stay with its feature. The frontend SHALL organize shared logic, contracts and infrastructure by role under `src/shared`. Reusable interface controls SHALL remain in the design system.

#### Scenario: New feature work
- **WHEN** a contributor plans a change to history filters
- **THEN** the guidance identifies history as the owner and calls for public interfaces, design-system reuse, colocated coverage and architecture checks
- **AND** the plan identifies any shared work that must precede feature changes

#### Scenario: Application and infrastructure roots
- **WHEN** a contributor checks a tree with application code under `frontend/src/`
- **THEN** the check accepts only `pages`, `features`, `design-system`, `shared` and `styles` as source roots
- **AND** Next.js route entries stay in `src/pages` and the shell owns home, navigation, language controls and privacy composition in `src/features/shell`
- **AND** the check rejects the former `src/shell` and `src/domain` roots
- **AND** it permits project configuration, public assets, tooling, shared scenarios and integration suites outside that tree

#### Scenario: Choosing between a feature and shared code
- **WHEN** a contributor reviews where to place a calculation or contract
- **THEN** the reviewer identifies the production workflows that need the same rule and excludes tests and stories from that decision
- **AND** draft submission, inline tea creation, infusion grouping and live profile projection stay in `features/tasting/models`
- **AND** the live and saved workspaces share wheel layout, profile geometry and measurement formatting through `shared/models`

#### Scenario: Shared directory roles
- **WHEN** a contributor places code under `src/shared`
- **THEN** the verifier accepts the same roles as features (`components`, `hooks`, `services`, `models`, `types`, `constants`, `enums`, `utils` and `fixtures`) plus the dedicated `http` and `i18n` infrastructure modules
- **AND** shared contracts belong in `types`, common values in `constants`, React hooks in `hooks` and pure helpers such as phone wheel sizing in `utils`
- **AND** the verifier rejects loose source files at the shared root and unregistered roles such as `shared/wheel`
- **AND** it requires each shared model subject to expose `shared/models/<subject>/index.ts` and rejects loose source files in `shared/models`

#### Scenario: Misplaced source
- **WHEN** a contributor adds a feature under a global components or models directory, creates an unregistered feature, or places a test or story among routes
- **THEN** verification fails and identifies the allowed location or the required ownership declaration

### Requirement: Frontend skill precedence
The project harness SHALL direct frontend planning, implementation, refactoring and review to the repository's Frontend Fundamentals skill first. It SHALL use Google TypeScript Style as supplementary guidance for TypeScript and TSX. Explicit project requirements, framework constraints and existing verification obligations remain binding.

#### Scenario: Frontend or mixed change
- **WHEN** a contributor starts frontend work from either agent guide or the OpenSpec workflow
- **THEN** the instructions identify both local skills by path, their priority, applicable files and the expected review evidence
- **AND** a mixed change retains backend instructions for backend files

#### Scenario: Conflicting conventions
- **WHEN** a TypeScript preference conflicts with an established route export, project convention or a decision grounded in Frontend Fundamentals
- **THEN** the higher-priority constraint prevails and the review explains the specific trade-off
- **AND** unrelated files and public contracts stay unchanged

#### Scenario: Clean checkout
- **WHEN** either required local skill is absent, its reference is broken or the declared priority is reversed in an agent entry point
- **THEN** architecture verification fails with the affected path and corrective action
- **AND** a checkout containing both skills and consistent instructions can run the check without network access after dependency installation

### Requirement: Evidence for frontend quality decisions
Each changed frontend area SHALL have a review covering readability, predictability, cohesion and coupling. For TypeScript and TSX the review MUST also assess names, public types, narrowing, effects, exports and exceptions. Automated checks MUST distinguish verifiable properties from decisions that require code review.

#### Scenario: Feature checkpoint
- **WHEN** a contributor completes a feature migration
- **THEN** the evidence names the affected paths, preserved behavior, ownership decisions, caller-visible effects and relevant passing checks
- **AND** each finding identifies its location, consequence and resolution or remaining gap
- **AND** a passing structural check alone cannot close the review

#### Scenario: Two consumers with different behavior
- **WHEN** similar code appears in two workflows
- **THEN** the reviewer checks whether both must change together before extracting a shared rule
- **AND** separately owned behavior may remain local while common visual controls continue to use the design system

#### Scenario: Safe TypeScript refactoring
- **WHEN** a refactor touches an uncertain response, nullable value, assertion or diagnostic suppression
- **THEN** the reviewer checks the public contract and verifies the relevant success, absence and failure paths
- **AND** any retained assertion or suppression has a specific justification and supporting evidence

### Requirement: Cohesive directories and components
The verifier SHALL limit each governed directory to seven direct source files. A single-file component SHALL sit in its parent directory.
A component with dedicated files SHALL share a directory with those files.
That directory SHALL use the component name. Shared scenario coverage MAY remain outside the component directory.

#### Scenario: Seven files and an eighth
- **WHEN** a directory contains seven direct source files including tests, stories or styles
- **THEN** it passes the file limit regardless of how many files its descendants contain
- **WHEN** an eighth direct source file is added
- **THEN** the check fails with the directory, count and limit and recommends a split by responsibility
- **AND** review rejects arbitrary numbered directories or unrelated abstractions introduced solely to pass the count

#### Scenario: Excluded content
- **WHEN** a directory contains generated output, static assets, fonts, translation resources or visual reference images
- **THEN** those files do not consume its source allowance
- **AND** authored source alongside those files still counts

#### Scenario: Single-file components
- **WHEN** a feature or design system component has no dedicated files
- **THEN** the verifier accepts it directly in its parent directory
- **AND** the verifier rejects a directory that contains only the implementation
- **AND** a grouped story elsewhere does not require a separate directory

#### Scenario: Providers that render interface controls
- **WHEN** a feature provider renders a form or dialog, as `SessionProvider` and `Drafts` do
- **THEN** the verifier accepts the provider in the feature's `components` directory and rejects it in `hooks`
- **AND** the feature keeps its context access hook in `hooks` and exposes the provider and hook through its public entry when other modules need them

#### Scenario: Component ownership
- **WHEN** a component has its own test, style module and typed story
- **THEN** verification accepts them next to the named implementation
- **AND** it rejects a companion outside the directory with the component name
- **AND** it rejects a second independent component inside that directory
- **AND** it accepts a single-file view that only this component uses

#### Scenario: Component size
- **WHEN** a component implementation has 201 through 300 lines
- **THEN** verification warns without failing solely on that size
- **WHEN** it has more than 300 lines without a documented, narrowly scoped exception
- **THEN** verification fails and identifies the implementation to split

#### Scenario: Advisory complexity
- **WHEN** an authored directory has more than seven direct subdirectories, a path descends more than five directory levels below a feature, or a production function exceeds 50 lines
- **THEN** verification reports a warning for each crossing
- **AND** these warnings alone leave the check successful

### Requirement: Spacing around conditions and loops
The frontend formatter SHALL separate each `if` statement and loop from adjacent statements with one blank line.
The linter SHALL reject missing separation.

#### Scenario: Consecutive guards
- **WHEN** a function contains two guards and a return statement
- **THEN** the formatter inserts one blank line between each pair of statements
- **AND** it keeps each `else if` or `else` with its corresponding `if`
- **AND** it adds no padding against a block boundary

#### Scenario: Adjacent loops
- **WHEN** statements surround a `for`, `for...in`, `for...of`, `while` or `do...while` loop
- **THEN** the formatter adds a blank line on each side and keeps the final condition of a `do...while` with its body

### Requirement: Readable JSX and scoped styles
Frontend code SHALL reference named callbacks in JSX and keep component styles in scoped CSS Modules or the shared theme.
Contributors SHALL review each JSX block above 100 lines and extract subcomponents for distinct responsibilities when practical.

#### Scenario: Callback in markup
- **WHEN** an expression in application, story or test JSX defines a function, including a list callback
- **THEN** the check fails and directs the author to define it outside the markup

#### Scenario: Long markup
- **WHEN** an outer JSX block exceeds 100 physical lines
- **THEN** the check reports the file and start line for review without failing on length alone

#### Scenario: Component style in global CSS
- **WHEN** a contributor adds a component selector to the global reset or a new unscoped stylesheet
- **THEN** verification fails
- **AND** document defaults, tokens, fonts and the page background remain available to the app and Storybook

### Requirement: Public module boundaries
The verifier SHALL enforce dependency direction, public entry points and acyclic source dependencies against resolved project files, including aliases, relative paths, type references, re-exports and lazy imports. Production code MUST remain independent of test, fixture, story and verification code.

#### Scenario: Absolute local imports
- **WHEN** code imports a source module, including a sibling module
- **THEN** the verifier requires `@/` to resolve from `frontend/src/`
- **AND** it accepts named aliases for native Node scripts and files outside `src`
- **AND** it rejects relative imports, re-exports, type references, lazy imports, local requires and stylesheet dependencies
- **AND** it checks the resolved target against the same dependency rules

#### Scenario: Permitted composition
- **WHEN** a page composes features through their public exports or the shell composes the public APIs of `account`, `history`, `sharing` and `tasting`
- **THEN** verification accepts those imports while keeping each feature's implementation private
- **AND** the verifier rejects imports of the shell by other features and limits the shell to those four feature APIs
- **AND** `_app` passes logout cleanup callbacks from tasting to account so that tasting retains ownership of draft storage and revision checks

#### Scenario: Route-specific screen entries
- **WHEN** a page imports the registered `Home`, `LiveWorkspace` or `SharedResult` screen directly
- **THEN** the verifier accepts the page import and rejects loading the screen through a feature entry, a provider or `_app`
- **AND** importing the shell layout in `_app` keeps the home stylesheet scoped to its routes

#### Scenario: Shared model boundaries
- **WHEN** a feature, a design-system component or another shared model uses the wheel model
- **THEN** the verifier accepts `@/shared/models/wheel` and rejects direct imports of private files such as `@/shared/models/wheel/layout`

#### Scenario: Pure dependencies
- **WHEN** feature or shared code in `models`, `types`, `constants` or `utils` needs another local module
- **THEN** it may use other permitted pure modules and `@/shared/i18n/format`
- **AND** the verifier rejects dependencies on views, hooks, services, HTTP transport or translation initialization

#### Scenario: Private or unapproved dependency
- **WHEN** a consumer reaches into another feature's internals or a feature consumes another feature without a documented public dependency
- **THEN** verification rejects the dependency even through a relative traversal, re-export, type-only reference or dynamic import
- **AND** the diagnostic identifies both owners and an allowed alternative

#### Scenario: Inverted dependency
- **WHEN** a business model depends on React or a visual component, shared infrastructure imports a feature, or a design-system element imports a route
- **THEN** the check rejects the edge even if the referencing file builds successfully

#### Scenario: Cycle or nonproduction dependency
- **WHEN** a chain of local imports returns to its starting module or production code reaches a story, test, fixture or verification helper
- **THEN** verification fails and names the offending dependency path

### Requirement: Repeatable local and CI checks
Contributors SHALL have one documented architecture check with identical pass criteria locally and in pull requests. The combined frontend check MUST include architecture verification, existing design verification and the production build. Blocking findings MUST return a nonzero exit status.

#### Scenario: Actionable diagnostics
- **WHEN** a rule fails in either environment
- **THEN** the result includes a stable rule identifier, path, line when applicable, observed violation and permitted correction
- **AND** a failing architecture check causes the combined verification and the required CI check to fail

#### Scenario: Bounded migration allowances
- **WHEN** a legacy violation is recorded for a source migration
- **THEN** only that finding within its recorded bound is temporarily tolerated
- **AND** a new violation, widened allowance, stale entry or silently excluded source root fails the check

#### Scenario: Completed migration
- **WHEN** a contributor verifies the completed frontend structure
- **THEN** the tree passes without legacy findings, temporary allowances, old source roots or compatibility re-exports
- **AND** introducing an old root again fails verification

### Requirement: Coverage continuity through source moves
The frontend verification process SHALL detect lost cases, public visual coverage and route coverage when files move. A green build alone MUST NOT qualify a restructuring as behaviorally equivalent.

#### Scenario: Silent discovery loss
- **WHEN** a moved unit test, browser journey, catalog case, public visual export or visual reference drops out of discovery
- **THEN** the comparison reports the missing identity and fails even if the remaining checks pass or the total count is unchanged

#### Scenario: Equivalent behavior
- **WHEN** source moves complete
- **THEN** the existing route and specification scenarios retain their behavior, including persisted drafts, saved and shared results, both languages, keyboard and touch interactions and responsive layouts
- **AND** all 19 reference boards pass with the existing images and tolerances
- **AND** a missing, skipped, failing or unexplained comparison is recorded as a gap and cannot count as proof of preservation

#### Scenario: Compatibility with the backend on main
- **WHEN** a contributor moves frontend code that calls the backend
- **THEN** the evidence compares both frontend versions against the same backend revision from `main`
- **AND** the evidence identifies the API contracts, affected callers and backend check results
- **AND** a missing check or contract difference blocks integration even when the frontend passes independently

### Requirement: Feature ownership of API aliases
Production code SHALL reference the generated type module only through type-only imports in `frontend/src/features/<feature>/types/`. Each feature MUST own the named aliases for its calls. Runtime validators MUST remain private to shared HTTP. The architecture check SHALL enforce these boundaries while retaining the existing dependency rules and file limits.

#### Scenario: Local aliases
- **WHEN** a feature defines related response, request, query or entity aliases in its own types directory and uses them in its services or hooks
- **THEN** the check accepts the imports without requiring one file per alias, a barrel or a parallel service tree
- **AND** two features can use the same schema component independently without importing each other's private types

#### Scenario: Bypassing the owner
- **WHEN** code accesses the generated module from a service, component, page, shared model or design-system module, imports it as a value, or forwards the raw schema through another module
- **THEN** verification fails with the source location and guidance to define a named alias under the consuming feature's types directory
- **AND** alternate import syntax, lazy loading, alias traversal and re-exports cannot circumvent the rule

#### Scenario: Reintroducing a handwritten response
- **WHEN** a production feature passes an inline object declaration or explicit `any` as the expected response to the shared API reader or an injected instance of it
- **THEN** verification rejects the call and identifies the local type alias location
- **AND** unrelated generic calls and test doubles remain valid

#### Scenario: Runtime validators stay in shared HTTP
- **WHEN** shared HTTP uses the generated response validators without importing feature code or the generated type declarations
- **THEN** verification permits the dependency and keeps the existing public HTTP helpers available
- **AND** verification rejects direct validator access or re-exports from application features, shared models, UI and public barrels

#### Scenario: Generated file visibility
- **WHEN** the verifier inventories both generated modules and adjacent authored code
- **THEN** only the two designated outputs are exempt from the authored file count within these directories
- **AND** both remain subject to dependency resolution and freshness verification, with typechecking for declarations and execution tests for validators
- **AND** an eighth authored file still fails the directory limit

### Requirement: API service return type verification
The architecture check SHALL require production feature requests that return data to run in the owning feature's `services/` directory. It MUST verify that the function making the request explicitly returns a promise of the same feature-local, schema-derived response alias used by the HTTP call. This applies to shared and injected readers.

#### Scenario: An endpoint service declares its output
- **WHEN** a service uses the same local response alias in its explicit return type and HTTP call
- **THEN** verification accepts that service and allows its callers to infer the result
- **AND** passing a reader into the service for testing or cancellation does not count as making a request

#### Scenario: The return type is missing or disconnected
- **WHEN** a service supplies only the HTTP generic, returns a handwritten copy, or declares a different alias from the one requested
- **THEN** verification fails at the service function even if TypeScript can infer a structurally compatible result
- **AND** the diagnostic identifies the expected feature alias and return annotation

#### Scenario: A downstream annotation bypasses the service
- **WHEN** a hook or component directly requests endpoint data and types the result in local state or a cast
- **THEN** verification directs the author to put the request and its explicit return type in the feature service

### Requirement: Repository guidance for API typing
The repository SHALL provide an original Tea Taster skill for adding and correcting schema-derived types and runtime validators. Agent guidance and OpenSpec SHALL direct API work to the skill while preserving frontend skill order and backend review rules. The architecture check MUST detect missing or broken guidance offline.

#### Scenario: Starting from a caller or serializer
- **WHEN** a contributor starts at the root, frontend, backend or OpenSpec instructions for an API change
- **THEN** the guidance leads to the local skill, generation and comparison commands, feature ownership rules and verification procedure
- **AND** examples trace an actual Tea Taster operation from the development schema through a local alias, an explicit API service return type, its caller and tests

#### Scenario: Unexpected schema
- **WHEN** generated types omit an operation, imply an absent body, show the wrong media type, list shape, pagination, request serializer, computed field or polymorphic value, or disagree with a working service
- **THEN** the skill explains how to distinguish a valid contract from stale output or a backend description error
- **AND** it directs the contributor to the owning route, view or serializer, the appropriate verification and regeneration steps, and the review required for a contract correction

#### Scenario: Investigating a runtime violation
- **WHEN** a contributor needs to diagnose a validation failure or change the validation mode
- **THEN** the skill demonstrates generation and comparison of both outputs, contract selection, strict rejection, warning behavior, explicit opt-out and safe reproduction without real account data
- **AND** it shows how to verify the effective mode, read coverage gaps, test a fix and remove an obsolete exception

#### Scenario: Tea Taster compatibility checklist
- **WHEN** a contributor follows the skill's drf-spectacular reference
- **THEN** it covers nullable session composition, untyped wheel roots and optional revision, public field omissions, optional and nullable fields, consent and revision requirements, sharing and save conflicts, save receipts and submission invariants
- **AND** it distinguishes documented empty successes, legitimate response variants, application-only invariants, validator limitations and confirmed backend description errors
- **AND** each verified workaround names its scope, owner, evidence, positive and negative examples and removal condition

#### Scenario: Completing a feature that changes the API
- **WHEN** an agent plans or implements a feature affecting an endpoint
- **THEN** the repository guides, API skill and OpenSpec workflow require independent validator unit tests and a strict real-endpoint check after regeneration and before completion
- **AND** the skill shows how to add a valid fixture, a failing control and a real request and record their results against the current candidate

#### Scenario: Broken setup
- **WHEN** the skill, a required reference, an instruction link or a documented npm entry point is missing or inconsistent
- **THEN** the architecture check fails locally and in pull requests with the affected path and a corrective action
- **AND** the check does not need the development API or access to another repository

### Requirement: Wheel design ownership
The frontend SHALL provide one typed registry of supported wheel designs in the design system. Contributors MUST be able to find a design by name, then locate its full wheel, profile, evolution, preview and supported historical versions together. The registry MUST keep wheel presentation independent of composition ownership, publication identity, authorization and offer order.

#### Scenario: Locate a design
- **WHEN** a contributor opens the registered Citrus design
- **THEN** its entry identifies the wheel renderer, 2D and 3D rendering behavior, pigments, camera settings, assets and examples
- **AND** shared rendering behavior can be referenced by multiple designs without copying the implementation
- **AND** the design owns no competing copy of the active aroma hierarchy

#### Scenario: Register a supported renderer
- **WHEN** a contributor adds a design using an existing rendering contract
- **THEN** the design and its typed registration supply all required view behavior without adding design-name branches to the gallery, administration, common stage or other designs
- **AND** an unregistered reference, duplicate identifier, missing required view or invalid version mapping fails verification with the offending design and view
- **AND** a drawing retained solely to reopen past results never becomes selectable through registration alone

#### Scenario: Separate the contract from rendering
- **WHEN** the dependency verifier checks wheel-related imports and lazy entry points
- **THEN** the pure publication and geometry models remain independent of React, design-system internals, feature state, requests and story fixtures
- **AND** the tasting feature can perform a permitted switch and undo independently of any header element or portal
- **AND** importing the registry metadata alone does not load optional 3D renderers, archived artwork or Storybook examples

### Requirement: Wheel rendering continuity
The frontend SHALL use the same version-aware presentation rules for equivalent wheel data across the catalog, picker, administration, live tasting, owner review and public result. Source moves MUST preserve existing behavior and supported historical versions. Verification MUST detect drift in registration, public entry points, identities and visible output.

#### Scenario: Compare a fixed sample with the same observations
- **WHEN** a preview and a workspace render identical data with the same version, projection, placement, locale and dimensions
- **THEN** they agree on design, group membership, colors, observation positions, initial camera and point identity
- **AND** the preview retains its fixed sample, motion policy and isolation from personal data

#### Scenario: Resolve versions before rendering
- **WHEN** named designs share one composition or two publications share a historical style key
- **THEN** the renderer follows the validated publication and version, independent of the display name and number of aromas
- **AND** unknown or failed renderers retain their existing unavailable or recovery behavior without mutating drafts or waiting for unrelated drawings

#### Scenario: Move a design
- **WHEN** a design changes directory
- **THEN** verification checks exact story, component, route, test and visual reference identities against the reviewed baseline, allowing only explained source path moves
- **AND** public imports, versioned colors, keyboard and touch behavior, profile transitions, point inspection, access decisions, saves and replay remain unchanged
- **AND** a missing study, lost scenario or newly eager rendering dependency fails the corresponding continuity check
