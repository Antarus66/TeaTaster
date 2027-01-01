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
- **AND** failure before maintenance SHALL preserve the existing traffic state

#### Scenario: Run or candidate is untrusted
- **WHEN** a caller uses a rerun, a different revision or candidate, or an unauthorized actor or branch
- **THEN** the controller SHALL reject the request before modifying production

#### Scenario: Recovery or rollback is needed
- **WHEN** a run requires independent recovery evidence or fails during deployment
- **THEN** the existing recovery and rollback checks SHALL still apply
- **AND** a later manual recovery or rollback SHALL retain its own scope and explicit operation

## ADDED Requirements

### Requirement: Prepare before single-service maintenance

The system SHALL keep the current service available through preflight and image registration. It SHALL replace the deployment on the same service under a closed gate and report workflow duration and observed downtime separately.

#### Scenario: Candidate preparation and promotion
- **WHEN** a compatible release is prepared and its checks succeed
- **THEN** users SHALL reach the current release until maintenance starts
- **AND** the system SHALL verify closure, drain, current recovery, schema compatibility and private readiness before opening for smoke checks
- **AND** the run SHALL verify the serving revision after promotion

#### Scenario: Independently proven empty installation
- **WHEN** a closed installation without a candidate has independently verified empty database evidence
- **THEN** preparation SHALL keep traffic closed after the initial migration and report pending recovery
- **AND** first admission SHALL require an independent backup, journal head, restore drill and monitor verification for that installation and an explicit candidate-specific decision
- **AND** an open site with a closed ledger SHALL block preparation before maintenance

#### Scenario: An existing public installation was deployed manually
- **WHEN** an independent operator verifies the original untouched ledger, idle coordination, open edge, exact running service, database and archived image identities
- **THEN** setup MAY record that manual baseline once with a conditional write preserving the original ledger version
- **AND** only a fresh owner release preparation SHALL accept that baseline after matching live readbacks and recovery checks
- **AND** the manual record SHALL NOT count as an admitted candidate, an empty installation, a rollback target or proof of recovery

#### Scenario: Incompatible migration or uncertain state
- **WHEN** compatibility, recovery, isolation, or safe traffic switching cannot be established
- **THEN** the run SHALL stop before promotion and report the blocking evidence
- **AND** preflight failure SHALL leave traffic unchanged while failure after closure SHALL keep access restricted until verified recovery or admission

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

### Requirement: Compatible releases reuse existing infrastructure

The default release SHALL deploy reviewed compatible images on the existing service using protected hosted jobs without requiring per-operation functions, an EC2 worker fleet, a database owner credential or a second dispatch.

#### Scenario: An ordinary application update
- **WHEN** the current configuration, previous release, database compatibility and recovery checks are verified
- **THEN** the workflow SHALL reuse the same service and credentials, change only image references and deployment identity, and verify the resulting revision
- **AND** preparation and admission SHALL retain separate authority

#### Scenario: Maintenance is required
- **WHEN** the update requires schema, seed, dependency or operational configuration changes outside the compatible path
- **THEN** the workflow SHALL stop before traffic closure and identify the separate maintenance procedure
