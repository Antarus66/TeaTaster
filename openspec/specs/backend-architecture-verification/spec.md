# backend-architecture-verification Specification

## Purpose

Help contributors place backend changes in the correct feature and detect regressions before integration.

## Requirements

### Requirement: Discoverable backend guidance
Contributors SHALL find the same architecture, naming rules, check command and exception policy from both the repository root and the backend directory.

#### Scenario: First change without prior conversation
- **WHEN** a contributor starts at either location with a change to tasting history
- **THEN** the instructions identify the feature, query layer, API boundary and tests
- **AND** they distinguish the target layout from the current layout

#### Scenario: Backend planning and review
- **WHEN** an agent plans or reviews backend work
- **THEN** the instructions require the owner, dependencies, affected contracts and verification evidence
- **AND** the agent records the scope, reason and removal condition for each exception

#### Scenario: Mixed scope
- **WHEN** a change affects the backend and a visible interface
- **THEN** both the backend checks and the existing interface review rules apply

### Requirement: Feature boundaries
The backend check SHALL reject misplaced application modules, forbidden static imports and dependency cycles. Each diagnostic SHALL identify the path, rule and correction. The check SHALL include a line number when the violation has a source line.

#### Scenario: Registration and feature placement
- **WHEN** a contributor adds a feature under `backend/tea/features/` and registers its models at the application root
- **THEN** the placement check accepts the feature and registration
- **WHEN** the contributor adds a new business module directly under `backend/tea/`
- **THEN** the check rejects the module and identifies the feature directory

#### Scenario: Forbidden dependency
- **WHEN** shared code imports a feature or a feature imports another feature's view
- **THEN** the check rejects each import, including relative imports and aliases
- **AND** it distinguishes an allowed import of a public feature interface

#### Scenario: Layer inversion or cycle
- **WHEN** a model imports an API serializer or a service imports a view
- **THEN** the check rejects the dependency
- **WHEN** otherwise valid imports form a cycle across features
- **THEN** the check reports the cycle with its dependency path

### Requirement: Consistent Python style
The backend check SHALL report departures from the configured Python style and formatting rules without rewriting source files. Contributors SHALL find the manual naming and readability checks alongside the automated checks.

#### Scenario: A new file violates the style policy
- **WHEN** a contributor adds an unsorted import, an unused name or a formatting violation
- **THEN** the report distinguishes lint findings from formatting findings
- **AND** the command returns a nonzero status until the contributor corrects the violations

#### Scenario: Existing migration history
- **WHEN** a contributor runs style checks
- **THEN** the checks leave historical migrations intact
- **AND** the exception for historical migrations does not exempt application modules or tests

### Requirement: Temporary allowance for existing findings
The default check SHALL accept only documented legacy findings and report them separately. Strict mode SHALL reject every remaining finding. Neither mode SHALL expand the allowance.

#### Scenario: Unchanged legacy code
- **WHEN** all required checks pass except for exact matches to recorded legacy findings
- **THEN** the default check succeeds and reports those matches
- **AND** strict mode fails and lists the remaining findings

#### Scenario: Replacement or duplicate
- **WHEN** a contributor replaces a known violation with a different one of the same kind or adds another copy
- **THEN** the default check rejects the new occurrence even if the total count stays constant or decreases

#### Scenario: Removal
- **WHEN** a contributor resolves a legacy finding
- **THEN** the check identifies the obsolete allowance for removal
- **AND** a later recurrence fails after removal
- **WHEN** all findings and allowances are absent
- **THEN** both modes enforce the same clean result

### Requirement: Reproducible backend verification
Contributors SHALL have one documented command for architecture, formatting, lint, configuration, migration, test and API checks. The command SHALL report each result and return a nonzero status for any failed or incomplete required check.

#### Scenario: Clean checkout
- **WHEN** a contributor follows the setup instructions from a clean checkout
- **THEN** the command checks the current source against an isolated database without production credentials
- **AND** it leaves the developer's services, databases, source files and reference evidence unchanged

#### Scenario: Missing prerequisite or failed test
- **WHEN** a required tool is unavailable, a check cannot run or a test fails
- **THEN** the report names the affected check and its cause
- **AND** no legacy allowance converts the failure into a pass

### Requirement: Compatibility evidence
The backend check SHALL compare migration and API results with a versioned reference. The report SHALL distinguish source checks, application tests and evidence for individual specification scenarios.

#### Scenario: Contract drift
- **WHEN** a change introduces an unexpected migration or changes an API operation, authentication requirement or schema component
- **THEN** the check fails and identifies the difference
- **AND** it preserves the original reference for review

#### Scenario: Missing behavior evidence
- **WHEN** specification text passes validation but a behavior scenario lacks a test or manual result
- **THEN** the report marks that scenario as unverified
- **AND** the report makes no claim of full application coverage

### Requirement: Mandatory backend design checks
The normal and strict backend checks SHALL enforce the same SOLID, DRY and KISS rules. Both SHALL return a nonzero result for any automated violation or incomplete required check. The report SHALL distinguish automated findings from design questions that require review.

#### Scenario: A check detects a violation
- **WHEN** a contributor runs either command on a backend with a prohibited dependency, duplicate implementation or excessive complexity
- **THEN** the command fails and identifies each location, rule and actionable correction in a stable order
- **AND** repeating the check leaves sources, references and allowances unchanged

#### Scenario: Incomplete execution
- **WHEN** a required stage is absent, repeated, blocked or fails to read an expected source root
- **THEN** both commands reject the run and identify the gap
- **AND** the report distinguishes a tool or input failure from a finding in source code

#### Scenario: New and historical files
- **WHEN** a contributor adds a Python module before staging it in version control
- **THEN** the same source checks cover it as a tracked module of the same role
- **AND** historical migrations remain subject to the existing compatibility checks and retain their original bytes

### Requirement: Responsibility and dependency boundaries
The backend check SHALL enforce documented directions between features and layers, including acyclic violations. It SHALL keep transport handling out of business rules, read operations independent of write workflows, and shared technical code independent of application features.

#### Scenario: One-way violation
- **WHEN** a query imports a write service or a feature imports an unrelated feature outside its approved dependencies
- **THEN** verification fails even if the dependency creates no cycle

#### Scenario: Transport and persistence in the wrong layer
- **WHEN** a validator imports an HTTP response or a snapshot reader imports a database model
- **THEN** verification identifies the misplaced dependency, including a relative, local or aliased import

#### Scenario: Legal access to a feature
- **WHEN** sharing consumes the approved tasting read interface and trash calls sharing to revoke a grant
- **THEN** verification accepts these dependencies
- **AND** it rejects the reverse dependency from core tastings and access through another feature's private helpers

#### Scenario: Shared technical code
- **WHEN** a contributor introduces a shared helper with only one production feature consumer
- **THEN** verification flags the missing second consumer and identifies the owning feature when available
- **AND** test imports alone cannot establish production reuse

### Requirement: Stable extension and substitution contracts
The backend check SHALL verify supported provider configurations and interchangeable adapters against their common caller contracts. A new implementation SHALL preserve accepted inputs, failures, outputs and side effects within the documented environment.

#### Scenario: Provider configuration drifts
- **WHEN** the installed providers, credential requirements, login choices or callback routes disagree with the supported provider inventory
- **THEN** verification fails and identifies the inconsistent surface without disclosing any credential

#### Scenario: Callback substitution
- **WHEN** the configured provider starts a login and exchanges the authorization code in a supported environment
- **THEN** verification compares the callback URI at both steps with the expected destination for that provider and host
- **AND** an unexpected redirect, login on failure, identity change or broader local exception fails verification

#### Scenario: Isolated production configuration
- **WHEN** production settings are evaluated with synthetic inputs for each supported job
- **THEN** verification rejects changes to the previously loaded base configuration or differences in effective job settings, validation order or credential scope

### Requirement: Narrow consumer interfaces
Verification SHALL protect each consumer's allowed fields, operations and error precedence independently. Changing a write validator SHALL NOT silently change private or public output or expand the set of writable fields.

#### Scenario: Input and output isolation
- **WHEN** an observation output depends on submission-only validation or a metadata correction accepts immutable observations
- **THEN** verification reports the coupled responsibilities or contract difference
- **AND** sharing field definitions without inheriting input-only rules remains valid

#### Scenario: Privacy and representation
- **WHEN** private and public results are read for tracked and untracked sessions with and without consent
- **THEN** verification checks exact field sets, values, order within lists, omitted keys and explicit nulls
- **AND** a private identifier, unconsented note or altered saved observation in a public response fails verification

#### Scenario: Rejected operations keep their precedence
- **WHEN** a foreign owner submits malformed correction data, a stale grant receives invalid consent or a retry changes an existing draft
- **THEN** verification requires the original access or conflict outcome before later validation and unchanged persisted state

### Requirement: Duplicate logic and unnecessary complexity
Verification SHALL detect repeated substantial implementations and functions exceeding the documented complexity limits in the backend and its verification tools. Review SHALL identify shared decisions expressed in different forms and distinguish independent contracts that happen to look alike.

#### Scenario: Exact duplicate
- **WHEN** a substantial executable function body is copied under another name or reformatted in a second location
- **THEN** the check identifies the related locations and rejects the copy
- **AND** moving a single implementation without retaining the original passes the duplication check

#### Scenario: Similar declarations with distinct meanings
- **WHEN** two short administrative permission hooks return the same boolean or unrelated limits share a numeric value
- **THEN** the duplication check accepts those similarities
- **AND** no common business policy is inferred solely from equal values

#### Scenario: Complexity boundary
- **WHEN** a function is exactly at a documented maximum and another exceeds it by one
- **THEN** the check accepts the first and identifies the second with the observed value and the limit
- **AND** an over-limit function in the verifier itself fails the same check

#### Scenario: Multiple owners for one decision
- **WHEN** two implementations of a provider selection, sharing revision or equivalent business decision can drift independently
- **THEN** the automated policy check or documented design review identifies the competing owners
- **AND** acceptance requires one authoritative rule with tests for every affected caller

### Requirement: Regression test retention
The backend check SHALL protect the original test identities and the additional approved application and harness tests. It SHALL report missing, skipped, failing or duplicate tests independently of the total test count and preserve the original compatibility references.

#### Scenario: Equal-count replacement
- **WHEN** a protected test disappears and an unrelated passing test takes its place
- **THEN** verification fails and identifies the missing test even if the total increases

#### Scenario: Additional checks remain mandatory
- **WHEN** all original tests pass but a later protected query, privacy or harness regression test is absent, skipped or repeated
- **THEN** verification fails for the affected suite

#### Scenario: Reviewed relocation
- **WHEN** a protected test moves with a reviewed one-to-one mapping and its assertions are preserved
- **THEN** verification accepts exactly one execution at the new location
- **AND** an ambiguous mapping, retained old execution or unreviewed removal fails verification

### Requirement: Bounded tasting result loading
Verification SHALL reject growth in result read queries as saved infusion counts increase for owner detail, public detail and rating-only corrections. It SHALL check updated output while preserving authorization, atomicity and the original observations.

#### Scenario: One through twenty groups
- **WHEN** the same owner changes only the rating on otherwise equivalent tastings with one, five and twenty groups
- **THEN** verification requires a constant number of read queries within the documented budget and a response equal to a fresh owner read
- **AND** it detects a separate pick lookup for each group

#### Scenario: Private and shared reads
- **WHEN** the same result is loaded through an authorized owner request and an active public link
- **THEN** each read meets its query budget independently and rendering the loaded result performs no additional reads
- **AND** the existing differences in access and visible fields remain intact

#### Scenario: Rollback during a correction
- **WHEN** an invalid later measurement follows a valid edit in the same request
- **THEN** the check requires the original error and no partial change to any group, rating, notes or sharing state

### Requirement: Design review and compatibility evidence
Backend acceptance SHALL require a recorded review of single responsibility, open/closed behavior, substitution, interface segregation, dependency inversion, duplication and simplicity. Each confirmed violation SHALL have a verified resolution. Reviewers SHALL be able to distinguish preserved behavior from specification compliance and identify gaps.

#### Scenario: Review requires judgment
- **WHEN** automated checks pass but a feature has an unresolved design finding or lacks an assessment of an applicable principle
- **THEN** the review identifies the owner, evidence and outstanding work and blocks acceptance
- **AND** automatic results make no claim that judgment-based checks passed

#### Scenario: Intentional difference
- **WHEN** two similar operations must preserve distinct access, locking or privacy rules
- **THEN** the review records the distinct contracts and their tests
- **AND** any exception records owner, scope, reason, evidence and removal condition without exempting an automated failure

#### Scenario: Preserved behavior on existing installations
- **WHEN** verification compares fresh data, populated data and data written by the candidate
- **THEN** it requires equivalent application behavior, including access, retries, concurrent outcomes, rollback and the original client's use of signed state
- **AND** an incompatible read, unexpected migration, changed contract or missing required comparison blocks acceptance

#### Scenario: Existing specification discrepancy
- **WHEN** a scenario already fails on the unmodified baseline
- **THEN** the review records its reproduction and comparison separately from new regressions
- **AND** the original requirement, test expectation and application behavior remain intact

### Requirement: Reviewed API changes and regression coverage
Verification MUST preserve the original API evidence and compare each candidate with the reviewed differences for each supported version. It SHALL detect unexpected changes to routes, methods, schema, status, headers, body, data effects and access. An operation count alone SHALL never establish coverage.

#### Scenario: An intentional correction
- **WHEN** a reviewed API correction changes an old response or deliberately rejects a formerly accepted write
- **THEN** the original behavior remains reproducible, the new expectation is independently specified and the candidate proves both the corrected behavior and preservation of unaffected cases
- **AND** an unexplained difference, obsolete exception or missing case blocks acceptance

#### Scenario: New regression cases
- **WHEN** the candidate is checked against delayed saves, stale purge confirmations, stale sharing, repeated archives, identity reads, creation locations, method metadata and schema errors
- **THEN** each case has observed evidence and an independent failure control
- **AND** missing, skipped or duplicate required checks fail even when total test counts increase

#### Scenario: Installed data and rollback
- **WHEN** an upgrade or reversal is rehearsed against populated disposable installations
- **THEN** the evidence distinguishes compatible reads and writes from deliberately refused legacy requests, verifies original and newly written data and prevents a fallback that can bypass purge or grant safeguards

#### Scenario: An accepted gap becomes a documented failure
- **WHEN** a changed draft produces a 409 problem or a stale grant change produces a 412 problem
- **THEN** the matching contract checks the real error body and rejects an invalid detail, and the caller still receives the original failed HTTP status
- **AND** the stale v1 revision 409 remains a historical check in the protected overlap fixture. It cannot authorize a legacy operation or validator in the active release
- **AND** an obsolete gap allowance, missing validator execution or skipped case fails verification

#### Scenario: The source and generated outputs disagree
- **WHEN** the served schema, generated types or runtime validators disagree with the candidate used by a feature
- **THEN** the feature remains incomplete even if a different local checkout passes, the discrepancy is explained by an uncommitted serializer or the consumer still typechecks
- **AND** a runtime change with identical schema bytes still requires new real endpoint evidence
