# Spec Delta

## MODIFIED Requirements

### Requirement: Compact live tasting details
The live member form SHALL group tea, rating and notes above the wide layout's infusion controls and present each brewing measurement as an editable value beside its localized label and unit. Compact sizing SHALL retain visible focus, errors and usable touch targets.

#### Scenario: Desktop entry
- **WHEN** a member uses a fine pointer at 1440 × 900
- **THEN** New tea shares the Tea label row, the full-width select and numeric fields have 28 px faces with 12 px text, rating stars sit beside their label and resizable Notes starts at 48 px
- **AND** 8 px form gaps separate fields, a rule separates Notes from tracking, and the brewing heading reflects the current infusion when tracked
- **AND** temperature, water, tea weight and duration appear in that order with right-aligned underlined values, 6 px row gaps and a reachable Save footer

#### Scenario: Touch and translation
- **WHEN** the user opens Details on a phone or operates a touch screen in English or Ukrainian
- **THEN** brewing values retain their aligned column with outlined inputs and interactive targets of at least 44 × 44 CSS pixels remain separate
- **AND** the user can scroll to the final field, see errors, return to selections and retain edits

#### Scenario: Inline creation and validation
- **WHEN** a taster expands New tea, cancels it or tries to save without a required tea
- **THEN** the inline fields, cancellation action and relevant validation messages remain reachable without obscuring the tea choice or displacing the wheel

#### Scenario: Balanced divider in wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 781 CSS pixels high
- **THEN** the horizontal rule between Notes and Track infusions has 18 CSS pixels of space above and below it, measured between the Notes field and the tracking label row
- **AND** the Save tasting footer has no top divider, retains its button and draft guidance, and stays anchored when the content fits

#### Scenario: Short wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 491 through 780 CSS pixels high
- **THEN** the Save tasting footer has no top divider and the tracking row keeps its compact 6 CSS pixels of padding below the Notes rule
- **AND** the member can reach all measurements and Save without moving the wheel
