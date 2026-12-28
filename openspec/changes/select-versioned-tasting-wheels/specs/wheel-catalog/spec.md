## ADDED Requirements

### Requirement: Reusable catalogs and free default
Administrators SHALL be able to compose wheels from independently stored families and aromas through ordered relations and designate one published free wheel as the default. Each publication MUST fix its tree, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** Minimalist starts as the default with 144 aromas in 16 families, T room preserves the established catalog and Lotus folio shares its aroma identities
- **AND** repeated initialization preserves edits, chosen default and existing identities
- **WHEN** an administrator associates an existing aroma with a family on another wheel
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the free alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default

## MODIFIED Requirements

### Requirement: Immediate publication
Each successful reference catalog edit SHALL publish immutable T room and Lotus folio versions in one transaction. Other wheel compositions SHALL publish an immutable snapshot when an administrator explicitly publishes the wheel. Every named node MUST store all configured languages together in that version. English, Ukrainian and Czech labels MUST satisfy the same publication checks.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator edits the reference catalog and adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions using those wheels and existing nodes retain their identities

#### Scenario: Invalid structure
- **WHEN** an edit would create a cycle or omit a required translation
- **THEN** the edit fails and the published version remains intact

#### Scenario: Concurrent editors
- **WHEN** an administrator submits an edit based on an outdated version
- **THEN** the server reports a conflict and preserves the newer changes

#### Scenario: Publish all labels together
- **WHEN** an administrator edits a label in any one language, moves a branch or restores a retired node
- **THEN** new sessions using the updated reference wheel see one complete new version with the same IDs for existing nodes
- **AND** earlier versions retain all their labels
- **WHEN** a required name is missing or publication fails
- **THEN** the edit and new version both roll back and the current version stays unchanged
