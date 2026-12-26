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
- **THEN** compact ruled rows show the name above muted type and optional producer, with icon-only pencil Edit and bin Archive actions at the row end
- **AND** the add form is initially closed and Add a tea remains available when the list is empty

#### Scenario: Desktop collection frame
- **WHEN** a member edits a tea at 1440 × 900
- **THEN** the title and right-aligned Add a tea action share an 880 px centered column starting 28 px below the header
- **AND** a single ruled list begins 16 px below the heading row, with aligned editor fields, Save and Cancel at the right and the notice below the fields
- **AND** a raised circular bottom-right bin replaces the footer disclosure and its explanation appears in the archive drawer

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
- **AND** on phones the editor stacks its fields and actions, keeping the warning and Save and Cancel in that editor
- **AND** returning to desktop preserves the edited row, unsaved values and archive drawer state

### Requirement: Archived tea visibility
The collection SHALL include a bin named Show archived teas opening a right drawer and explain that archiving removes a tea from new tastings while preserving earlier results. The archived list SHALL be scoped to the current owner and allow restoration.

#### Scenario: Archive from a row
- **WHEN** the owner successfully archives a tea
- **THEN** it leaves the active list and new tasting choices, remains readable in past and shared results and is visible in the archive drawer
- **AND** an unsuccessful archive reports an error without removing the row

#### Scenario: Inspect archived teas
- **WHEN** a member activates Show archived teas
- **THEN** the drawer shows the archiving explanation and only that owner's archived records or an explicit empty state, with an icon-only Restore action per row and no edit or delete actions
- **AND** closing the drawer leaves active teas and pending form edits unchanged

#### Scenario: Restore a tea
- **WHEN** an owner restores an archived tea
- **THEN** the same tea leaves the drawer and returns to the active list and new tasting choices with all saved fields intact
- **AND** pending form edits are preserved and focus remains in the drawer
- **WHEN** restoration fails
- **THEN** the row remains available to retry with localized error feedback
- **AND** other members and guests cannot restore the tea

#### Scenario: Archive request isolation
- **WHEN** the archived list is requested explicitly
- **THEN** the service excludes active teas and other owners' data and denies unauthenticated access
- **AND** the default collection request continues to return only active personal teas

### Requirement: Complete personal tea lists across pages
The collection SHALL preserve name and ID ordering across pages. The default list and Save picker SHALL include only active personal teas. The archived drawer SHALL include only archived personal teas.

#### Scenario: More teas than one page
- **WHEN** a member has multiple pages of active and archived teas including equal names
- **THEN** every eligible tea is reachable in its corresponding list and later active teas are selectable for saving

#### Scenario: Interrupted or stale load
- **WHEN** a later page fails or the member changes accounts during traversal
- **THEN** no incomplete list is presented as complete and the previous account's results cannot populate the new account's screen
- **AND** a fresh load can recover the complete current list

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
