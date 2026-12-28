# Painted Citrus Full wheel

## ADDED Requirements

### Requirement: Citrus print
Citrus Full wheel SHALL match the selected Painted 05 reference in live and historical use. Its warm paper, transparent family washes, hairline divisions, curved uppercase serif family captions and radial subgroup labels MUST remain legible. The peeled orange, trailing peel, green leaf and two dried persimmons MUST occupy the center. The image is decorative.

#### Scenario: See the approved illustration
- **WHEN** a taster opens a complete Citrus wheel
- **THEN** the fruit appears in the clear central space surrounded by the entire hierarchy, with Floral centered at the top in the initial publication
- **AND** grain and illustrations leave controls and labels unobstructed
- **WHEN** the local image cannot load
- **THEN** the wheel retains its paper, colors, positions, accessible names and controls without requesting external artwork

#### Scenario: Read a selected sector
- **WHEN** a taster hovers, focuses, selects or removes an individual Citrus aroma
- **THEN** its emphasis changes without moving its label, neighbors, dividers or hit area
- **AND** a selection is identifiable by both weight and a visible mark even without relying on color
- **AND** keyboard focus remains distinct from selection

### Requirement: Inspect Citrus without recording a category
Opening or closing a family or subgroup SHALL change only the inspected range. Editable Citrus tastings MUST support individual aroma selection, removal, infusion assignment and optional intensity through the existing controls.

#### Scenario: Inspect then record
- **WHEN** the taster opens Fresh fruit and Citrus within it
- **THEN** the companion list exposes Bergamot, Lemon and Mandarin without recording any of them
- **WHEN** the taster selects Lemon, sets a strength and browses a different group
- **THEN** only Lemon is added for that action and its strength and infusion assignment remain unchanged
- **AND** clearing the strength retains the pick with its rating unset

#### Scenario: Inspect a result
- **WHEN** the owner or a public viewer inspects a Citrus group or filters a saved tasting by infusion
- **THEN** the wheel and list show the corresponding recorded aromas and scores, preserving unset scores
- **AND** inspection offers no way to change the recorded aromas, strengths or edition
