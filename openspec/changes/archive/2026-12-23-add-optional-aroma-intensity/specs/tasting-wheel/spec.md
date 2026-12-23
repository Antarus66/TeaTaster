# Spec Delta

## ADDED Requirements

### Requirement: Read-only strength in saved results
Saved review SHALL display the recorded optional intensity at the upper right of each corresponding aroma chip using its original label and color for the selected language. Intensity SHALL remain specific to the occurrence, independent of which infusion is highlighted.

#### Scenario: Review repeated aromas
- **WHEN** a result opens with Lemon at 4 in infusion 1, Lemon at 2 in infusion 2, Jasmine at 5 and Light honey unrated
- **THEN** the numbered rows show those exact digits and Light honey stays plain
- **AND** All infusions remains a label-only reset with the union of highlights and no aggregate intensity
- **WHEN** a viewer selects a numbered row, including its chip area, changes language or switches between Details and Selections on a phone
- **THEN** values stay attached to their original IDs and numbers, and selecting a row controls only the wheel filter
- **AND** each row remains a single accessible target with no chip controls or strength editor

#### Scenario: Unnumbered result and older records
- **WHEN** the viewer opens an untracked result
- **THEN** recorded session strengths appear once on the corresponding chips, with no infusion filters or hidden numbered values
- **WHEN** a result contains no recorded strengths
- **THEN** the original chip layout remains intact without empty markers or a slider

#### Scenario: Different levels of detail
- **WHEN** a user opens a tasting from a timeline card with a repeated aroma
- **THEN** the card keeps one plain chip per distinct ID and detail reveals each original occurrence and its optional strength
- **AND** intensity changes no historical sector color, typography or highlight weight
