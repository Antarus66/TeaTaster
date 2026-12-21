# Spec Delta

## MODIFIED Requirements

### Requirement: Recoverable deletion
Owners SHALL reach deleted tastings through a raised circular bottom-right bin named View deleted tastings on history. Owners SHALL be able to move sessions to private trash, restore them and permanently empty their own trash after confirmation.

#### Scenario: Access from history
- **WHEN** a member opens the history bin or follows an existing /trash bookmark
- **THEN** a right drawer on history lists only that member’s deleted tastings with an icon-only Restore action on each row and confirmed emptying available for nonempty trash
- **AND** opening the drawer works even with no matching active results
- **WHEN** a restore or purge fails
- **THEN** the failure is reported without falsely removing recoverable items

#### Scenario: Undo deletion
- **WHEN** an owner trashes a session then restores it
- **THEN** the session disappears from active results and returns to matching history results with its original timestamp, observations and wheel

#### Scenario: Cancel emptying
- **WHEN** an owner dismisses the confirmation
- **THEN** all trashed sessions remain recoverable

#### Scenario: Confirm emptying
- **WHEN** an owner confirms emptying trash
- **THEN** the confirmed trashed sessions and dependent observations are permanently removed while active sessions, teas, wheels and other users' data survive

### Requirement: Single-line filter bar
The timeline SHALL provide an icon-only funnel named Filters to edit all seven criteria together. Applying valid values SHALL close the editor and display each active criterion and value as a removable label. Only the active labels SHALL scroll horizontally. Filters and, when applicable, Clear all SHALL stay reachable.

#### Scenario: Initial state and criteria
- **WHEN** the timeline is unfiltered
- **THEN** only the funnel appears in the bar with no exposed fields or clearing action
- **WHEN** the user opens Filters
- **THEN** tea name, producer, type, selected aroma, From, Through and rating appear together with their existing text, choice or date inputs prefilled from the applied query

#### Scenario: Combine and revise
- **WHEN** an owner applies Type Oolong and From 1 Nov 2026
- **THEN** both labeled values appear and page one shows records matching both
- **AND** each applied label includes a visible × with an accessible removal name, between Filters on the left and Clear all on the right
- **AND** replacing a criterion updates only its value, cancelling preserves the applied query and removing one label retains the other criteria
- **AND** name and producer remain case-insensitive substring matches, type and aroma use IDs, rating matches exactly and both local calendar bounds are inclusive

#### Scenario: Overflow and no matches
- **WHEN** a phone user applies enough criteria to overflow the row and no records match
- **THEN** the bar remains one line and every label and removal action can be reached by touch and keyboard
- **AND** the no-results message leaves the applied filters available for correction
- **AND** at 320 px wide the two end actions stay visible while the labels scroll, and the combined editor fits the available width with its controls reachable
- **WHEN** the owner clears all or removes the final criterion
- **THEN** the unfiltered first page returns and Clear all disappears

#### Scenario: Paging and translation
- **WHEN** more than 20 results match and the owner changes pages and language
- **THEN** the same criteria remain applied, historical choices including retired ones remain selectable, and translated labels represent the same IDs
- **AND** any subsequent change to applied criteria returns to page one
