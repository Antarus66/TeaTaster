# Spec Delta

## ADDED Requirements

### Requirement: Replay after permanent removal
For saves still recorded at upgrade or accepted afterwards, a confirmed owner and draft ID SHALL remain bound to the original submission after purge. Only the minimal identity, comparison evidence and receipt needed to recognize a replay SHALL survive. The service MUST erase the result, observations and grant on purge.

#### Scenario: An acknowledgment was lost before purge
- **WHEN** an owner resends the original payload after permanently removing that tasting
- **THEN** the service returns 200 with the original id and draft_id without creating a tasting, tea or link
- **AND** no link to a removed resource is advertised, detail stays unavailable and the browser clears only the matching pending revision

#### Scenario: Draft ID reuse
- **WHEN** that owner sends different content for a purged draft ID
- **THEN** the result is 409 before new submission validation and nothing is created
- **AND** another owner using the same draft ID is evaluated independently and learns nothing about the first owner

#### Scenario: Purge and retry overlap
- **WHEN** a matching retry races a purge or either operation fails partway through
- **THEN** the owner can still obtain the same receipt and no duplicate tea or tasting exists
- **AND** a failed purge leaves the original trash entry recoverable with no partial deletion record
