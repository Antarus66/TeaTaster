# Spec Delta

## MODIFIED Requirements

### Requirement: Wheel navigation
The flat guest preview and the Full wheel view in current, saved and public tastings SHALL fit the complete circle to their region without application zoom, pan, reset or family magnification. Native browser zoom SHALL remain available. Taste profile and 3D SHALL confine camera controls to the projected scene.

#### Scenario: Narrow screen
- **WHEN** a taster taps the fruit family on a phone and then selects lemon
- **THEN** the family neither moves the wheel nor changes picks, lemon becomes selected and the header and selection chips remain usable without page scrolling

#### Scenario: Fixed wheel interaction
- **WHEN** a user navigates Full wheel in a live, saved or public tasting by keyboard, drags the wheel or uses a scroll gesture
- **THEN** no application transform occurs and no zoom or reset actions are reachable
- **AND** live leaf selection and visible keyboard focus remain available

#### Scenario: Scroll over the guest artwork
- **WHEN** a guest scrolls or swipes vertically over a sample wheel
- **THEN** the page advances the shared demonstration without capturing the gesture for individual pan, drag, zoom or family selection
- **AND** flat wheels accept deliberate aroma activation, native browser zoom remains available, and only a fully lifted 3D sample accepts independent rotation
