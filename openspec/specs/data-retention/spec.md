# data-retention Specification

## Purpose

Limits stored data lifetimes and prevents recovery procedures from reviving erased accounts, records or public links.

## Requirements

### Requirement: Fixed retention schedule
The service SHALL enforce documented fixed periods. Operational settings and account preferences MUST NOT change the periods.

#### Scenario: Eligible trash
- **WHEN** a scheduled run reaches a tasting that has continuously remained in trash for 30 days and any initial grace period has elapsed
- **THEN** the job permanently removes the eligible record and its dependent observations
- **AND** it preserves active records, restored or newly trashed entries, personal teas and the shared catalog

#### Scenario: Existing trash at rollout
- **WHEN** a record was already in trash when the policy first took effect
- **THEN** the service allows a full 30 days from that effective date before automatic expiry
- **AND** an owner can still confirm permanent removal sooner

#### Scenario: Interrupted cleanup
- **WHEN** a job stops between batches or two workers overlap
- **THEN** the next run safely resumes without double deletion or resurrection through a delayed save retry

#### Scenario: Other stored records
- **WHEN** the retention check examines expired sessions, application logs, security event records and database copies
- **THEN** expired sessions stop authenticating immediately and scheduled cleanup removes stale entries
- **AND** ordinary application logs, where present, expire after 30 days, security events after 90 days and backups after 30 days

#### Scenario: Existing browser behavior
- **WHEN** a browser recovers drafts after 30 days since their last persisted edits
- **THEN** ordinary expired drafts are cleared and unconfirmed saves remain available for retry
- **AND** opening a draft alone does not reset its age

#### Scenario: A save is retried after expiry
- **WHEN** the same owner resubmits an expired tasting with its original draft ID and payload
- **THEN** the service returns the original receipt with 200 and no Location without recreating the tasting
- **AND** changed content for the same draft returns 409

### Requirement: Data inventory and safe recovery
The service SHALL document data locations and retention triggers. A restored instance MUST remain isolated until it reconciles erasures and invalidated grants.

#### Scenario: Earlier recovery point
- **WHEN** a backup predates an account erasure, permanent purge or revoked link
- **THEN** reconciliation removes the affected data or denies access before reopening
- **AND** stale sessions and grants cannot regain validity

#### Scenario: Unknown recovery state
- **WHEN** the recovery evidence is incomplete or a retained backup exceeds its deadline
- **THEN** the candidate remains closed until the operator verifies remediation
- **AND** diagnostics identify the failed check without personal payloads
