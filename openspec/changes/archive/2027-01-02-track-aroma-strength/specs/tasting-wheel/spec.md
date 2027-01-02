# Spec Delta

## MODIFIED Requirements

### Requirement: Continuous selected outer segments
On legacy artwork with a dashed rim, the wheel SHALL extend each selected outer aroma by the radial distance between the normal color edge and the dashed ring. The segment SHALL retain its versioned fill, selection highlight and perimeter stroke continuously through the extension, with no stroke across the former edge.

#### Scenario: Selection at any wheel size
- **WHEN** a user selects one or more adjacent outer aromas on desktop or phone
- **THEN** each selected segment reaches radius 995 in the existing wheel coordinates, with the ordinary edge at 980 and the dashed ring at 965
- **AND** labels, dividers, unselected neighbors, inner rings and the fitted wheel stay in place

#### Scenario: Selection changes
- **WHEN** a pick leaves the active selection through chip removal or switching infusions
- **THEN** its full sector immediately returns to the ordinary radius
- **AND** hover or focus alone leaves the unselected sector at the ordinary radius
- **WHEN** a taster activates the extended tip of an editable aroma
- **THEN** the tip accepts the same Track strength gestures as the rest of the aroma
- **AND** the slider can open while the tip stays extended

#### Scenario: Read-only review
- **WHEN** a saved or shared wheel displays selected aromas for the visible infusion filter
- **THEN** only those selected outer aromas extend and inspecting them does not edit the tasting

### Requirement: Inspect Citrus without recording a category
Citrus SHALL allow family and subgroup navigation only on the compact wheel. Opening or closing a group there SHALL change only the inspected range. Editable Citrus tastings MUST support individual aroma selection, removal, infusion assignment and optional intensity through the existing controls.

#### Scenario: Pick on the detailed print
- **WHEN** a taster clicks Bright fruit or Citrus and then picks Lemon on the detailed rim
- **THEN** Lemon joins the active group
- **AND** the slider follows the current Track strength mode
- **AND** the detailed wheel shows the fruit in the center with the inspection closed
- **AND** the taster can reach the same aroma again by keyboard without opening a list

#### Scenario: Inspect then record
- **WHEN** the taster opens Bright fruit and Citrus within it on a compact wheel
- **THEN** the compact list exposes Bergamot, Mandarin, Lemon and Lime without recording any of them
- **WHEN** the taster selects Lemon, sets a strength and browses a different group
- **THEN** only Lemon is added for that action and its strength and infusion assignment remain unchanged
- **AND** clearing the strength retains the pick with its rating unset

#### Scenario: Inspect a result
- **WHEN** the owner or a public viewer inspects a Citrus group or filters a saved tasting by infusion
- **THEN** the wheel, Selections and any open compact list show the corresponding recorded aromas and scores, preserving unset scores
- **AND** inspection offers no way to change the recorded aromas, strengths or edition

### Requirement: Category interaction follows the visible wheel
In guest preview, live tasting and saved or public Full wheel views, a family or subgroup SHALL accept activation only when it reveals a separate presentation of individual choices. Categories MUST never count as picks. The rule SHALL follow the displayed artwork and available wheel diameter, including temporary styles.

#### Scenario: Hover a category or subcategory
- **WHEN** a pointer hovers over a family or subgroup label
- **THEN** only that label or its band receives temporary emphasis, with no change to related aromas, other sectors, inspection, current infusion or Selections
- **WHEN** the pointer leaves
- **THEN** the emphasis clears and existing selection and inspection marks remain intact

#### Scenario: No separate choices
- **WHEN** a viewer encounters a family or subgroup that reveals no separate aroma choices, including detailed Shino, Cloudy Mountains and Citrus
- **THEN** its localized label remains readable without button semantics, a pressed state, a pointer cursor or a keyboard stop
- **AND** click, tap, hold, Enter and Space on it do not select a nearby aroma, change focus to a panel, open details, start a draft, set strength or persist a highlight

#### Scenario: Navigate to choices
- **WHEN** a viewer activates a family or subgroup that exposes choices in the Glazed Cup center, a compact list or the Mountain fan list by keyboard, touch or pointer
- **THEN** those choices become available without changing any pick, strength, infusion or saved data
- **AND** only controls with a destination remain actionable, including the fan folds and excluding inert subgroup headings

#### Scenario: Preserve individual choices
- **WHEN** a taster activates an individual choice on an editable wheel
- **THEN** each eligible aroma follows the selection and slider rules for the current Track strength mode
- **AND** the chip removes its own occurrence
- **AND** each taste, texture and character toggles independently where present
- **WHEN** a viewer uses the corresponding saved or shared result
- **THEN** the same hierarchy remains readable without enabling edits

### Requirement: Compact Ink currents aroma choices
At a diameter of 620 CSS pixels or less, the grouped TeaWheel Ink currents Full wheel SHALL extend subcategory bands to the rim and offer the individual aromas through a named dialog. Each band SHALL indicate whether it contains a visible selection. Family names SHALL remain passive.

#### Scenario: Open and dismiss a group
- **WHEN** a viewer taps, clicks or uses Enter or Space on a subcategory
- **THEN** focus moves inside a dialog with its localized name, a close control and exactly its aromas in published order, in two columns on the reference phone
- **AND** the hidden individual wheel targets cannot receive focus or activation
- **WHEN** the viewer uses Escape or Close
- **THEN** focus returns to the originating band and opening or dismissing the dialog alone makes no change to the tasting

#### Scenario: Record and remove aromas
- **WHEN** a taster activates or holds an aroma in the dialog
- **THEN** the aroma follows the same Track strength rules as the wheel
- **AND** the slider opens inside the dialog when the action calls for it
- **WHEN** a taster presses Escape with the slider open
- **THEN** the dialog stays open and focus returns to that aroma
- **AND** the pressed indication, group mark and Selections reflect the committed pick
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
