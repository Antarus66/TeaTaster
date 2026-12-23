# Spec Delta

## MODIFIED Requirements

### Requirement: Matrix editor
The assignment matrix SHALL expose aromas as rows and infusion numbers as columns and support many selections per row and column. It SHALL open only when enabling or resuming tracking with unassigned aromas.

#### Scenario: First enable
- **WHEN** tracking is enabled with existing unnumbered picks
- **THEN** the user is prompted to assign each pick to one or more infusions

#### Scenario: Resume with some existing assignments
- **WHEN** a taster resumes tracking with assigned and unassigned picks
- **THEN** only unassigned picks need assignment, previous memberships survive and cancelling preserves the untracked draft
- **AND** if all remaining choices already have assignments, enabling tracking restores them without a prompt

#### Scenario: Correction
- **WHEN** the user changes a tentative Honey assignment from 3 to 2 before confirming the automatic prompt
- **THEN** confirming updates the grouped chips and local draft together and cancelling preserves the previous assignments

### Requirement: Infusion panel
The workspace SHALL provide tracking and current number navigation in the left panel when three columns fit and with selections in the switchable layout. It SHALL omit the manual Edit infusions action at every width. Phones SHALL offer numbered shortcuts with access to the full tracking controls. In tracking mode each recorded infusion SHALL have a distinct group. Each heading SHALL show the localized infusion number and omit the pick count. The current group SHALL be identified by text and visual emphasis.

#### Scenario: Responsive tracking controls
- **WHEN** a taster tracks infusions at 1440 × 900 in English
- **THEN** Current infusion labels a row with minus, the editable number, and plus in that order above brewing on the left, while Selections on the right contains no tracking controls
- **WHEN** translated labels or reduced width prevent that row from fitting in the full controls
- **THEN** the number and both stepping controls stay together and the translated label can wrap
- **AND** the assignment matrix scrolls inside its available area so infusion 20, Cancel and Confirm remain reachable without scrolling the document

#### Scenario: Tracking off
- **WHEN** a draft has tracking off
- **THEN** the toggle and a single unnumbered set of unique chips are available without numbered controls, group headings or the matrix action

#### Scenario: Track and compare
- **WHEN** the user records Lemon and Rose in 1, then Fresh and Lemon in 2
- **THEN** groups 1 and 2 appear in ascending order with two picks each, localized alphabetical order within each group and a current marker on 2
- **AND** the current number, wheel highlights and brewing context all refer to 2
- **WHEN** the user switches back to 1
- **THEN** the marker, highlights and brewing context follow 1 without changing either group’s picks

#### Scenario: Empty number and corrections
- **WHEN** a user moves to an empty infusion 20
- **THEN** the current number shows 20, no other group is marked current and the switch creates no recorded infusion
- **WHEN** the user corrects a pick by removing its old occurrence and selecting it on the wheel at the intended number
- **THEN** group contents, ordering, highlights and the current marker reflect the revised assignments, omitting empty recorded groups while allowing temporary guidance for the current number
- **AND** other occurrences of that choice remain intact

#### Scenario: Phone shortcuts
- **WHEN** a tracked phone draft has picks in 1 and 2 with 2 active
- **THEN** shortcuts for 1, 2 and 3 and an add action are reachable with 2 visibly and programmatically selected
- **AND** choosing 3 or advancing from 2 activates 3 without creating any assignment
- **AND** full controls provide tracking off, decrement, increment and direct entry of a valid number from 1 through 20, with no advance past 20

#### Scenario: Compact groups
- **WHEN** the current group changes on a phone
- **THEN** its chips or empty guidance are expanded and inactive groups initially show a collapsible heading with just the localized infusion number
- **WHEN** a user expands another group and removes a chip
- **THEN** only that occurrence is removed without changing the current number or its brewing context
- **AND** keyboard and touch users can reach all recorded groups, including gaps and number 20

### Requirement: Empty current infusion guidance
Tracking SHALL show a distinct temporary group for the current number when it has no picks. Only recorded assignments SHALL count as saved groups.

#### Scenario: First and skipped infusions
- **WHEN** a taster enables tracking with no picks
- **THEN** infusion 1 shows current emphasis and localized guidance to tap a flavor on the wheel
- **AND** Save remains disabled
- **WHEN** the taster selects an empty number 20
- **THEN** only 20 carries the empty placeholder and no intermediate numbered records are created

#### Scenario: Remove the final occurrence
- **WHEN** the last active pick is removed and a different infusion retains the same choice
- **THEN** the active group becomes the instructional placeholder, the other occurrence remains and the active wheel highlight clears
- **AND** the submitted tasting excludes the empty number and its local measurements
- **WHEN** a new pick is made in that number
- **THEN** the placeholder is replaced by the recorded group in numeric order

#### Scenario: Correct assignments
- **WHEN** the taster corrects a selection leaving the current number empty
- **THEN** recorded groups omit empty numbers and a separate temporary prompt identifies the current number
- **AND** disabling tracking hides numbered headings and this prompt
