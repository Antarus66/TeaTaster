## MODIFIED Requirements

### Requirement: Owner review actions
Private review SHALL keep Taste again for an active tea, Edit metadata, Privacy and Move to trash as accessible owner actions independent of the selected infusion. Only explicit Edit metadata SHALL open a correction dialog. Browsing the saved workspace SHALL leave both the tasting and local drafts unchanged.

#### Scenario: Actions in the saved workspace
- **WHEN** an owner opens an active tea’s result in three columns
- **THEN** the Details footer presents Edit metadata and Privacy as text actions beside a trash icon with the localized accessible name and tooltip Move to trash
- **AND** a single full-width primary Taste again action occupies the space below them where live tasting offers Save
- **WHEN** the owner uses the 390 × 844 or 320 × 568 phone layout
- **THEN** Taste again remains reachable as a separate full-width action at least 44 px high below the active pane in either view
- **AND** the secondary actions remain inside Details, with separate touch targets and visible keyboard focus
- **WHEN** the owner switches panes on a tablet or in short landscape
- **THEN** all applicable owner actions are reachable in Details without covering the wheel

#### Scenario: Correct a filtered result
- **WHEN** an owner filters to infusion 3 and edits their rating, notes and brewing values
- **THEN** the labeled dialog receives focus and exposes every recorded brewing group, including those outside the filter
- **AND** the original tea, tracking mode, timestamp, wheel, picks and assignments cannot be edited there
- **AND** applying changes updates the review while retaining the filter, original timestamp, wheel, picks and assignments
- **AND** the dialog closes on success and focus returns to Edit metadata when visible
- **AND** returning to history shows the corrected rating

#### Scenario: Cancel or fail
- **WHEN** a correction fails
- **THEN** the dialog retains the entered values and shows an accessible error, with retry and cancellation reachable
- **WHEN** the owner cancels or dismisses the idle dialog with Escape
- **THEN** the dialog closes, the saved values remain displayed and the same infusion remains selected
- **AND** focus returns to the opener or the visible pane switch if the opener is hidden after rotation

#### Scenario: Retain owner safeguards
- **WHEN** the tea is archived
- **THEN** Taste again is absent with no empty primary action area, while sharing, editing and moving to trash remain reachable
- **WHEN** Taste again is invoked on an active tea while another draft exists
- **THEN** the usual draft replacement choice appears before any replacement
- **AND** selecting a review row alone never starts a draft, issues a link, edits data or moves a tasting to trash

#### Scenario: Existing Share and trash actions
- **WHEN** the owner opens Privacy
- **THEN** the drawer shows sharing above local draft controls and explains public fields without creating a link or changing any setting
- **WHEN** the owner activates Move to trash
- **THEN** success returns the owner to history with the result in private trash
- **AND** a failed request keeps the review, selection and actions available with an accessible error
