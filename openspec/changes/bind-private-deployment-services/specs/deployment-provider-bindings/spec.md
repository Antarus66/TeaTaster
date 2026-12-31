# Spec Delta

## Purpose

Ensure TeaWheel can distinguish verified production access from an incomplete or misdirected provider configuration before trusting a deployment.

## ADDED Requirements

### Requirement: Workload identity separation
Each protected workflow SHALL obtain only the authority for its reviewed repository, branch, environment, workflow and target.

#### Scenario: Matching release identity
- **WHEN** a verified preparation or admission job requests temporary access
- **THEN** it can invoke only its own pinned controller version and cannot read secrets, write evidence or change traffic directly

#### Scenario: Trust mismatch
- **WHEN** the issuer, audience, owner, repository, branch, workflow or environment differs from the approved identity
- **THEN** access is denied before any privileged operation

#### Scenario: Journal identity rotation
- **WHEN** the operator replaces the certificate for the application journal
- **THEN** the new identity can read and conditionally create only removal events
- **AND** the previous identity cannot start another session after revocation
- **AND** failure to verify the identity, its isolation or its expiry prevents activation

### Requirement: Database credential isolation
The service SHALL bind database access to a verified endpoint and distinct setup, migration, runtime and backup privileges without revealing credentials in operational output.

#### Scenario: Restricted clients
- **WHEN** runtime and backup clients connect to the reviewed database
- **THEN** runtime can perform application writes without schema authority and backup can read required records without modifying them or assuming another role

#### Scenario: Credential access reviewed
- **WHEN** a release needs production credentials
- **THEN** the controller requires the digest of the protected credential access review
- **AND** the review identifies who can read credentials through provider service descriptions or deployment history and verifies redaction of logs and workflow output

#### Scenario: Failed credential check
- **WHEN** endpoint verification fails or a credential marker appears in an unintended output or history
- **THEN** credential activation stops and the operator receives a redacted failure

### Requirement: Recovery evidence provenance
Recovery SHALL distinguish archive creation, isolated restoration and independent monitoring by identity and by the database and archive version observed.

#### Scenario: Successful drill
- **WHEN** an isolated reader restores a verified archive and reconciles all subsequent removals through the independently verified journal head
- **THEN** it can attest to that version without source database credentials or permission to replace the archive

#### Scenario: Missing recovery evidence
- **WHEN** a journal gap prevents reconciliation or a scheduled run fails to produce a fresh valid receipt
- **THEN** the affected recovery check fails and an independent monitor alerts the operator even if the workflow never starts

### Requirement: Independent controller verification
The controller SHALL verify the requested revision, caller, provider targets, effective protections and evidence against trusted observations outside the candidate.

#### Scenario: Untrusted or incomplete state
- **WHEN** an observation is stale, a controller version differs, or the release lock cannot be read
- **THEN** the controller blocks the operation without creating replacement state or authorizing access

#### Scenario: Successful setup
- **WHEN** isolated checks pass against reviewed bindings
- **THEN** the result records the verified scope and outstanding live checks without dispatching a release, running production migrations or admitting traffic
