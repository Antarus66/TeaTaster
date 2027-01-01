# Canonical membership and publication continuity

## ADDED Requirements

### Requirement: Preserve selections during descriptor reconciliation
A reviewed merge SHALL unify editable descriptor references across collections while preserving the original identity presented by each existing occurrence. Publication MUST preserve the correct local wording, placement, order, colors, rings and design overrides. Historical publications, drafts, saved observations and receipts MUST remain unchanged.

#### Scenario: Equivalent meanings with different captions
- **WHEN** two descriptors in different collections are confirmed equivalent and their memberships are reconciled
- **THEN** each existing occurrence retains its selection UUID and rendered labels in all three languages, even on an otherwise unchanged republication
- **AND** a genuinely new membership uses the survivor identity and cannot introduce another occurrence of that canonical meaning in the same published collection
- **AND** applying the decision itself issues no new wheel or collection revision

#### Scenario: Protect historical observations
- **WHEN** a draft or result references an earlier identity after its descriptor becomes an alias
- **THEN** eligibility and intensity still depend on that exact ID in the pinned publication, including after a rename, retirement or wheel reassignment
- **AND** matching replay, conflict handling, filtering, portable export and private and public reads preserve original IDs, measurements, labels and access boundaries
- **AND** a canonical ID absent from the pinned publication cannot substitute for a submitted choice

#### Scenario: Detect incompatible combinations
- **WHEN** a proposed merge would duplicate a meaning in a placement, editable collection or restorable branch, or collapse distinct selections in a historical publication or tasting
- **THEN** the affected decision set is blocked and the operator receives a conflict report without private tasting data
- **AND** no member, observation, label or intensity is silently discarded, combined or counted twice

#### Scenario: Preserve switch and access rules
- **WHEN** a taster changes wheels between publications with different selections
- **THEN** the existing exact-ID intersection and strength eligibility rules still apply
- **AND** no alias grants access to an unavailable publication or reveals private vocabulary metadata in a public result
