# Spec Delta

## ADDED Requirements

### Requirement: Stable archive transitions
A tea SHALL retain the timestamp of its first transition into the current archived state. Repeating the current archive value MUST preserve that timestamp or the active null value. A later archive after restoration SHALL receive a fresh timestamp.

#### Scenario: An archive is retried
- **WHEN** a member repeats archive=true on an archived tea or two archive requests overlap
- **THEN** the successful responses agree on archived_at and the stored timestamp stays unchanged
- **AND** an independently supplied valid field correction still takes effect without losing omitted fields

#### Scenario: Correction races archival
- **WHEN** a member edits the producer while another request archives the same tea
- **THEN** both successful changes persist, the untouched harvest year is retained and history and shared results use the corrected producer
- **AND** new saves continue to require an active tea of that owner

#### Scenario: Restore more than once
- **WHEN** the owner restores an archived tea twice
- **THEN** archived_at remains null and a subsequent archive records the new transition time
