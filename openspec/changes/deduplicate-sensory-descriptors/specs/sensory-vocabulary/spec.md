# Reviewed descriptor identity

## ADDED Requirements

### Requirement: Reproducible cross-collection audit
An authorized operator SHALL be able to inspect a deterministic, read-only inventory of every descriptor, including unplaced, retired and historical-only entries. The audit MUST distinguish reuse of one UUID from possible equivalence of different UUIDs. Matching labels or translations alone MUST NOT change identity.

#### Scenario: Count the reference catalog
- **WHEN** the operator audits the original converted fixture
- **THEN** the report distinguishes 136 TeaWheel and 142 TeaRoom descriptors, 48 shared UUIDs, 230 distinct active IDs and seven historical-only IDs out of 237
- **AND** repeated memberships, differing display labels and named wheel assignments do not inflate the vocabulary count

#### Scenario: Examine potential duplicates
- **WHEN** distinct descriptors match after normalization in any supported language or a reviewer proposes a synonym without a text match
- **THEN** the report gives the stable keys and UUIDs, types, original and contextual labels, relevant family paths, rings, collection and historical use, collision risks and earlier decisions
- **AND** it distinguishes a single ID displayed as Sandal and Sandalwood from separate IDs with matching translations
- **AND** the report contains no owner data, tasting content, tokens or share links

### Requirement: Explicit equivalence decisions
The system SHALL accept only a reviewed decision for an exact inventory and named source identities. The decision MUST identify the reviewer, evidence and outcome. A merge MUST name a surviving descriptor. Keeping meanings separate or deferring review MUST leave both identities usable. Unreviewed entries MUST remain unchanged.

#### Scenario: Keep homonyms separate
- **WHEN** a reviewer distinguishes the fruit Lime from mineral Lime, or defers the Muscat and Nutmeg pair
- **THEN** no alias or shared identity is inferred and both descriptors remain independently selectable where available
- **AND** an unchanged later audit shows the decision and a relevant source change marks it for renewed review

#### Scenario: Reuse an approved meaning
- **WHEN** an operator applies a reviewed, compatible equivalence across two collections
- **THEN** both editable memberships resolve to one surviving meaning, all earlier keys and UUIDs remain traceable and the audit records the reviewer, evidence, before and after identities and outcome
- **AND** an exact retry is a no-op even after the first transaction committed

#### Scenario: Fail closed
- **WHEN** an unreviewed, stale, contradictory, cyclic, type-incompatible, unknown or previously superseded target is submitted or the last write fails
- **THEN** the operation identifies the cause and commits no partial decision, redirect, membership update or publication
- **AND** a dry run reports the same validation outcome and projected impact without writing anything

### Requirement: Prevent recreation of a known identity
All supported vocabulary writers SHALL resolve existing canonical keys and approved aliases consistently across collections. They MUST prevent a second independently selectable record for a known identity, including concurrent creation. They MUST allow distinct reviewed meanings to share display text.

#### Scenario: Resolve an old key
- **WHEN** seeding, import or an administrator's membership edit references an approved earlier key or identity
- **THEN** the operation reuses its survivor or rejects a conflicting request through existing validation
- **AND** a retired identity cannot be silently reactivated or recreated

#### Scenario: An administrator creates an entry without a key
- **WHEN** a new entry exactly matches an explicitly reviewed combination of type, source context and all localized names reserved for an existing identity
- **THEN** the existing validation path prevents a second entry without silently attaching a different meaning
- **AND** a shared display name alone cannot block a different meaning or authorize a merge

#### Scenario: Concurrent creation
- **WHEN** two writers attempt to register the same meaning key at the same time
- **THEN** at most one canonical descriptor is created and neither writer can overwrite unrelated labels
- **AND** a similar spelling without an approved identity match remains eligible for review without an automatic merge
