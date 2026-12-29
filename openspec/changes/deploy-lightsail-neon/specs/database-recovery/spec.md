# Spec Delta

## Purpose

Preserve Tea Taster records independently of the live database and demonstrate that a usable copy can be recovered after failure.

## ADDED Requirements

### Requirement: Independent protected copies
The service SHALL automatically back up the application database daily and before changing an existing production schema. It MUST store verified backups outside the database provider, encrypted in transit and at rest, with a default 30-day retention period.

#### Scenario: Successful backup
- **WHEN** a scheduled or pre-change backup completes
- **THEN** a uniquely identified, readable archive with verified integrity, creation time, source schema version and size is available to authorized recovery operators
- **AND** the backup writer cannot delete prior copies, release software or modify application data
- **AND** no dump, credential or private record reaches logs, reports or CI artifacts

#### Scenario: Expiry
- **WHEN** the retention period passes
- **THEN** expired copies and obsolete versions are removed by the configured policy while retained versions remain recoverable

#### Scenario: Existing data at risk
- **WHEN** the current pre-change backup is missing, incomplete, unverified or belongs to a different database
- **THEN** the release cannot begin the database change and the last verified recovery point is preserved

### Requirement: Backup freshness and alerting
Operators SHALL receive a sanitized alert on backup or restore verification failure, an overdue monthly restore check or absence of a verified backup within 26 hours. Freshness detection MUST operate independently of the scheduled backup run.

#### Scenario: Missed schedule
- **WHEN** the scheduler never starts a backup and the last verified copy exceeds the freshness limit
- **THEN** the independent monitor notifies the authorized destination with the age and a recovery reference

#### Scenario: Invalid archive
- **WHEN** an archive is truncated, corrupt or missing required application tables
- **THEN** the backup is marked failed, the alert reaches the configured destination and the freshness clock is unchanged

### Requirement: Demonstrated recovery
The service SHALL verify a restore before launch and at least monthly thereafter in an empty isolated target. Production recovery MUST preserve the original installation and require explicit authorization before switching data or reopening access.

#### Scenario: Verified drill
- **WHEN** the recovery check restores a trusted copy with fresh restricted credentials
- **THEN** it verifies counts, accounts, tasting history, wheel versions, sharing permissions, sequence-backed writes, effective grants and readiness
- **AND** it records the recovery point, elapsed time and sanitized outcome and removes the isolated copy

#### Scenario: Unsafe recovery
- **WHEN** the destination contains existing application data, validation fails, or the live database has received newer writes
- **THEN** the procedure refuses an in-place replacement and leaves production data intact
- **AND** any later cutover requires reconciliation, a compatible application version and fresh owner authorization

### Requirement: Recovery respects removals
Every pre-launch and scheduled restore drill and every proposed recovery cutover SHALL verify an independent removal watermark and complete, ordered removal records in isolation before accepting restored data. The service MUST invalidate restored sessions and preserve the removal history for every recoverable copy.

#### Scenario: An older backup contains erased data
- **WHEN** a private restore predates an account erasure, permanent tasting removal or grant revocation
- **THEN** reconciliation applies every subsequent removal through the verified watermark and repeating it preserves the same result
- **AND** the erased account, removed history, former links and restored sessions cannot be used while unrelated records remain intact

#### Scenario: Temporary credentials expire during journal delivery
- **WHEN** a managed runtime session expires
- **THEN** the API renews its restricted access before it confirms the next removal
- **AND** a failed renewal or a rejected certificate prevents acknowledgment without losing pending removals
- **AND** the next attempt checks the stored bytes and cannot replace an existing event

#### Scenario: Incomplete reconciliation
- **WHEN** the watermark is unavailable, behind the restored state or inconsistent with a missing, altered or out-of-order event, or session invalidation fails
- **THEN** recovery fails without advancing the verified drill receipt or admitting traffic and the original installation remains intact
