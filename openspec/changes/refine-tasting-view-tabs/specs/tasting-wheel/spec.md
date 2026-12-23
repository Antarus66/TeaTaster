# Spec Delta

## MODIFIED Requirements

### Requirement: Saved tasting workspace
Saved tasting review SHALL open on Full wheel and use the live tasting workspace’s paper, header proportions, wheel placement and responsive panels. Full wheel SHALL show read-only tea details, the complete historical wheel and recorded selections. Browsing SHALL fit the viewport with scrolling confined to the active panels.

#### Scenario: Wide review
- **WHEN** an owner follows a tea link from history or opens its saved result directly at 1440 × 900
- **THEN** a 48 px header sits above two 270 px independently scrollable panels flanking an 840 px square wheel centered at (720, 474)
- **AND** 14 px outer margins, 16 px column gaps and 6 px top and bottom insets align the hanging scrolls with the wheel
- **AND** the borderless header with its centred view tabs and workspace share a subtle paper grain, with woven green bands, fixed rollers, centered serif titles and leaf dividers on Tasting details and Selections
- **AND** the left panel shows name, available type, producer and year, localized start date in the viewer’s time zone and time through seconds, optional accessible rating, and multiline notes, with no Brewing section or related divider
- **AND** long text and many groups leave the complete wheel fitted and the review rows reachable

#### Scenario: Reading a saved tasting
- **WHEN** a viewer compares a saved tasting to live tasting with the same language, viewport, pinned wheel and highlighted IDs
- **THEN** the complete wheel retains its fitted size, position, sector colors, labels and emphasis
- **AND** the tea name heads its available facts and timestamp, the rating appears as labeled read-only stars and notes retain line breaks
- **AND** missing optional values leave no blank fields or unused separators
- **AND** there are no tea pickers, editable rating or brewing controls, tracking toggles, infusion steppers, assignment actions, removal crosses, Save tasting action or draft notices in the review
- **AND** pressing a wheel sector cannot change highlights, selections, the saved record or any draft

#### Scenario: Rollers and artwork
- **WHEN** the two scrolls have spare height
- **THEN** the hills appear below the details and above any owner footer, and the valley appears below the rows
- **WHEN** long notes or groups up to infusion 20 fill a scroll
- **THEN** its landscape shrinks or disappears independently without adding scroll distance or obscuring focus, the last row or actions
- **AND** scrolling one panel leaves its frame, the header, the wheel and the other panel in place

#### Scenario: Compact review
- **WHEN** the viewport narrows to 390 × 844 or 320 × 568
- **THEN** a paper Details switch with the tea name sits above the circular wheel, with a scrollable Selections pane below it and no document scrolling
- **AND** green edges frame the switch and horizontal rules frame the active pane without rollers, woven bands or artwork
- **AND** at 390 × 844 with Details collapsed, 16 px side insets, a 44 px switch and a 358 px square wheel match the live layout
- **WHEN** the viewer opens Details and returns to Selections
- **THEN** a single pane switches in place, the full tea name is available in Details, the wheel refits and focus stays on the switch
- **AND** rotation, panel expansion and language changes preserve the chosen filter and wheel view

#### Scenario: Intermediate and short screens
- **WHEN** a viewer rotates through 768 × 1024, 1024 × 768 and 740 × 360
- **THEN** one framed pane switches between Details and Selections below the wheel in portrait or beside it in landscape
- **AND** the wheel can shrink to fit, all content stays reachable and the chosen infusion survives the transition back to three columns

#### Scenario: Unavailable historical wheel
- **WHEN** the pinned wheel is missing or cannot be displayed
- **THEN** the viewer sees an accessible localized error with Retry while available tea details and measurements remain readable
- **AND** the review never substitutes the current wheel or changes a local draft

#### Scenario: Inspect saved profiles
- **WHEN** a viewer opens Taste profile or 3D from a saved tasting
- **THEN** the same view tabs, tracing panel and plot used during tasting display only the saved observations and original wheel
- **AND** repeated aromas use their own saved intensity in each infusion, with level 4 for each missing value, even after catalog edits or retirement
- **AND** navigating views, filtering, rotating and inspecting never change a saved observation, access a live draft for data or open the intensity editor
- **WHEN** the viewer returns to Full wheel
- **THEN** the usual read-only details, applicable owner actions and selectable review rows are available, with no simulation of resuming a saved record
- **WHEN** the historical wheel cannot be loaded
- **THEN** no projection substitutes a current wheel and the same accessible recovery, available readings and details remain usable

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
- **WHEN** the viewer switches between English and Ukrainian with a numbered row selected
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
