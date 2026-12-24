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
