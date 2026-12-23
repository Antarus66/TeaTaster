# Spec Delta

## ADDED Requirements

### Requirement: Bounded trash review and confirmed purge
Private trash SHALL list deleted tastings in descending deletion time and descending ID order. Emptying SHALL use only the IDs in the complete list confirmed by the owner. Each `POST /api/v1/trash/empty/` SHALL accept 1 to 100 positive integer IDs and delete only matching records still trashed by that owner at execution.

#### Scenario: Invalid batch
- **WHEN** the submitted array is empty, contains invalid IDs or exceeds 100 entries before deduplication
- **THEN** the service responds with 400 before deleting anything

#### Scenario: Large confirmation
- **WHEN** the owner confirms emptying 201 items
- **THEN** the client submits the confirmed IDs in three bounded batches under one confirmation
- **AND** each successful batch returns 204 while restored, newly added, already absent and other owners' records remain unaffected

#### Scenario: Interrupted purge
- **WHEN** a batch fails or its outcome is unknown
- **THEN** the client stops further submissions, reports the failure and refreshes the bin before another confirmation
- **AND** retrying a read never issues a deletion and no unconfirmed IDs enter a retry

#### Scenario: Incomplete bin
- **WHEN** any page of the bin fails to load
- **THEN** the owner cannot confirm emptying a partial list and can retry the read
