# Spec Delta

## ADDED Requirements

### Requirement: Shino Painted Petals
Taste profile and Taste evolution 3D SHALL use Painted Petals for the Shino edition. Both views MUST preserve the detailed Shino rim angles, recorded strengths and infusion assignments.

#### Scenario: Read a Shino profile
- **WHEN** a taster opens Taste profile on Shino
- **THEN** the profile shows translucent colored petals over a warm ceramic ground with fine crackle sampled from the Full wheel
- **AND** each measured point appears as an irregular iron-colored brush mark without a line joining the petal tips
- **AND** the marks and petals remain visible while the texture loads or if it cannot be decoded

#### Scenario: Inspect successive infusions
- **WHEN** the taster switches to Taste evolution 3D
- **THEN** each recorded infusion with measurements shows glazed petal surfaces at its measured height with the texture clipped to the surfaces
- **AND** rotating, zooming and selecting an infusion preserve the alignment of brush marks, inspection targets and visible annotation lines

#### Scenario: Reopen a Shino tasting
- **WHEN** the owner saves a tasting on Shino and later reloads its review
- **THEN** both projections use the pinned Shino edition and the saved measurements even if the current default differs
