# Spec Delta

## MODIFIED Requirements

### Requirement: Historical wheel
Saved sessions SHALL use the latest interactive renderer with the complete original hierarchy, original English and Ukrainian names plus the Czech names reviewed for that exact version, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer resizes the window, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

#### Scenario: Consistent Czech names
- **WHEN** a viewer selects Čeština on a historical result whose categories, leaves and colors changed later
- **THEN** the wheel, chips, accessible descriptions, profile table, trace selector and 3D labels use the historical Czech names for the same IDs
- **AND** the viewer can inspect unselected and retired choices without editing the saved tasting or substituting the current catalog

### Requirement: Linked review summaries
In Full wheel a tracked review SHALL keep All infusions and each recorded infusion visible as compact selectable rows without selection totals. Numbered rows SHALL follow All infusions in ascending order with centered serif titles, centered wrapping read-only chips and optional readings beneath those chips. Selection SHALL drive the wheel highlights.

#### Scenario: Combined view
- **WHEN** Lemon and Rose occurred in 1 and Lemon and Fresh in 3
- **THEN** All infusions starts selected as a label-only reset row without a repeated chip list, repeat note or count
- **AND** each numbered row shows its two chips, including Lemon in each, with no row for 2
- **AND** the full wheel highlights all three choices

#### Scenario: Individual view
- **WHEN** the viewer activates the infusion 3 row by click, touch, Enter or Space
- **THEN** only that row has the pressed state and celadon emphasis and only Lemon and Fresh are highlighted
- **AND** all rows retain their read-only chips and any recorded readings and the record and local drafts stay unchanged
- **AND** the row remains a single target at least 44 px high with visible keyboard focus and no separate tab stops on its chips
- **AND** activating the label, a chip, a reading or padding within the row selects that same infusion without moving, hiding or duplicating any row
- **WHEN** the viewer returns to All infusions
- **THEN** the combined highlights return without moving or duplicating readings

#### Scenario: Partial or missing measurements
- **WHEN** one group contains only temperature and duration and another contains no readings
- **THEN** the first row shows a single muted line below its chips such as “90 °C · 30 s” and the second retains its chips without a measurement line, gap or placeholder
- **AND** only saved values appear in temperature, volume, weight and duration order with localized units and middle dots between values

#### Scenario: No measurements anywhere
- **WHEN** a tracked or untracked result has no readings
- **THEN** selections remain visible without any brewing heading, measurement placeholder, empty wrapper or spare divider

#### Scenario: Choice identity and untracked results
- **WHEN** an untracked result includes different IDs with the same translated name
- **THEN** the viewer sees one unnumbered set, separate chips for both IDs and any recorded session measurements once below the chips with the same formatting and no numbered filters
- **AND** all three rings use their saved labels and colors, with no removal controls

#### Scenario: Language, identity and ordering
- **WHEN** the viewer switches among English, Ukrainian and Czech with a numbered row selected
- **THEN** each group orders its choices by localized label with stable ID ordering for ties, keeping distinct choices with identical labels
- **AND** the groups retain their numbers, colors and occurrences, the same row stays pressed and the wheel highlights the same IDs
- **AND** user-entered names and notes keep their original text

#### Scenario: Carry a review selection through both projections
- **WHEN** a viewer selects infusion 3 in Full wheel and opens Taste profile
- **THEN** the projected contour and panel both select 3
- **WHEN** the viewer switches to 3D, selects 6 and returns to Full wheel
- **THEN** the read-only row for 6 is visible and pressed with its original badges and measurements, and the wheel highlights its choices
- **WHEN** the viewer selects All in a projection and returns
- **THEN** the combined row and highlights are restored, with no remaining trace or projection controls

### Requirement: Concentric wheel labels
Live, saved and shared wheels SHALL center each family, subgroup and taste or texture label on a circular arc concentric with its band. Letters SHALL follow the local tangent. Labels centered in the lower semicircle SHALL read upright from left to right. Family and subgroup names SHALL use weight 400 and retain uppercase lettering and existing sizes, with larger family names. Choices SHALL retain their sizes and use the shared choice weights and spacing.

#### Scenario: Reading around the wheel
- **WHEN** a viewer compares captions at the top, sides and bottom
- **THEN** the letters follow the curvature throughout each word and the bottom words read upright
- **AND** captions centered exactly at three or nine o’clock retain the clockwise direction

#### Scenario: Language and available space
- **WHEN** a viewer switches among English, Ukrainian and Czech at 1440 × 900 or 390 × 844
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
- **THEN** each uses 0.035em letter spacing and weight 450 at rest, 525 during unselected pointer preview and 700 when selected

#### Scenario: Czech sector fit
- **WHEN** a taster views long Czech labels with diacritics on the guest, live, private and shared wheels at desktop and phone sizes
- **THEN** the text stays legible at rest, on focus or hover and when selected with no clipped accents or overlapping neighbors
- **AND** the same node IDs keep their angles, hit areas, version colors and emphasis and the two profile views keep their underlying points
