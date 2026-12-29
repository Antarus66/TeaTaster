# Spec Delta

## ADDED Requirements

### Requirement: Select aromas by infusion column

In a populated assignment matrix, each infusion number and the checkbox beneath it SHALL form one control. Activating an empty or partially checked header SHALL assign every retained editable aroma to that infusion. Activating a fully checked header SHALL clear only that infusion for those aromas. Both actions SHALL remain tentative until confirmation.

#### Scenario: Enable tracking with unassigned aromas
- **WHEN** a taster turns on tracking with six unassigned aromas
- **THEN** the matrix shows one localized instruction above the five numbered controls, with each header unchecked
- **AND** in Ukrainian it reads “Натисніть номер проливу, щоб вибрати всі аромати в таблиці.”
- **WHEN** the taster presses the number 1
- **THEN** all six cells in column 1 are checked, including any outside the scroll viewport, and its header is checked
- **AND** the 1–5 range shows assignments, the incomplete-assignment hint disappears, Confirm becomes available and the dialog stays open

#### Scenario: Complete a partial column and correct one row
- **WHEN** only Jasmine has an assignment in 2 and all six rows have assignments in 1
- **THEN** header 2 shows a dash and exposes a mixed state, while header 1 remains checked
- **WHEN** the taster activates the checkbox under 2
- **THEN** all six rows have exactly one assignment in each of 1 and 2
- **WHEN** the taster unchecks Lemon in 2
- **THEN** header 2 becomes mixed again and only the Lemon assignment in 2 is cleared

#### Scenario: Clear a column across range changes
- **WHEN** every row is assigned to 1 and 20 only, and the taster returns from 16–20 to 1–5 and activates the checked header 1
- **THEN** column 1 becomes unchecked, the 1–5 occupancy dot disappears, 16–20 remains marked and Confirm remains available
- **WHEN** the taster returns to 16–20 and presses the checked header 20
- **THEN** all rows remain, both the header and its cells are unchecked, the final dot disappears and the existing missing-assignment guidance returns with Confirm disabled

#### Scenario: Resume with prior assignments and remove a row
- **WHEN** Honey already belongs to 1 and 3, tracking resumes with only Lemon and Rose unassigned, and the taster checks Lemon in 1
- **THEN** header 1 is mixed based on Lemon and Rose alone
- **WHEN** the taster removes Rose
- **THEN** header 1 becomes checked, clearing it affects only Lemon, and selecting it again leaves Rose removed
- **WHEN** the taster confirms and reloads
- **THEN** Lemon belongs to 1, Honey retains both assignments and any recorded strengths, and Rose stays removed
- **AND** newly assigned occurrences start unrated and retained session strengths remain available when tracking is off

#### Scenario: Remove the final editable aroma
- **WHEN** the taster removes the last editable row after selecting a column
- **THEN** the instruction, column actions and range controls disappear together, the existing localized empty state appears and Cancel receives focus

#### Scenario: Discard staged column edits
- **WHEN** the taster fills or clears columns and changes ranges
- **THEN** the saved draft and current tasting infusion remain unchanged
- **WHEN** the taster uses Cancel, Escape or the backdrop
- **THEN** the previous tracking state and picks survive and reopening shows no discarded edits

#### Scenario: Operate the header by keyboard or touch
- **WHEN** the taster views the matrix in English, Ukrainian or Czech at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** five aligned targets of at least 44 × 44 CSS pixels remain reachable while rows scroll, with no horizontal scrolling or overlap
- **AND** each has one tab stop, a localized name identifying the infusion and column action, and a programmatic unchecked, mixed or checked state
- **WHEN** the taster clicks, taps or presses Space or Enter on a focused header
- **THEN** it performs exactly one column action, keeps keyboard focus visible on keyboard activation and preserves the displayed range
- **AND** changing the language relabels the control without changing the selections or the three-state result
