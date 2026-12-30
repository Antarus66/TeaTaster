## ADDED Requirements

### Requirement: Beaded falls in Ripple pools

In Taste evolution 3D, Ripple pools SHALL keep the full lake, shoreline, contours, ripples and stones for each nonempty infusion visible when the viewer selects an aroma. This wheel's trace SHALL use one beaded fall per eligible consecutive pair in place of the default point-to-point line. Live, saved and authorized shared tastings SHALL use the same rendering and the tasting's pinned wheel.

#### Scenario: An aroma repeats at different strengths

- **WHEN** a tracked aroma occurs in consecutive numbered infusions at different radii
- **THEN** a tapered wash and three progressively smaller water droplets descend straight from the upper stone to the preceding infusion's height using the lake pigments
- **AND** the fall retains the upper stone's horizontal position as the camera rotates, zooms or resizes
- **AND** the lower stone remains at its measured position, with its existing inspection target

#### Scenario: Some lakes contain other aromas

- **WHEN** the viewer selects an aroma recorded in infusions 1, 2, 3, 5 and 6
- **THEN** all six nonempty lakes retain their complete outlines and ripples and the falls appear only between 1–2, 2–3 and 5–6
- **WHEN** the viewer switches to an aroma with only isolated occurrences
- **THEN** the complete lakes remain visible without any falls

#### Scenario: Leave or update a trace

- **WHEN** the viewer clears the aroma, selects a single cell or infusion, opens the overhead profile or inspects an untracked tasting
- **THEN** the scene shows no falls
- **WHEN** the viewer returns to a tracked 3D aroma selection or edits its observations
- **THEN** the current pairs determine the falls and the current measured points determine the lakes
