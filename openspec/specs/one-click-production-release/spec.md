# one-click-production-release Specification

## Purpose

Release the protected main build through one owner-initiated run while retaining production verification and admission controls.

## Requirements

### Requirement: Owner dispatch authorizes conditional publication

A fresh manual `Deploy production` run from the repository owner on protected main SHALL authorize private preparation and conditional publication of the exact dispatch revision. Release SHALL require the production release switch, trusted workflow pins, CI and unexpired artifacts for that revision, and the compatible release checks below.

#### Scenario: Main is ready to release
- **WHEN** the owner runs the default release operation on main and the required CI, private evidence, coordination and admission checks pass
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

### Requirement: Prepare before single-service maintenance

The system SHALL keep the current service available through preflight and image registration. It SHALL replace the deployment on the same service under a closed gate and report workflow duration and observed downtime separately.

#### Scenario: Candidate preparation and promotion
- **WHEN** a compatible release is prepared and its checks succeed
- **THEN** users SHALL reach the current release until maintenance starts
- **AND** the system SHALL verify closure, traffic denial, exclusive access, schema compatibility and private readiness before opening for smoke checks
- **AND** the run SHALL verify the serving revision after promotion

#### Scenario: Independently proven empty installation
- **WHEN** a closed installation without a candidate has independently verified empty database evidence
- **THEN** preparation SHALL keep traffic closed after the initial migration and report pending recovery
- **AND** first admission SHALL require an independent backup, journal head, restore drill and monitor verification for that installation and an explicit candidate-specific decision
- **AND** an open site with a closed ledger SHALL block preparation before maintenance

#### Scenario: An existing public installation was deployed manually
- **WHEN** an independent operator verifies the original untouched ledger, idle coordination, open edge, exact running service, database and archived image identities
- **THEN** setup MAY record that manual baseline once with a conditional write preserving the original ledger version
- **AND** only a fresh owner release preparation SHALL accept that baseline after matching live readbacks and compatibility checks
- **AND** the manual record SHALL NOT count as an admitted candidate, an empty installation, a general rollback target or proof of recovery

#### Scenario: Incompatible migration or uncertain state
- **WHEN** compatibility, rollback readiness, isolation, or safe traffic switching cannot be established
- **THEN** the run SHALL stop before promotion and report the blocking evidence
- **AND** preflight failure SHALL leave traffic unchanged while failure after closure SHALL keep access restricted until verified recovery or admission

#### Scenario: Candidate fails after traffic changes
- **WHEN** a candidate fails the post-promotion checks or its state becomes uncertain
- **THEN** the system SHALL follow the verified recovery or rollback procedure without overwriting newer writes
- **AND** it SHALL report whether the prior version is serving or manual reconciliation is required

### Requirement: Automatic release checks

A compatible update SHALL check the protected CI build, exclusive release access, exact service configuration and registered images. The release SHALL test the homepage and guest API privately and publicly and verify direct origin denial. Full launch certification, provider account tests and load tests SHALL remain separate from this path.

#### Scenario: Database recovery is independent
- **WHEN** a compatible image update or its rollback runs
- **THEN** it SHALL proceed independently of backup age, restore test age and monitor status
- **AND** it SHALL exclude concurrent backup and restore operations and leave database recovery to the separate procedure

#### Scenario: An image update fails
- **WHEN** a replacement or smoke check fails under the release lock
- **THEN** the workflow SHALL restore the exact previous images if the failed version is active and the gate is closed
- **AND** it SHALL check the previous deployment and both access paths before reopening traffic
- **AND** it SHALL retain the lock on uncertainty and never restore a database over newer writes

### Requirement: Compatible releases reuse existing infrastructure

The default release SHALL deploy reviewed compatible images on the existing service using protected hosted jobs without requiring per-operation functions, an EC2 worker fleet, a database owner credential or a second dispatch.

First SES activation MAY add only the seven API mail settings. Preparation SHALL verify the pinned baseline, protected files and reversible settings before downtime and use temporary access to SMTP password version 1.

#### Scenario: An ordinary application update
- **WHEN** the current configuration, previous release, database compatibility and exclusive release access are verified
- **THEN** the workflow SHALL reuse the same service and credentials, change only image references and deployment identity, and verify the resulting revision
- **AND** preparation and admission SHALL retain separate authority

#### Scenario: Maintenance is required
- **WHEN** the update requires schema, seed, dependency or operational configuration changes outside the compatible path
- **THEN** the workflow SHALL stop before traffic closure and identify the separate maintenance procedure

### Requirement: Check maintenance at replacement boundaries

For each routine single-service image replacement, including a rollback that replaces images, the workflow SHALL verify the same closed gate, deployment identity, gate revision and public denial immediately before the write and after confirming the expected active service configuration. The workflow SHALL retain independent closure, recovery, private validation and reopening checks.

#### Scenario: Lightsail takes several polls

- **WHEN** a forward or rollback write succeeds and the expected service eventually becomes active
- **THEN** the workflow performs one full check at each boundary regardless of poll count
- **AND** each pending poll checks service progress, ownership, expiry and conflicting operations without a CloudFront inspection or public request

#### Scenario: Uncertain result

- **WHEN** a boundary check fails, ownership changes, the deadline expires or the service state is unexpected
- **THEN** the workflow stops normal progression without reopening traffic or repeating an uncertain write
- **AND** recovery must independently establish ownership, gate state and the actual live version before further mutation

### Requirement: Explain planned maintenance to visitors

While admission deliberately denies public access for a release, the edge SHALL serve an accessible, self-contained Tea Wheel page to visitors requesting public HTML documents. It SHALL return HTTP 503 with private, no-store, no-referrer and noindex protections.

#### Scenario: Visitor opens the site while containers are unavailable

- **WHEN** a visitor requests a public page during valid closure or private testing
- **THEN** the visitor sees the steaming cup, update explanation, an estimate of about ten minutes and a keyboard-accessible retry control without contacting the application
- **AND** English, Ukrainian and Czech layouts work on phones and desktops with English fallback

#### Scenario: Visitor tries again

- **WHEN** the visitor activates Try again
- **THEN** a fresh public homepage request shows a still-updating message if maintenance continues or loads the site if open
- **AND** the page never polls automatically or promises a fixed completion time

#### Scenario: Other requests and failures

- **WHEN** a machine probe, API request, HEAD, non-document request, staff request or authorized private test reaches the edge
- **THEN** existing status, body and access rules remain in effect
- **AND** invalid or unreadable admission data still fails closed without a planned maintenance message
