# Spec Delta

## ADDED Requirements

### Requirement: Infusion panel
The panel SHALL group Track infusions, the current number and its previous and next actions, and Edit infusions above the selections. In tracking mode each recorded infusion SHALL have a distinct group with its number and localized pick count. The current group SHALL be identified by text and visual emphasis.

#### Scenario: Responsive tracking controls
- **WHEN** a taster tracks infusions at 1440 × 900 in English
- **THEN** Current infusion labels a row with minus, the editable number, plus and Edit infusions in that order, above the separated group list
- **WHEN** translated labels or reduced width prevent that row from fitting
- **THEN** the number and both stepping controls stay together and Edit infusions can wrap below them
- **AND** the assignment matrix scrolls inside its available area so infusion 20, Cancel and Confirm remain reachable without scrolling the document

#### Scenario: Tracking off
- **WHEN** a draft has tracking off
- **THEN** the toggle and a single unnumbered set of unique chips are available without numbered controls, group headings or the matrix action

#### Scenario: Track and compare
- **WHEN** the user records Lemon and Rose in 1, then Fresh and Lemon in 2
- **THEN** groups 1 and 2 appear in ascending order with two picks each, localized alphabetical order within each group and a current marker on 2
- **AND** the current input, wheel highlights and brewing context all refer to 2
- **WHEN** the user switches back to 1
- **THEN** the marker, highlights and brewing context follow 1 without changing either count

#### Scenario: Empty number and corrections
- **WHEN** a user moves to an empty infusion 20
- **THEN** the current input shows 20, no other group is marked current and the switch creates no recorded infusion
- **WHEN** the user confirms reassignment in Edit infusions
- **THEN** group counts, ordering, highlights and the current marker reflect the revised assignments, omitting empty groups
- **AND** cancelling an edit preserves the previous state

### Requirement: Live choice chips
Live chips SHALL show the localized name against the resolved original wheel color with a distinct remove control. The group heading supplies the infusion number without repeating it on every chip.

#### Scenario: Compact groups
- **WHEN** a taster views the two example groups at 1440 × 900
- **THEN** each bordered group places its heading above wrapping chips, with a tinted background and a visible current label on the active group
- **AND** short chips are 26 px high with 6 px gaps and a visible × for each removal action
- **WHEN** a long translated choice exceeds the available row width
- **THEN** its full label wraps and its remove action remains reachable without covering adjacent targets

#### Scenario: Remove one occurrence
- **WHEN** Lemon is present in 1 and 2 with 2 current
- **THEN** each Lemon has a keyboard and touch accessible remove action naming the choice and its infusion
- **WHEN** the taster removes Lemon from 1
- **THEN** only group 1 loses a pick, its count updates or the empty group disappears, and Lemon remains highlighted in 2

#### Scenario: Language switch
- **WHEN** a taster switches to Ukrainian with picks from all three rings
- **THEN** chip labels, remove actions and counts change language, chips wrap as needed and their identities and background colors remain unchanged
