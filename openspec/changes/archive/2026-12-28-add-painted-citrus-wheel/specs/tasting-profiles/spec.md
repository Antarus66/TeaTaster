# Citrus tasting profiles

## ADDED Requirements

### Requirement: Orange peel Taste profile
A Citrus tasting SHALL show the Orange peel profile directly from above. Each visible outer aroma MUST use its midpoint on the pinned wide wheel and its effective strength on the existing five-step scale. Each observation MUST appear as a translucent citrus segment with a legible point in its versioned color. The flat drawing MUST omit strokes on the segments, interior veins and any shared contour joining different aromas.

#### Scenario: Read the print from above
- **WHEN** a viewer opens Taste profile for a Citrus tasting with several recorded infusions
- **THEN** the stepped strength guides surround the small fruit illustration on warm paper and the printed aroma rim retains its family colors
- **AND** overlapping green, amber and persimmon washes taper to the measured points, with the illustration clear of the innermost strength
- **AND** resizing, translating or tracing a subset preserves every observation's angle and radius

#### Scenario: Compare a missing strength with a recorded four
- **WHEN** one occurrence has no recorded intensity and another has an explicit four
- **THEN** both appear at four fifths of the maximum radius in both projections
- **AND** inspection, the table and accessible descriptions distinguish the unset value from the recorded four without changing the tasting

### Requirement: Orange peel Taste evolution 3D
Citrus 3D SHALL lift the same observations above the illustrated wheel according to their actual infusion numbers. The overview MUST form one translucent mesh through all the leaf tips. A closed contour around each layer MUST pass through its measured tips. The surface MUST span consecutive populated layers even if their sets of aromas differ. A line tracing one aroma MUST join only its occurrences in consecutive infusions. Decorative marks MUST have no selectable values.

#### Scenario: Join different aromas in the overview
- **WHEN** each consecutive infusion contains leaves and no aroma repeats on adjacent layers
- **THEN** the overview joins the layers with one surface and preserves the visible filled leaves inside it
- **AND** the mesh adds no observed values, targets or individual aroma traces

#### Scenario: Follow consecutive infusions
- **WHEN** Mandarin is recorded at strengths five, four and two in infusions two, three and four
- **THEN** its trace follows a single bearing at 100%, 80% and 40% of the maximum radius on the three corresponding levels
- **AND** rotating the scene keeps the measured tips, labels, table entries and targets aligned

#### Scenario: Keep a break in the sequence
- **WHEN** infusions one and three contain visible aromas and infusion two is absent or has no drawable aromas
- **THEN** the two visible layers retain their numbered heights with no intermediate segment or connecting mesh
- **AND** when only one aroma is missing from an otherwise populated intermediate layer, the common surface continues but the isolated mesh and trace for that aroma break at that layer

#### Scenario: Inspect untracked or empty data
- **WHEN** tracking is disabled
- **THEN** both projections show only the unnumbered session data without a sequence, numbered controls or connecting mesh
- **WHEN** no visible aroma can be plotted
- **THEN** the localized empty state leaves Full wheel reachable without drawing a sample observation

### Requirement: Inspect Citrus without editing
Citrus projections SHALL retain the existing synchronized selection and accessible inspection controls in live, owner and authorized public views. Every visible occurrence MUST remain inspectable without relying on color, dragging or precise pointing.

#### Scenario: Switch views with overlapping observations
- **WHEN** a viewer traces an aroma from the table or selector and switches between the two projections
- **THEN** the same trace and panel tab remain selected and each populated occurrence can be inspected separately by keyboard or touch
- **AND** clearing the trace restores the visible series without changing any score, pick or assignment

#### Scenario: Control the view on a phone or desktop
- **WHEN** a viewer toggles Names or Infusions in Citrus 3D
- **THEN** the other option remains unchanged and the observations remain accessible in the table
- **AND** zoom, keyboard rotation and camera reset preserve the current selection
- **AND** reduced motion gives the same final views without a camera sweep
