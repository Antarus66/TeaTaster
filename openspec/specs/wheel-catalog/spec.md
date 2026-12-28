# wheel-catalog Specification

## Purpose

Bilingual wheel administration, immediate publication and historical snapshots.

## Requirements

### Requirement: Initial catalog
The initial published wheel SHALL reproduce the supplied tree, sibling order, colors and English, Ukrainian and Czech names with durable node identities.

#### Scenario: Seed twice
- **WHEN** the administrator repeats initialization on an already seeded database
- **THEN** the initial version and node identities remain unique and unchanged

#### Scenario: Standard editions
- **WHEN** initialization publishes the original and expanded editions
- **THEN** the original 146 named nodes and the expanded 170 named nodes each have complete labels in all three languages for their edition
- **AND** the expanded wheel still has 120 outer, 10 taste and texture, and 12 character choices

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
- **THEN** the returned version includes its original English and Ukrainian labels, the Czech labels reviewed for that exact version, colors, hierarchy, order and all then-available choices

#### Scenario: Read a version with an older client
- **WHEN** a client requests the current or a specific published wheel after Czech activation
- **THEN** every named node has an additive nonempty `cs` alongside unchanged `en` and `ua` fields
- **AND** version identifiers, schema revisions, publication times, node identities and root structure retain their original meaning

### Requirement: Czech sensory meaning
Czech labels SHALL express the sensory meaning of each category and choice on its own wheel version. Review SHALL consider its ring, parent path, neighboring terms and both source labels. Equal English strings alone MUST NOT determine the Czech wording.

#### Scenario: Same English name in different branches
- **WHEN** a taster compares the two choices called “Lime” in English
- **THEN** the Czech fruit label denotes citrus and the earthy label denotes mineral lime, even as standalone chips without their parent headings
- **AND** each remains attached to its own ID across the wheel, assignments, history and shared review

#### Scenario: Sensory distinctions
- **WHEN** a reviewer compares the fruit categories “Sweet” and “Sour” with the taste choices of the same names
- **THEN** the Czech wording suits the category or the taste of the infusion respectively
- **AND** the taster can distinguish astringency from bitterness and an aroma resembling butter from a buttery mouthfeel

#### Scenario: Context changes
- **WHEN** an entry changes branch, meaning or source wording, or the two sources suggest different senses
- **THEN** the affected Czech term receives a fresh contextual review before approval and the earlier version keeps its reviewed meaning

### Requirement: Reviewed historical Czech translations
Each previously bilingual wheel SHALL have a separate reviewed Czech translation for every named category and leaf before Czech is offered. A supplemental translation MUST be scoped to one version and one missing language. It MUST never replace a name already published. The translation MUST preserve the source version and reflect its historical meaning even when a node has since been renamed, moved or retired.

#### Scenario: Same identity with two meanings
- **WHEN** a leaf named “Lemon” on version 7 was renamed “Lemon peel” on version 8 and retired on version 9
- **THEN** looking up that ID on versions 7 and 8 gives “Citron” and “Citronová kůra” respectively and version 9 excludes the retired leaf
- **AND** each version contains only its own labels, including those for unselected and administrator-created nodes

#### Scenario: Review fails or becomes stale
- **WHEN** a mapping is unreviewed, stale, for another version, missing a node, includes an extra or duplicate ID or has a blank label
- **THEN** import identifies the affected version and invalid entries, makes no partial translation visible and prevents Czech activation
- **AND** original snapshots remain readable in their original languages

#### Scenario: Repeat an approved import
- **WHEN** the same reviewed translations are supplied twice on a populated installation
- **THEN** there is one effective mapping per missing language and version, with no change to stored wheel snapshots, publication head, version count, saved tastings, grants or catalog edits
- **AND** conflicting replacements cannot silently overwrite a reviewed mapping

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

### Requirement: Administrator wheel availability
Only an active staff superuser SHALL be able to inspect or change the availability controls. The administrator SHALL be able to turn each published free wheel or built-in premium example on and off independently. An availability change MUST persist immediately without republishing the wheel.

#### Scenario: Authorization
- **WHEN** a guest, member, inactive account or staff user without superuser access requests the management page or submits its form
- **THEN** the request cannot expose administration data or change the catalog
- **AND** an administrator write without valid CSRF protection also fails

#### Scenario: Immediate change
- **WHEN** an administrator turns a nondefault wheel off and reloads the administration page
- **THEN** the switch stays off, the visible count reflects the change and repeated initialization or republication preserves the decision
- **WHEN** the administrator turns the wheel back on
- **THEN** the current publication becomes available again without changing any saved edition

#### Scenario: Preserve the default
- **WHEN** an administrator tries to disable the default or choose a disabled, premium or unpublished default
- **THEN** the change fails and a single enabled published free wheel remains the default
- **WHEN** a different enabled free default is selected
- **THEN** the previous default may be disabled even under competing updates
