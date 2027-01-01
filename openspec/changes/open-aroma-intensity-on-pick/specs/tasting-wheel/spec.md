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
- **THEN** its intensity slider opens and the tip stays extended

#### Scenario: Read-only review
- **WHEN** a saved or shared wheel displays selected aromas for the visible infusion filter
- **THEN** only those selected outer aromas extend and inspecting them does not edit the tasting

### Requirement: Inspection and selection on Flowing hues
Flowing hues SHALL distinguish navigation from recording. Inspection SHALL be reversible without changing the wheel size, infusion, selections or strengths. Every aroma MUST remain reachable by keyboard, touch and pointer, with visible focus and localized accessible names and states.

#### Scenario: Open and close a group
- **WHEN** the taster opens Flowers and then Sweet blossoms
- **THEN** the active family and subgroup receive distinct emphasis and the center shows the inspected group without creating a pick
- **WHEN** the taster activates the same header or subgroup again or presses Escape while inspecting
- **THEN** the full swirl returns and focus stays on or returns to an available control

#### Scenario: Pick and remove
- **WHEN** a taster activates Orchid from the wide rim, the center or the compact list
- **THEN** Garden flowers opens and the slider edits Orchid in the current group
- **AND** Orchid joins that group if absent. Its selection appears in Selections and wherever Orchid is visible
- **AND** a selected aroma on a wide wheel has a deep fill and bold light label, the family has a dot and the rim keeps its shape
- **AND** hover, focus and slider actions preserve that selection
- **WHEN** the taster removes the last visible pick for that family
- **THEN** its recorded marker clears independently of the inspected group and other infusions

#### Scenario: Consistent measurements
- **WHEN** a taster changes language, crosses the compact layout threshold or switches among Full wheel, Taste profile and Taste evolution 3D
- **THEN** the same selected identities, canonical outer angles, intensity levels and infusion assignments feed both projections
- **AND** compact label spacing and decorative curves never change measured positions

#### Scenario: Review and historical isolation
- **WHEN** a viewer opens a saved or shared Flowing hues result after a catalog or visibility change
- **THEN** the original artwork, order, localized hierarchy, colors and recorded selections remain available for inspection and filtering without editing controls
- **AND** anonymous inspection needs only the public result and reveals no private edition, version ID, draft or selection options for other wheels
- **WHEN** an earlier result or a result with an unsupported wheel is opened
- **THEN** earlier supported artwork keeps its established rendering and an unsupported wheel shows the established recovery state without silently substituting today's wheel

### Requirement: Cloudy Mountains paper wheel
Cloudy Mountains SHALL combine the family and subgroup palette of A · Quiet with the center painting size, soft mask and lettering of B · Morning mist. One ink landscape of misty hills, trees and water SHALL remain visible at the center during inspection, recording and review. Its soft edges SHALL fade into warm paper while family colors grow clearer toward the rim. The landscape MUST be decorative and leave all actions and focus targets unobstructed.

#### Scenario: Read the complete wheel
- **WHEN** a taster opens the standard Cloudy Mountains wheel
- **THEN** Flowers is centered at noon, family captions curve around the outside in published order and subgroup names read radially
- **AND** narrow paper gaps separate families and fine internal lines distinguish adjacent subgroups on the detailed wheel
- **AND** the painted edges meet the inner color washes without a hard frame, repeated landscape, dark wash across the aroma labels, glaze swirl or mechanical markings

#### Scenario: Preserve readability if the painting is unavailable
- **WHEN** the center illustration fails to load
- **THEN** the paper, family colors, labels and selection markers remain visible
- **AND** browsing, recording where permitted and review keep their existing controls and focus order

#### Scenario: Select from the detailed rim
- **WHEN** more than 620 CSS pixels are available for the wheel
- **THEN** the rim exposes individual aromas and a family or subgroup highlights only its own band on hover
- **AND** category labels have no activation, persistent highlight or keyboard stop and Selections contains no companion choices

#### Scenario: Inspect without recording
- **WHEN** the wheel measures at most 620 CSS pixels and the taster opens Bright fruit and inspects Citrus by pointer, touch or keyboard
- **THEN** the family has a dark cap with light lettering, the subgroup has a stronger wash and bold label, and the compact list shows Lemon
- **AND** the painting remains in place and the wheel size, active infusion, observations and strengths remain unchanged
- **WHEN** the taster activates the same header or subgroup again or presses Escape while inspecting
- **THEN** the list closes, focus returns to the opener and the same choices remain recorded

#### Scenario: Record and remove one occurrence
- **WHEN** the taster activates Lemon on the detailed wheel or from the compact list
- **THEN** the slider edits Lemon in the current group
- **AND** Lemon joins that group if absent. The wheel, any open list and Selections show it as selected
- **AND** a selected detailed label has a tinted sector, bold dark lettering and an outer dot
- **AND** focus, hover, committing an intensity and dismissing the slider preserve that selection
- **WHEN** the last visible pick in Citrus is removed
- **THEN** its recorded marker clears without closing inspection or changing another infusion

### Requirement: Inspect Citrus without recording a category
Citrus SHALL allow family and subgroup navigation only on the compact wheel. Opening or closing a group there SHALL change only the inspected range. Editable Citrus tastings MUST support individual aroma selection, removal, infusion assignment and optional intensity through the existing controls.

#### Scenario: Pick on the detailed print
- **WHEN** a taster clicks Bright fruit or Citrus and then picks Lemon on the detailed rim
- **THEN** Lemon is selected and its slider opens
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
- **THEN** an eligible aroma joins the current group if absent and its intensity slider opens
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
- **WHEN** a taster activates an aroma in the dialog
- **THEN** the aroma joins the current group if absent and its slider opens inside the dialog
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
