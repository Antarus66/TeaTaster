# Spec Delta

## Purpose

Protects a free public launch by requiring current evidence for the actual host, deployed revision and recovery target.

## ADDED Requirements

### Requirement: Candidate-specific release decision
The release check SHALL keep public access closed when any required outcome lacks current evidence. It MUST distinguish local checks, observations from production with public access closed and release authorization.

#### Scenario: Local results only
- **WHEN** simulations, unit tests and local browser journeys all pass
- **THEN** the operator still sees pending production hostname, provider, staff MFA, recovery and alert evidence

#### Scenario: Drift or missing evidence
- **WHEN** a candidate image, configuration, policy, document digest or host differs from its verified values
- **THEN** the release decision fails with a redacted explanation and identifies checks to repeat

#### Scenario: Conditional controls
- **WHEN** a conditional duty has no recorded applicability decision or a required condition lacks proof
- **THEN** the checker reports an unresolved condition and keeps access closed
- **AND** a justified inapplicable item creates no optional feature requirement

#### Scenario: Verified production candidate
- **WHEN** a matching candidate passes all local checks and checks on the production candidate
- **THEN** the release report identifies the revision, approval state, gate, evidence and rollback target
- **AND** a successful report alone cannot authorize deployment or open access

#### Scenario: Incomplete product contract
- **WHEN** a launch candidate omits an approved v2 operation, accepts a retired product method or lacks current evidence for a changed variant
- **THEN** the launch report identifies the affected operation and blocks public release even if deployment health is green

### Requirement: Production security and recovery
The candidate SHALL protect private data, reject unsafe traffic, signal actionable security and availability incidents and support verified rollback and recovery.

#### Scenario: Negative checks
- **WHEN** a reviewer exercises unauthorized, cross-account, cross-origin and excessive requests against the production candidate with public access closed using controlled test accounts
- **THEN** permissions, throttling, secure transport, headers, database roles, logging and administrator access meet the release criteria
- **AND** production debugging and schema browsing remain inaccessible

#### Scenario: Unhealthy or stale service
- **WHEN** the controlled test loses readiness or an expected backup or alert receipt is missing
- **THEN** the check fails and verifies the appropriate security or availability alert without exposing personal data

#### Scenario: Rollback drill
- **WHEN** a candidate fails after migration or a recovery drill uses an older database copy
- **THEN** a compatible known-good target can be verified in isolation without overwriting live data
- **AND** reconciliation, health checks and explicit authorization precede any reopening
