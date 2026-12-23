# Spec Delta

## MODIFIED Requirements

### Requirement: Live choice chips
Live chips SHALL show the localized name against the resolved original wheel color with a centered trailing ×. The entire chip SHALL remove only its own occurrence. The group heading supplies the infusion number without repeating it on every chip.

#### Scenario: Compact groups
- **WHEN** a taster views the two example groups at 1440 × 900
- **THEN** each bordered group places its heading above wrapping chips, with a tinted background and a visible current label on the active group
- **AND** short chips are 26 px high with 6 px gaps and a visible × for each removal action
- **WHEN** a long translated choice exceeds the available row width
- **THEN** its full label wraps and its remove action remains reachable without covering adjacent targets

#### Scenario: Remove one occurrence
- **WHEN** Lemon is present in 1 and 2 with 2 current
- **THEN** each Lemon is a single keyboard and touch accessible button with a localized title and accessible name such as “Remove Lemon · Infusion 1”
- **WHEN** the taster clicks the Lemon label in 1
- **THEN** only group 1 loses a pick, its count updates or the empty group disappears, and Lemon remains highlighted in 2

#### Scenario: Language switch
- **WHEN** a taster switches to Ukrainian with picks from all three rings
- **THEN** chip labels, removal titles, accessible names and counts change language, chips wrap as needed and their identities and background colors remain unchanged

#### Scenario: Unnumbered choice
- **WHEN** tracking is off and the user selects Lemon
- **THEN** the chip has a localized title and accessible name such as “Remove Lemon” without an infusion number
- **WHEN** the user taps its padding or cross
- **THEN** Lemon disappears from the selection tray and its wheel highlight clears while other choices remain
