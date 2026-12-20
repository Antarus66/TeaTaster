# Spec Delta

## MODIFIED Requirements

### Requirement: Single-line filter bar
The timeline SHALL provide a Filters action to edit all seven criteria together. Applying valid values SHALL close the editor and display each active criterion and value as a removable label. Only the active labels SHALL scroll horizontally. Filters and, when applicable, Clear all SHALL stay reachable.

#### Scenario: Initial state and criteria
- **WHEN** the timeline is unfiltered
- **THEN** only Filters appears in the bar with no exposed fields or clearing action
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

## ADDED Requirements

### Requirement: Staged history filter editing
The history editor SHALL keep tentative values separate from the applied filters, results and page until the owner applies changes. Clear within the editor SHALL reset the tentative values. Clear all on the bar SHALL immediately remove all applied filters.

#### Scenario: Wide editor
- **WHEN** an owner opens Filters at 1440 × 900
- **THEN** a bordered inline panel below the bar pushes records down and shows Tea name, Producer, Type and Aroma on the first row and From, Through and Rating on the second
- **AND** Apply and Clear appear below the fields
- **WHEN** the owner changes several fields and applies
- **THEN** trimmed nonempty values replace the applied query together, blank criteria drop out and the first page loads once for the resulting filter set

#### Scenario: Dismiss or reset
- **WHEN** an owner changes fields or chooses Clear and then dismisses with Escape or the Filters toggle
- **THEN** the applied filters, page and results remain unchanged and focus returns to Filters
- **WHEN** the owner reopens the editor, clears and applies
- **THEN** the editor closes and the unfiltered first page appears

#### Scenario: Phone sheet and reflow
- **WHEN** a user opens Filters at 390 × 844
- **THEN** a bottom sheet dims the page, moves focus inside and provides a heading, Close, full-width name and producer fields, paired Type and Rating, paired dates, full-width Aroma, Apply and Clear
- **AND** the sheet scrolls as needed with the keyboard open, keeps focus inside and supports dismissal by Close, backdrop or Escape without applying
- **WHEN** a user rotates across the inline layout boundary with pending edits
- **THEN** the same values remain editable and no duplicate editor, stale backdrop or premature search remains

#### Scenario: Invalid bounds
- **WHEN** the owner applies a From date later than Through
- **THEN** an associated localized error keeps the editor open with the previous results unchanged
