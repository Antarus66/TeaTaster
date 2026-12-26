# Spec Delta

## MODIFIED Requirements

### Requirement: Bounded trash review and confirmed purge
Private trash SHALL list deleted tastings in descending deletion time and descending ID order. Emptying SHALL bind the complete owner-confirmed list to the current entry_version for each ID. Each `POST /api/v2/trash/purges/` SHALL accept 1 to 100 positive integer IDs and their entry_versions, deleting only matching entries still trashed by that owner at execution.

#### Scenario: Invalid batch
- **WHEN** the submitted array is empty, contains invalid IDs or exceeds 100 entries before deduplication
- **THEN** the service responds with 400 before deleting anything

#### Scenario: Large confirmation
- **WHEN** the owner confirms emptying 201 items
- **THEN** the client submits the original ID and version pairs in batches of 100, 100 and 1 under one confirmation
- **AND** each successful batch returns 204 while restored, newly added, already absent and other owners' records remain unaffected

#### Scenario: Interrupted purge
- **WHEN** a batch fails or its outcome is unknown
- **THEN** the client stops further submissions, reports the failure and refreshes the bin before another confirmation
- **AND** retrying a read never issues a deletion and no unconfirmed IDs enter a retry

#### Scenario: Incomplete bin
- **WHEN** any page of the bin fails to load
- **THEN** the owner cannot confirm emptying a partial list and can retry the read

#### Scenario: An entry is restored and trashed again
- **WHEN** a submission contains the earlier version of a currently trashed owner record
- **THEN** the service rejects that entire batch with 409 and preserves the new entry
- **AND** completed earlier batches stay complete and the client reloads before a new confirmation

#### Scenario: Missing evidence or account change
- **WHEN** the server receives IDs without exactly one valid version per distinct ID
- **THEN** it returns 400 and deletes nothing
- **WHEN** the owner changes during traversal or deletion
- **THEN** the browser discards the old results and sends no further batches for that confirmation
