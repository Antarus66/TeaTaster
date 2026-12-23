# tasting-wheel Specification

## Purpose

Live highlights and read-only historical wheel exploration.

## Requirements

### Requirement: Live highlighting
The active wheel SHALL visually mark selected leaves for the current infusion or all selections when tracking is off.

#### Scenario: Pick and remove
- **WHEN** a leaf is selected and then removed through its chip
- **THEN** the corresponding highlight appears and disappears immediately

#### Scenario: Switch infusion
- **WHEN** a leaf was picked only in infusion 1 and the taster activates 2
- **THEN** the highlight clears until 1 is active again

### Requirement: Historical wheel
Saved sessions SHALL use the latest interactive renderer with the complete original hierarchy, names in both languages, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer resizes the window, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

### Requirement: Historical filtering
Tracked history SHALL offer All infusions by default and a filter for each recorded number. Untracked history SHALL show all picks without numbered filters.

#### Scenario: Shared aroma
- **WHEN** Honey occurs in 1 and 3 and Rose only in 3
- **THEN** All shows both, choosing 1 shows only Honey as selected and choosing 3 highlights both while keeping the full wheel visible

### Requirement: Saved tasting workspace
Saved tasting review SHALL show tea details, the complete read-only historical wheel and an infusion summary together, using the same visual hierarchy as live tasting.

#### Scenario: Wide review
- **WHEN** an owner opens a saved tasting at 1440 × 900
- **THEN** a 48 px header sits above two 270 px independently scrollable panels flanking an 840 px square wheel centered at (720, 474)
- **AND** the left panel shows name, available type, producer and year, localized local start date and time through seconds, optional accessible rating, and multiline notes, with no Brewing section or related divider
- **AND** long text and many groups leave the complete wheel fitted and the review rows reachable

#### Scenario: Compact review
- **WHEN** the viewport narrows to 390 × 844 or 320 × 568
- **THEN** a collapsible details summary, fitted circular wheel and reachable review rows share the width without horizontal document scrolling
- **AND** rotation, panel expansion and language changes preserve the chosen filter and wheel view

### Requirement: Linked review summaries
A tracked review SHALL keep All infusions and each recorded infusion visible as compact selectable rows without selection totals. Numbered rows SHALL follow All infusions in ascending order with regular-weight titles, wrapping chips and optional measurements. Selection SHALL drive the wheel highlights.

#### Scenario: Combined view
- **WHEN** Lemon and Rose occurred in 1 and Lemon and Fresh in 3
- **THEN** All infusions starts selected as a label-only reset row without a repeated chip list, repeat note or count
- **AND** each numbered row shows its two chips, including Lemon in each, with no row for 2
- **AND** the full wheel highlights all three choices

#### Scenario: Individual view
- **WHEN** the viewer selects infusion 3 by keyboard or touch
- **THEN** only that row has the pressed state and celadon emphasis and only Lemon and Fresh are highlighted
- **AND** all rows retain their read-only chips and any recorded readings and the record and local drafts stay unchanged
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
- **THEN** each uses 0.035em letter spacing and weight 450 at rest, 525 during unselected pointer preview and 700 when selected
