## MODIFIED Requirements

### Requirement: Infusion controls
New drafts SHALL start with tracking on at infusion 1. In tracking mode, the workspace SHALL expose a read-only number between minus and plus. The controls SHALL navigate recorded numbers and one empty number after the last recording, within 1–20.

#### Scenario: Start and record the first infusion
- **WHEN** a guest or member starts a new tasting
- **THEN** Track infusions is checked and the number displays 1
- **AND** both step buttons are disabled until the first aroma enables plus
- **WHEN** the taster uses plus with an aroma in 1
- **THEN** empty infusion 2 becomes current and plus is disabled again

#### Scenario: Skip to five
- **WHEN** a tracked draft has aromas in 1 and 5
- **THEN** plus advances from 1 to 5 and minus returns to 1
- **AND** infusions 2 through 4 remain absent

#### Scenario: Out of range
- **WHEN** the current infusion is 1 and is the first available number
- **THEN** minus is disabled and the active number cannot become 0
- **WHEN** the taster reaches infusion 20
- **THEN** plus and the action to start a new infusion are unavailable
- **AND** the read-only number prevents fractions and arbitrary entries

#### Scenario: Recover an older draft
- **WHEN** the app restores a draft that stored tracking off
- **THEN** Track infusions is unchecked and the unnumbered choices remain available
- **WHEN** a tracked draft has an active number outside the available choices
- **THEN** the next empty number becomes current, or the highest recorded number if the limit has been reached
- **AND** stored assignments and measurements keep their original numbers

### Requirement: Infusion panel
The tracking toggle SHALL appear in Tasting details on desktop. A horizontal rule SHALL follow the toggle with 12 CSS pixels above and below it. The read-only number and step buttons SHALL appear in Selections at all viewport widths. All layouts SHALL omit Edit infusions. In tracking mode each recorded infusion SHALL have a distinct group. Each heading SHALL show the localized infusion number and omit the pick count. The current group SHALL be identified by text and visual emphasis.

#### Scenario: Responsive tracking controls
- **WHEN** a taster tracks infusions at 1440 × 900 in English
- **THEN** Tasting details shows the tracking checkbox above a horizontal divider and brewing fields
- **AND** the divider has 12 CSS pixels of space above and below it
- **AND** Selections shows minus, the read-only number and plus, and lets the taster switch between recorded groups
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
- **WHEN** a user advances from recorded infusion 19 to empty infusion 20
- **THEN** the current number shows 20, no other group is marked current and the switch creates no recorded infusion
- **WHEN** the user corrects a pick by removing its old occurrence and selecting it on the wheel at the intended number
- **THEN** group contents, ordering, highlights and the current marker reflect the revised assignments, omitting empty recorded groups while allowing temporary guidance for the current number
- **AND** other occurrences of that choice remain intact

#### Scenario: Phone shortcuts
- **WHEN** a tracked phone draft has picks in 1 and 2 with 2 active
- **THEN** the tracking checkbox and the minus, read-only number and plus row appear in Selections
- **AND** plus activates 3 without creating an assignment
- **AND** the row fits at 320 CSS pixels and provides visible focus and separate touch targets

#### Scenario: Compact groups
- **WHEN** the current group changes on a phone
- **THEN** its chips or empty guidance are expanded and inactive groups initially show a collapsible heading with just the localized infusion number
- **WHEN** a user expands another group and removes a chip
- **THEN** only that occurrence is removed without changing the current number or its brewing context
- **AND** keyboard and touch users can reach all recorded groups, including gaps and number 20

### Requirement: Empty current infusion guidance
Tracking SHALL show a distinct temporary group for the current number when it has no picks. Only recorded assignments SHALL count as saved groups.

#### Scenario: First and skipped infusions
- **WHEN** infusion 1 or a new infusion is current and has no aromas
- **THEN** the tray shows its localized heading, current emphasis and localized “No aromas selected” text
- **AND** the tray omits Next infusion
- **AND** Save remains disabled if the tasting has no aromas
- **WHEN** the taster starts empty infusion 6 after recorded infusions 1 and 5
- **THEN** only infusion 6 carries the empty placeholder and infusions 2 through 4 remain absent

#### Scenario: Remove the final occurrence
- **WHEN** the taster removes the last aroma from the current infusion
- **THEN** the active group shows the empty state at the valid current number and the wheel clears its highlight
- **AND** other recorded occurrences remain available
- **AND** the submitted tasting excludes empty numbers and their measurements
- **WHEN** the taster picks an aroma in the current empty infusion
- **THEN** the recorded group replaces the temporary group in numeric order

#### Scenario: Correct assignments
- **WHEN** a correction leaves the current number empty
- **THEN** recorded groups omit empty numbers and the temporary group identifies the valid current number
- **WHEN** the taster disables tracking
- **THEN** numbered headings and the empty current group disappear

## ADDED Requirements

### Requirement: Start the next infusion from Selections
Selections SHALL offer a localized Next infusion button when the current infusion has aromas and the highest recorded number is below 20.

#### Scenario: Start after an aroma
- **WHEN** the taster selects the first aroma in the current infusion
- **THEN** a compact bordered button appears in a separate ruled section after the recorded groups
- **AND** the button uses its content width and a height of at least 44 CSS pixels
- **AND** 12 CSS pixels separate the button from each horizontal divider
- **WHEN** the taster activates Next infusion
- **THEN** the empty infusion after the highest recorded number becomes current without changing any recorded assignments
- **AND** the empty group is in view and receives focus after keyboard activation

#### Scenario: Start after recorded gaps
- **WHEN** infusion 1 is active and infusion 3 is the highest recorded number
- **THEN** Next infusion activates empty infusion 4
- **AND** infusion 2 remains absent

#### Scenario: Adapt to the viewport
- **WHEN** the app shows the next action on a 1920 × 1080 desktop or a 320 × 568 or 390 × 844 phone
- **THEN** both divider lines and the button fit within Selections
- **AND** the button remains reachable and has visible keyboard focus
