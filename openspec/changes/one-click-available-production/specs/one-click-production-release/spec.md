# Spec Delta

## MODIFIED Requirements

### Requirement: Owner dispatch authorizes conditional publication

A fresh manual `Deploy production` run from the repository owner on protected main SHALL authorize private preparation and conditional publication of the exact dispatch revision. Release SHALL require the production release switch, trusted workflow pins, CI and unexpired artifacts for that revision, and all existing production checks.

#### Scenario: Main is ready to release
- **WHEN** the owner runs the default release operation on main and the required CI, private evidence, recovery and admission checks pass
- **THEN** the run SHALL prepare that build privately and publish the same verified candidate without another owner decision or release run
- **AND** public access SHALL remain conditional on a successful public smoke check

#### Scenario: A check is missing or fails
- **WHEN** required evidence is absent, stale, failed, or for another candidate
- **THEN** the run SHALL stop or wait within a bounded window without admitting the candidate to ordinary public access
- **AND** the last verified release SHALL remain available when its continued operation is safe

#### Scenario: Run or candidate is untrusted
- **WHEN** a caller uses a rerun, a different revision or candidate, or an unauthorized actor or branch
- **THEN** the controller SHALL reject the request before modifying production

#### Scenario: Recovery or rollback is needed
- **WHEN** a run requires independent recovery evidence or fails during deployment
- **THEN** the existing recovery and rollback checks SHALL still apply
- **AND** a later manual recovery or rollback SHALL retain its own scope and explicit operation

## ADDED Requirements

### Requirement: Compatible releases preserve service availability

The system SHALL keep the verified production release serving during preparation and private verification of a compatible candidate and SHALL promote only the verified candidate after required checks pass.

#### Scenario: Candidate preparation and promotion
- **WHEN** a compatible release is prepared and its checks succeed
- **THEN** users SHALL continue to reach the existing release during preparation
- **AND** promotion SHALL preserve in-flight requests and sessions within tested provider limits
- **AND** the run SHALL verify the serving revision after promotion

#### Scenario: Incompatible migration or uncertain state
- **WHEN** compatibility, recovery, isolation, or safe traffic switching cannot be established
- **THEN** the run SHALL stop before promotion and report the blocking evidence
- **AND** it SHALL preserve the verified release where safe without automatically scheduling downtime

#### Scenario: Candidate fails after traffic changes
- **WHEN** a candidate fails the post-promotion checks or its state becomes uncertain
- **THEN** the system SHALL follow the verified recovery or rollback procedure without overwriting newer writes
- **AND** it SHALL report whether the prior version is serving or manual reconciliation is required

### Requirement: Release evidence remains independently verifiable

The system SHALL obtain fresh, independently verified evidence bound to each candidate and its protected configuration without requiring an additional owner release action.

#### Scenario: A new main revision is selected
- **WHEN** the owner starts a release for a new eligible main revision
- **THEN** the system SHALL refresh and validate the required evidence and bindings for that exact revision before promotion

#### Scenario: Evidence automation cannot prove safety
- **WHEN** a required evidence source, permission, recovery check, or independent observation is unavailable or stale
- **THEN** the run SHALL fail or wait within a bounded period and report the missing check
- **AND** it SHALL NOT manufacture or reuse unrelated evidence
