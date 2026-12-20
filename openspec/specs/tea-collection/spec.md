# tea-collection Specification

## Purpose

Personal teas, shared type definitions and archiving.

## Requirements

### Requirement: Private tea collection
Registered users SHALL have a dedicated page to create, list and edit their teas independently of tastings. Name and predefined type are required. Producer and harvest year are optional.

#### Scenario: Minimal tea
- **WHEN** a member supplies only a nonblank name and valid type
- **THEN** the tea appears in their personal collection and is selectable for saving

#### Scenario: Validation
- **WHEN** a request omits the name or supplies an unknown type
- **THEN** the request fails without creating a tea

#### Scenario: Ownership isolation
- **WHEN** another member queries or tries to edit the tea
- **THEN** the record stays private and unchanged

### Requirement: Controlled tea types
Only administrators SHALL manage the shared list of predefined tea types.

#### Scenario: Type added
- **WHEN** an administrator adds a type
- **THEN** it becomes available in tea forms for every account

### Requirement: Historical references
Changing a tea SHALL update the details shown for all related tastings. Removing a tea SHALL archive it and preserve its references.

#### Scenario: Correction
- **WHEN** the owner corrects the producer of a tea used five times
- **THEN** all five sessions display the corrected producer

#### Scenario: Archive
- **WHEN** the owner removes the tea
- **THEN** it disappears from active choices and remains resolvable in earlier sessions

### Requirement: In-place collection management
My teas SHALL open with a heading and Add a tea action above a single list of active teas. Each row SHALL associate the tea name, type and optional producer with Edit and Archive. The editor SHALL open in the list on demand. Harvest year SHALL stay out of My teas rows and forms while stored years remain intact.

#### Scenario: Browse
- **WHEN** a member visits the collection
- **THEN** the desktop list aligns Tea, Type and Producer under headers and places Edit and Archive at the row end
- **AND** the add form is initially closed and Add a tea remains available when the list is empty

#### Scenario: Desktop collection frame
- **WHEN** a member edits a tea at 1440 × 900
- **THEN** the title and right-aligned Add a tea action share an 880 px centered column starting 28 px below the header
- **AND** a single bordered list begins 16 px below the heading row, with aligned editor fields, Save and Cancel at the right and the notice below the fields
- **AND** Show archived teas and its explanation share the list footer

#### Scenario: Add and cancel
- **WHEN** the owner activates Add a tea
- **THEN** an empty inline editor offers only name, predefined type and optional producer with Save and Cancel
- **AND** invalid input leaves entered values and validation visible, Cancel closes without writing and a successful save adds the tea to the active list

#### Scenario: Edit in context
- **WHEN** the owner chooses Edit on an existing row
- **THEN** a visually distinct prefilled editor occupies that row's position, other rows remain visible and a notice explains that changes also affect past and shared tastings
- **AND** Cancel restores the original row unchanged and Save displays the persisted values without dropping an untouched year

#### Scenario: Preserve an undisplayed harvest year
- **WHEN** a member changes the producer of a tea with a stored harvest year of 2025 and reloads My teas
- **THEN** the updated producer appears without a year field or year label and the tea still has year 2025 in storage and in existing tasting details
- **AND** creating a different tea from My teas leaves its year unset

#### Scenario: Narrow list
- **WHEN** the user narrows an open editor through tablet width to 390 px or 320 px
- **THEN** values and fields reflow with identifiable labels, row actions remain associated with the right tea and no horizontal page scroll is required
- **AND** on phones each row stacks its fields and actions, keeping the warning and Save and Cancel in that editor
- **AND** returning to desktop preserves the edited row, unsaved values and archive disclosure state

### Requirement: Archived tea visibility
The collection SHALL include a Show archived teas disclosure and explain that archiving removes a tea from new tastings while preserving earlier results. The archived list SHALL be read-only and scoped to the current owner.

#### Scenario: Archive from a row
- **WHEN** the owner successfully archives a tea
- **THEN** it leaves the active list and new tasting choices, remains readable in past and shared results and is visible in the expanded archive
- **AND** an unsuccessful archive reports an error without removing the row

#### Scenario: Inspect archived teas
- **WHEN** a member expands Show archived teas
- **THEN** the page shows only that owner's archived records in a separate section or an explicit empty state, with no restore, edit or delete actions there
- **AND** collapsing the section leaves active teas and pending form edits unchanged

#### Scenario: Archive request isolation
- **WHEN** the archived list is requested explicitly
- **THEN** the service excludes active teas and other owners' data and denies unauthenticated access
- **AND** the default collection request continues to return only active personal teas
