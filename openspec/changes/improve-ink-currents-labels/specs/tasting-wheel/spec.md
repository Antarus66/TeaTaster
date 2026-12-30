# Spec Delta

## ADDED Requirements

### Requirement: Flowing subcategory labels on Ink currents

The Ink currents Full wheel for grouped TeaWheel editions SHALL show each localized subcategory once, on a light curve following its own aromas. Labels SHALL remain readable without hover, zoom or activation. The wheel SHALL preserve its central drawing, family labels and published colors in preview, live tasting and saved or shared results.

#### Scenario: Read a detailed wheel

- **WHEN** the wheel diameter exceeds 620 CSS pixels
- **THEN** the subcategory names follow the inner currents and a fine line separates adjacent groups of aromas
- **AND** all individual aromas remain directly accessible outside those names
- **AND** the family and subcategory names are passive and hovering emphasizes only the indicated label or band

#### Scenario: Read the published hierarchy in each language

- **WHEN** the reference wheel displays English, Ukrainian or Czech at 840 or 358 CSS pixels in diameter
- **THEN** all 32 subcategory names appear in their published order, in readable case, without clipping, overlap, abbreviation or interference from the brush texture
- **AND** each name leads to the correct four of the 128 aromas under its family

#### Scenario: Preserve other compositions

- **WHEN** a viewer changes to an edition with inner taste or character rings, an ungrouped tree, another drawing, a miniature or a profile
- **THEN** that view retains its own labels, selections, controls and availability rules
- **AND** switching views preserves the recorded edition and its published aroma identities

### Requirement: Compact Ink currents aroma choices

At a diameter of 620 CSS pixels or less, the grouped TeaWheel Ink currents Full wheel SHALL extend subcategory bands to the rim and offer the individual aromas through a named dialog. Each band SHALL indicate whether it contains a visible selection. Family names SHALL remain passive.

#### Scenario: Open and dismiss a group

- **WHEN** a viewer taps, clicks or uses Enter or Space on a subcategory
- **THEN** focus moves inside a dialog with its localized name, a close control and exactly its aromas in published order, in two columns on the reference phone
- **AND** the hidden individual wheel targets cannot receive focus or activation
- **WHEN** the viewer uses Escape or Close
- **THEN** focus returns to the originating band and opening or dismissing the dialog alone makes no change to the tasting

#### Scenario: Record and remove aromas

- **WHEN** a taster activates an aroma in the dialog
- **THEN** that aroma toggles once in the current infusion or untracked session and the dialog stays open
- **AND** the pressed indication, group mark and Selections agree, with strength editing and chip removal still available
- **WHEN** the last visible pick in that group is removed or filtered out
- **THEN** the group mark clears without altering any other infusion

#### Scenario: Inspect a result

- **WHEN** a viewer opens a group on a private or public result
- **THEN** its names, recorded picks and strengths, including unset strengths, match the active infusion filter
- **AND** the viewer can inspect and dismiss the group without access to editing controls

#### Scenario: Keep continuity across layout changes

- **WHEN** the diameter increases past 620 CSS pixels with the dialog open
- **THEN** the dialog closes and focus moves to the corresponding visible aroma or the wheel if the aroma cannot receive focus
- **WHEN** a focused individual aroma becomes part of a compact group
- **THEN** focus moves to its subcategory and the layout change leaves picks, strengths, infusion and inspection unchanged
