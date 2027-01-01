# Independent collection structures

## ADDED Requirements

### Requirement: Collection-specific family placement
Each collection SHALL own its hierarchy. A family MAY occur in both collections but MUST occupy at most one placement in each. Parent, sibling position, ring and family color SHALL belong to the placement. Each ordered membership MUST connect a placement with a descriptor and preserve any local display values.

#### Scenario: Reuse the same family
- **WHEN** a family appears under different parents in TeaWheel and TeaRoom with different order, colors, labels or descriptor sets
- **THEN** each collection resolves its own structure and reuses the same family identity
- **AND** moving a member in one placement leaves the other placement and its order unchanged

#### Scenario: Validate a tree
- **WHEN** an edit introduces a foreign parent, a cycle, a repeated family, duplicate membership or conflicting sibling positions including at the root
- **THEN** the invalid structure cannot be committed
- **AND** publication also rejects unreachable entries, empty published branches, repeated selectable identities anywhere in the tree and shapes unsupported by a bound design

#### Scenario: Replace a member
- **WHEN** an editor substitutes a different descriptor in a placement
- **THEN** display overrides bound to the previous descriptor cannot transfer to its replacement
- **AND** an earlier publication still displays the original descriptor and overrides

### Requirement: Isolated edits and publication
A collection edit SHALL change only the targeted editable structure. Reference edits MUST publish TeaRoom atomically to its current consumers. TeaWheel membership changes MUST take effect only on explicit publication. Existing administration permissions, revision checks, design compatibility and historical lookup SHALL remain in force.

#### Scenario: Edit the reference structure
- **WHEN** a reference branch containing a shared descriptor is moved, retired or restored
- **THEN** TeaRoom reflects the edit for all bound wheels including hidden ones, with independently retired members still hidden
- **AND** TeaWheel keeps its own links and current revision and the reference editor continues to work even with no bound wheel

#### Scenario: Publish an edited collection
- **WHEN** an authorized administrator explicitly publishes valid TeaWheel changes
- **THEN** all bound wheels share the same new collection revision, preserving their own artwork and captions
- **AND** an additional named wheel using the same collection creates no additional placements or memberships

#### Scenario: Protect competing edits
- **WHEN** the requested target is ambiguous, its revision is stale or publication would fail for a bound wheel
- **THEN** the operation fails without changing another placement, advancing a publication or losing the last committed edit

### Requirement: Preserve placed and unplaced sources
The conversion SHALL reconcile all active, unpublished, retired and unplaced source records. Historical-only material MUST stay recoverable with original identity, order, provenance and labels. It MUST NOT enter an active collection by inference. The system MUST retain legitimate unplaced editorial work independently of historical records.

#### Scenario: Convert the reference fixture
- **WHEN** the source contains 422 family links across 104 families with 88 placements
- **THEN** TeaWheel retains 60 placements and 136 outer choices and TeaRoom retains 28 placements with 120 outer, 10 taste and texture and 12 character choices
- **AND** all 144 remaining links on the 16 unplaced Minimalist families are preserved separately without creating a third active collection
- **AND** the 230 distinct active descriptor IDs, original publications, overrides and reviewed translations remain unchanged

#### Scenario: Preserve work outside a published tree
- **WHEN** a custom installation contains a hidden reference branch, unpublished edits or a reusable unplaced draft with its own sequence
- **THEN** that work remains available to the same authorized editor and can be restored or placed with the same members and display data
- **AND** repeated initialization neither duplicates that work nor replaces it with the latest published tree

#### Scenario: Unresolved source ownership
- **WHEN** the conversion cannot determine whether a source is an edited draft, legacy publication source or collection member
- **THEN** it reports the unresolved source and stops before discarding, reassigning or publishing any of it
