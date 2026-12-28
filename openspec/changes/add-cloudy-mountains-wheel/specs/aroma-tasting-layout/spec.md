## ADDED Requirements

### Requirement: Responsive Cloudy Mountains hierarchy
Cloudy Mountains SHALL fit its entire circle to the available wheel region. The existing companion browser SHALL provide localized, keyboard-accessible choices beside the wheel on wide screens and below it on narrow portrait screens. The workspace MUST retain its current header, details, Selections and save or review controls.

#### Scenario: Detailed face
- **WHEN** the standard wheel has more than 620 CSS pixels of available square width
- **THEN** it shows all 16 family headings, 44 subgroups and 136 individual aroma labels
- **AND** the radial aroma band sits between the subgroups and the curved family headings
- **AND** the same choices are reachable from the companion browser in publication order

#### Scenario: Compact face
- **WHEN** the standard wheel has at most 620 CSS pixels of available square width
- **THEN** all family and subgroup names remain on the face, with a small dot toward the well for each subgroup containing a visible pick
- **AND** the painted center grows proportionally while the subgroup labels remain legible on paper
- **AND** tight two-word headings such as Dried fruit wrap onto two readable arcs and retain one accessible name with both words
- **AND** individual aroma labels and narrow leaf targets leave the face
- **AND** every aroma remains reachable through the existing family browser without zooming
- **AND** live users can select, rate and remove choices while saved and shared viewers can only inspect them

#### Scenario: Resize while inspecting
- **WHEN** the viewer crosses between 620 and 621 CSS pixels, rotates a phone or switches among English, Ukrainian and Czech while inspecting Citrus
- **THEN** the inspected group, current infusion, selections and strengths stay intact
- **AND** visible labels fit their regions, focus remains reachable and there are no hidden leaf targets in the tab order
- **AND** long lists scroll within the existing panel without moving the entire document or obscuring required controls
- **AND** other wheels keep their own layout thresholds
