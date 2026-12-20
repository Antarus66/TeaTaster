# Spec Delta

## ADDED Requirements

### Requirement: Empty current infusion guidance
Tracking SHALL show a distinct temporary group for the current number when it has no picks. Only recorded assignments SHALL count as saved groups.

#### Scenario: First and skipped infusions
- **WHEN** a taster enables tracking with no picks
- **THEN** infusion 1 shows current emphasis, a localized no-picks count and guidance to tap a flavor on the wheel
- **AND** Save remains disabled
- **WHEN** the taster selects an empty number 20
- **THEN** only 20 carries the empty placeholder and no intermediate numbered records are created

#### Scenario: Remove the final occurrence
- **WHEN** the last active pick is removed and a different infusion retains the same choice
- **THEN** the active group becomes the instructional placeholder, the other occurrence remains and the active wheel highlight clears
- **AND** the submitted tasting excludes the empty number and its local measurements
- **WHEN** a new pick is made in that number
- **THEN** the placeholder is replaced by the counted group in numeric order

#### Scenario: Correct assignments
- **WHEN** the taster confirms a correction leaving the current number empty
- **THEN** recorded groups omit empty numbers and a separate temporary prompt identifies the current number
- **AND** disabling tracking hides numbered headings and this prompt

### Requirement: Crowded selection tray
The workspace SHALL keep controls and wheel geometry stable while the selection tray grows, wraps and scrolls independently.

#### Scenario: Crowded reference
- **WHEN** a 1440 × 900 workspace has six groups with 4, 6, 8, 6, 4 and 3 picks respectively and number 3 is current
- **THEN** only group 3 carries the current label and celadon emphasis
- **AND** the last chip is reachable by scrolling the tray without moving the header, wheel, details panel or tracking controls
- **AND** selecting a number outside the visible region brings its heading into view

#### Scenario: Translation and overflow
- **WHEN** long labels wrap or a user changes language with many selections
- **THEN** localized counts, identity, wheel colors and per-occurrence removal controls remain visible or reachable without horizontal document scrolling
