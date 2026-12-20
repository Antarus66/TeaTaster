# wheel-catalog Specification

## Purpose

Bilingual wheel administration, immediate publication and historical snapshots.

## Requirements

### Requirement: Initial catalog
The initial published wheel SHALL reproduce the supplied tree, sibling order, colors and both English and Ukrainian names with durable node identities.

#### Scenario: Seed twice
- **WHEN** the administrator repeats initialization on an already seeded database
- **THEN** the initial version and node identities remain unique and unchanged

### Requirement: Immediate publication
Each successful administrative catalog edit SHALL atomically publish one complete immutable version. New and renamed nodes MUST have both translations.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions and existing nodes retain their identities

#### Scenario: Invalid structure
- **WHEN** an edit would create a cycle or omit a required translation
- **THEN** the edit fails and the published version remains intact

#### Scenario: Concurrent editors
- **WHEN** an administrator submits an edit based on an outdated version
- **THEN** the server reports a conflict and preserves the newer changes

### Requirement: Retirement and restoration
Administrators SHALL be able to retire and restore individual aromas or categories while preserving historical membership.

#### Scenario: Retire a branch
- **WHEN** an administrator retires a category
- **THEN** new sessions omit its subtree and older versions still expose its original structure

#### Scenario: Restore a branch
- **WHEN** the administrator restores a category under an active parent
- **THEN** the category returns with the same identity and independently retired leaves remain hidden

### Requirement: Pinned catalog lookup
The wheel service SHALL supply the current version and complete prior versions by identifier.

#### Scenario: Resume after rename
- **WHEN** a tasting references the wheel from before a rename, move or retirement
- **THEN** the returned version includes its original bilingual labels, colors, hierarchy, order and all then-available choices
