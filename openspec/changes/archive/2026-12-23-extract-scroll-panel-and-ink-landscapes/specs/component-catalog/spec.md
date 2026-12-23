# Spec Delta

## ADDED Requirements

### Requirement: Landscape gallery and closing wash preview
The catalog SHALL expose the standalone landscape and reusable hanging scroll separately and together in a bilingual comparison using production components, the shared theme and deterministic local data.

#### Scenario: Browse the ten views
- **WHEN** a reviewer opens the gallery on desktop or phone
- **THEN** the ten approved landscapes appear as labeled choices, starting with A single sail selected in the Spring Mist example
- **WHEN** the reviewer chooses a different scene by keyboard, pointer or touch
- **THEN** the selected state, localized scene name and painting update together while the content and density stay the same
- **AND** phone users can move to the previous or next scene in either direction across the ends of the list

#### Scenario: Compare two and six infusions
- **WHEN** the reviewer expands the example from two infusion groups to six
- **THEN** the closing wash disappears in the crowded example, the frame stays in place and the final chip remains reachable by scrolling
- **WHEN** the reviewer returns to two groups
- **THEN** the chosen scene reappears below them in the spare space
- **AND** the demonstration works in English and Ukrainian on desktop and phone without reading or changing application data
