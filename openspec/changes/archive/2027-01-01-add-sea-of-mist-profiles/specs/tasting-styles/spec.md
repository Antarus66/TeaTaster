# Spec Delta

## ADDED Requirements

### Requirement: Sea of mist gallery preview
The Cloudy Mountains gallery illustration SHALL use the same Sea of mist profile and volumetric evolution as the tasting views during an eligible hover preview. The preview MUST use only its fixed example and preserve the existing stationary wheel, motion, access and selection rules.

#### Scenario: Preview a different tea
- **GIVEN** a taster has an editable draft with different picks from the fixed example
- **WHEN** the pointer hovers over the Cloudy Mountains illustration on a wide screen with motion enabled
- **THEN** the painted wheel transitions to the example’s scalloped mist, lifts into its rounded cloud banks and returns to the wheel
- **AND** changing the draft’s observations leaves the preview unchanged and previewing neither loads personal data nor selects a wheel

#### Scenario: Stop or suppress the preview
- **WHEN** the pointer leaves, the gallery closes, reduced motion becomes active or preview drawing fails
- **THEN** the moving clouds stop, the stationary mountain wheel is restored wherever the card remains visible and the draft stays intact
- **AND** reopening the gallery shows no leftover animation
- **WHEN** the viewer uses a phone, taps the card or navigates by keyboard
- **THEN** the still illustration and existing selection controls remain usable without starting the hover journey
