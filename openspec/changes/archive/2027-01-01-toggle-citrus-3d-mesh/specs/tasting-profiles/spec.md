## MODIFIED Requirements

### Requirement: Orange peel Taste evolution 3D
Citrus 3D SHALL lift observations to their recorded infusion heights and draw a closed contour through each layer’s measured tips. The connecting mesh MUST start hidden. When enabled, one translucent overview surface MUST join the tips of consecutive populated layers, including layers with different aromas. Aroma traces MUST join only consecutive occurrences. Decorative marks MUST have no selectable values.

#### Scenario: Match each 3D leaf to its aroma point
- **WHEN** a viewer opens Taste evolution 3D with several aromas in one infusion and a repeated aroma across infusions
- **THEN** each leaf's translucent fill and outline MUST use the pinned color of the aroma point at its tip, including when tracing an aroma or isolating an infusion
- **AND** the same aroma keeps its color across infusions while the layer contours retain their infusion colors
- **AND** switching between Taste profile and Taste evolution 3D preserves each leaf’s aroma color throughout the transition

#### Scenario: Join different aromas in the overview
- **WHEN** Mesh is enabled and each consecutive infusion contains leaves and no aroma repeats on adjacent layers
- **THEN** the overview joins the layers with one surface and preserves the visible filled leaves inside it
- **AND** the mesh adds no observed values, targets or individual aroma traces

#### Scenario: Follow consecutive infusions
- **WHEN** Mandarin is recorded at strengths five, four and two in infusions two, three and four
- **THEN** its trace follows a single bearing at 100%, 80% and 40% of the maximum radius on the three corresponding levels
- **AND** rotating the scene keeps the measured tips, labels, table entries and targets aligned

#### Scenario: Keep a break in the sequence
- **WHEN** infusions one and three contain visible aromas and infusion two is absent or has no drawable aromas
- **THEN** the two visible layers retain their numbered heights with no intermediate segment or connecting mesh
- **AND** when only one aroma is missing from an otherwise populated intermediate layer, the enabled common surface continues but the isolated mesh and trace for that aroma break at that layer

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

#### Scenario: Toggle the mesh independently
- **WHEN** a viewer opens Citrus 3D in a fresh live, owner or authorized public workspace
- **THEN** the localized Mesh checkbox MUST be unchecked at the right edge of the bottom toolbar after Names and, when available, Infusions on desktop and phone
- **WHEN** the viewer checks Mesh using the label, touch or keyboard
- **THEN** eligible inter-infusion surfaces MUST appear immediately for the current overview or aroma selection
- **WHEN** the viewer clears Mesh
- **THEN** both the overview surface and any isolated segment mesh MUST be hidden while petals, layer contours, measured tips and any selected aroma trace remain visible according to the current selection
- **AND** toggling Mesh MUST preserve the camera, selected observation, Names, Infusions and tasting data

#### Scenario: Return to the same Citrus tasting
- **WHEN** the viewer enables Mesh, switches to the wheel or flat profile, then returns to Citrus 3D within the same workspace
- **THEN** the checkbox MUST be available only in Citrus 3D and retain its checked state
- **AND** opening a different tasting workspace MUST start with Mesh unchecked
