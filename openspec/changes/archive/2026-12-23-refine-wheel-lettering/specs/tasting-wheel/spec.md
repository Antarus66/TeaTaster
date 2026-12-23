## MODIFIED Requirements

### Requirement: Concentric wheel labels
Live, saved and shared wheels SHALL center each family, subgroup and taste or texture label on a circular arc concentric with its band. Letters SHALL follow the local tangent. Labels centered in the lower semicircle SHALL read upright from left to right. Family and subgroup names SHALL use weight 400 and retain uppercase lettering and existing sizes, with larger family names. Choices SHALL retain their sizes and use the shared choice weights and spacing.

#### Scenario: Reading around the wheel
- **WHEN** a viewer compares captions at the top, sides and bottom
- **THEN** the letters follow the curvature throughout each word and the bottom words read upright
- **AND** captions centered exactly at three or nine o’clock retain the clockwise direction

#### Scenario: Language and available space
- **WHEN** a viewer switches between English and Ukrainian at 1440 × 900 or 390 × 844
- **THEN** even long captions and narrow subgroups show their complete words inside their sectors without clipping or overlap
- **AND** the circle, dividers and selection positions stay fixed at each viewport size

#### Scenario: Selecting a curved taste word
- **WHEN** a taster hovers, focuses, selects and clears a taste by pointer, touch or keyboard as applicable
- **THEN** the existing emphasis and keyboard focus remain visible in their respective states and the text stays on its arc
- **AND** pressing the word activates the same choice as pressing its sector

#### Scenario: Review after catalog edits
- **WHEN** a viewer opens a saved or shared tasting after the current catalog changes
- **THEN** the curved words fit the saved hierarchy and original localized names with their original colors, order and highlights
- **AND** interacting with the wheel cannot change the tasting

#### Scenario: Matching category weights
- **WHEN** a viewer opens a live, saved or shared wheel containing Sweets and its subgroups
- **THEN** Sweets, Bread, Cocoa, Lactic and Saccharine all render at weight 400, as do the other families and subgroups
- **AND** the existing fitted lengths, positions, colors and selection emphasis remain unchanged

#### Scenario: Room for radial aromas
- **WHEN** the same outer aroma is shown at rest, on hover and selected
- **THEN** its fitted length stays fixed at 0.68 times 22 wheel units per localized character up to 247 wheel units
- **AND** the complete label stays within its sector while neighboring words, dividers and hit targets remain stationary

#### Scenario: Consistent choice emphasis
- **WHEN** a viewer compares taste, character and aroma choices
- **THEN** each uses 0.035em letter spacing and weight 450 at rest, 585 during unselected pointer preview and 720 when selected
