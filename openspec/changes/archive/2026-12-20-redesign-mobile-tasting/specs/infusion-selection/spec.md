# Spec Delta

## MODIFIED Requirements

### Requirement: Infusion panel
The panel SHALL provide tracking, current number navigation and Edit infusions above the selections. Phones SHALL offer numbered shortcuts with access to the full tracking controls. In tracking mode each recorded infusion SHALL have a distinct group with its number and localized pick count. The current group SHALL be identified by text and visual emphasis.

#### Scenario: Responsive tracking controls
- **WHEN** a taster tracks infusions at 1440 × 900 in English
- **THEN** Current infusion labels a row with minus, the editable number, plus and Edit infusions in that order, above the separated group list
- **WHEN** translated labels or reduced width prevent that row from fitting in the full controls
- **THEN** the number and both stepping controls stay together and Edit infusions can wrap below them
- **AND** the assignment matrix scrolls inside its available area so infusion 20, Cancel and Confirm remain reachable without scrolling the document

#### Scenario: Tracking off
- **WHEN** a draft has tracking off
- **THEN** the toggle and a single unnumbered set of unique chips are available without numbered controls, group headings or the matrix action

#### Scenario: Track and compare
- **WHEN** the user records Lemon and Rose in 1, then Fresh and Lemon in 2
- **THEN** groups 1 and 2 appear in ascending order with two picks each, localized alphabetical order within each group and a current marker on 2
- **AND** the current number, wheel highlights and brewing context all refer to 2
- **WHEN** the user switches back to 1
- **THEN** the marker, highlights and brewing context follow 1 without changing either count

#### Scenario: Empty number and corrections
- **WHEN** a user moves to an empty infusion 20
- **THEN** the current number shows 20, no other group is marked current and the switch creates no recorded infusion
- **WHEN** the user confirms reassignment in Edit infusions
- **THEN** group counts, ordering, highlights and the current marker reflect the revised assignments, omitting empty recorded groups while allowing temporary guidance for the current number
- **AND** cancelling an edit preserves the previous state

#### Scenario: Phone shortcuts
- **WHEN** a tracked phone draft has picks in 1 and 2 with 2 active
- **THEN** shortcuts for 1, 2 and 3, an add action and Edit infusions are reachable with 2 visibly and programmatically selected
- **AND** choosing 3 or advancing from 2 activates 3 without creating any assignment
- **AND** full controls provide tracking off, decrement, increment and direct entry of a valid number from 1 through 20, with no advance past 20

#### Scenario: Compact groups
- **WHEN** the current group changes on a phone
- **THEN** its chips or empty guidance are expanded and inactive groups initially show a collapsible heading with number and count
- **WHEN** a user expands another group and removes a chip
- **THEN** only that occurrence is removed without changing the current number or its brewing context
- **AND** keyboard and touch users can reach all recorded groups, including gaps and number 20
