## ADDED Requirements

### Requirement: Lotus folio veined paper petals

Lotus folio SHALL render Taste profile and Taste evolution 3D with the same matte paper fibres as the wheel, fine curved veins and the published aroma pigments. The finish MUST preserve the measured tip, original bearing, intensity, selection and inspection target of every petal.

#### Scenario: Switching from Full wheel to Taste profile
- **WHEN** a taster opens a Lotus profile with recorded aromas
- **THEN** the overhead petals show wheel-scale paper grain clipped to their silhouettes, a fine central vein and lighter side veins without glossy highlights
- **AND** the center has no stem and the original wheel, labels and markers remain readable

#### Scenario: Opening and inspecting the blooms
- **WHEN** a taster enters 3D, rotates, zooms or selects an infusion or aroma
- **THEN** each fibre stays attached to the same part of its petal through rotation, tilt and zoom, with tips aligned to the corresponding observations
- **AND** the taster can still distinguish selected points, missing scores, recorded scores and any eligible aroma traces

#### Scenario: Paper cannot load
- **WHEN** the fibre image is pending or unavailable
- **THEN** colored matte petals, veins and interactive marks remain available in both views
- **AND** a later successful load adds the grain without resetting the camera or selection

### Requirement: One shared Lotus stem

Taste evolution 3D SHALL show one subtle, gently curved stem connecting the Lotus blooms when at least two infusion levels contain measured petals. The stem MUST be decorative and independent of aroma selection and consecutive-aroma traces.

#### Scenario: Several infusions with a gap
- **GIVEN** Lotus infusions 1, 3 and 4 have measured aromas and infusion 2 has none
- **WHEN** the taster enters 3D and rotates the scene
- **THEN** one stem connects the bases of all three blooms at their existing heights and the gap contains no invented flower, point or trace
- **AND** the stem remains visible over the lower petals throughout rotation
- **AND** the stem adds no selection target or label and does not obstruct the marks

#### Scenario: Fewer than two populated levels
- **WHEN** the Lotus scene is empty, untracked or has only one populated level
- **THEN** no connecting stem or extra bloom appears and the existing empty or single-profile presentation is preserved

#### Scenario: Returning to a flat view
- **WHEN** the taster returns from 3D to Taste profile or Full wheel
- **THEN** the stem disappears with the lift and remains absent in the settled flat view
