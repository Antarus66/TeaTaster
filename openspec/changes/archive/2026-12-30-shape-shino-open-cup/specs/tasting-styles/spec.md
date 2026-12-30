# Spec Delta

## MODIFIED Requirements

### Requirement: Shino gallery preview
The Shino card SHALL use the published wheel design and the same Painted Petals profile and Kiln freckles 3D artwork as the live views. It MUST use the fixed gallery example independently of personal tastings.

#### Scenario: Preview before choosing Shino
- **WHEN** the desktop hover preview runs with motion enabled
- **THEN** the Shino illustration transitions through the Painted Petals profile and the open ceramic cup on its glazed saucer using the fixed sample
- **AND** the smooth wall, fine fired edges and iron freckles represent only the sample’s drawable infusions and outer observations
- **AND** the slightly flared lip follows the last drawable contour around a visible shaded interior
- **AND** leaving the card restores the stationary full wheel without changing the draft

#### Scenario: Keep the gallery usable without 3D motion
- **WHEN** the preview is idle, on a phone, receives touch or keyboard focus, uses reduced motion or cannot render 3D
- **THEN** the stationary Shino wheel and existing selection controls remain available
- **AND** the preview neither reads personal tasting data nor changes the selected wheel
