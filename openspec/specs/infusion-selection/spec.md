# infusion-selection Specification

## Purpose

Optional numbering, multi-assignment and per-infusion chip behavior.

## Requirements

### Requirement: Infusion controls
Tracking SHALL start disabled. Enabling it SHALL expose an editable integer with decrement and increment controls, initially 1, bounded to 1–20 with gaps allowed.

#### Scenario: Skip to five
- **WHEN** the taster moves from 1 to 5 and picks a leaf
- **THEN** the new occurrence belongs to infusion 5 without requiring picks for 2–4

#### Scenario: Out of range
- **WHEN** the taster enters 0, 21 or a fraction
- **THEN** no invalid number becomes active

### Requirement: Occurrence selection
A leaf click SHALL toggle membership in the active infusion or the unique unnumbered set when disabled. Tracked chips SHALL be grouped by ascending infusion and sorted alphabetically within each group using the display language.

#### Scenario: Repeat honey
- **WHEN** Honey appears in 1 and 3 and the user clicks Honey again in 3
- **THEN** only the occurrence in 1 remains

#### Scenario: Remove chip
- **WHEN** a user removes a chip in another infusion's group
- **THEN** only that group's assignment is removed

#### Scenario: Change language
- **WHEN** the user switches languages
- **THEN** each group reorders by localized label and retains all assignments

### Requirement: Matrix editor
The assignment matrix SHALL expose aromas as rows and infusion numbers as columns and support many selections per row and column.

#### Scenario: First enable
- **WHEN** tracking is enabled with existing unnumbered picks
- **THEN** the user is prompted to assign each pick to one or more infusions

#### Scenario: Correction
- **WHEN** the user opens Edit infusions and moves Honey from 3 to 2
- **THEN** confirming updates the grouped chips and local draft together and cancelling preserves the previous assignments

### Requirement: Reversible toggle
Disabling tracking SHALL show each selected aroma once and retain hidden assignments in the local draft.

#### Scenario: Enable again
- **WHEN** Honey was assigned to 1 and 3, tracking was disabled, Raspberry added and the page reloaded
- **THEN** re-enabling restores Honey in both infusions and prompts for Raspberry only

#### Scenario: Deliberate removal
- **WHEN** a taster removes Honey entirely while tracking is off and then re-enables tracking
- **THEN** Honey stays removed
