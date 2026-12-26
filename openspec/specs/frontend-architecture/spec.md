# frontend-architecture Specification

## Purpose

Give contributors predictable locations for Tea Taster frontend code and enforce those boundaries without losing existing behavior or verification coverage.

## Requirements

### Requirement: Discoverable ownership
The frontend SHALL publish a single architecture guide and enforce the documented source roots, feature names and directory roles. Agent guidance and frontend change plans MUST identify ownership, shared dependencies and verification obligations using that guide.

#### Scenario: New feature work
- **WHEN** a contributor plans a change to history filters
- **THEN** the guidance identifies history as the owner and calls for public interfaces, design-system reuse, colocated coverage and architecture checks
- **AND** the plan identifies any shared work that must precede feature changes

#### Scenario: Application and infrastructure roots
- **WHEN** a contributor checks a tree with application code under `frontend/src/`
- **THEN** the check accepts the documented pages, shell, features, domain, design-system, shared and styles roots
- **AND** it permits project configuration, public assets, tooling, shared scenarios and integration suites outside that tree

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
- **WHEN** a feature, shell or design system component has no dedicated files
- **THEN** the verifier accepts it directly in its parent directory
- **AND** the verifier rejects a directory that contains only the implementation
- **AND** a grouped story elsewhere does not require a separate directory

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
- **WHEN** a page or the application shell composes two features through their public exports and each feature uses its own private code and approved lower layers
- **THEN** verification accepts the imports without making the private code public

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
