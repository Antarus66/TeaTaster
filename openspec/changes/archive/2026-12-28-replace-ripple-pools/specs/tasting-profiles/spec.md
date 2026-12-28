## MODIFIED Requirements

### Requirement: Styled profile artwork
Lotus folio SHALL show Petals from above and Open blooms in 3D. Brush wakes and Ripple pools SHALL use distinct overhead artwork at the same measured positions. Ripple pools SHALL use small textured stones and the same blue water palette in both views. Mountain fan SHALL use Paper folds with its corresponding profile. Each design MUST preserve Classic measurements, versioned choice colors, trace and table semantics, and existing camera controls for authorized users.

#### Scenario: Lotus correspondence
- **WHEN** a Lotus infusion is viewed above and then in 3D
- **THEN** each observed aroma has a petal ending at the same measured point in the two projections, with the original bearing and strength radius
- **AND** a missing strength still plots at the existing level-four fallback and remains distinguishable from a recorded four
- **AND** changing a strength changes the corresponding tip in both views without moving other aromas or creating another observation

#### Scenario: Ink and fan correspondence
- **WHEN** an authorized taster switches between the three premium choices
- **THEN** each brush tip, ripple observation or fold tip remains anchored to the same aroma and infusion as in Classic
- **AND** the additional artwork has no separate measurement, selectable target or implied observation across an absent infusion

#### Scenario: Crowded and sparse data
- **WHEN** a projection shows All, a single note, untracked choices, coincident notes, empty groups or gaps
- **THEN** only actual outer observations are plotted and every recorded occurrence remains individually inspectable in the table
- **AND** taste, texture and character retain their existing wheel and infusion summary roles without receiving an artificial score, petal or angle
- **AND** artwork never obscures the only means of inspecting a measurement, even when labels or motion are turned off

#### Scenario: An infusion shapes its pool
- **WHEN** an aroma is added, removed or rescored in Ripple pools
- **THEN** the flat profile draws stones at the selected outer measurements and recomputes a smooth shore through them, with evenly spaced contours along each ray from the wheel center
- **AND** an empty infusion has no pool, a lone stone has a closed return and unscored notes have a distinct hatched stone
- **AND** the lake illustration is absent from the profile

#### Scenario: Compare infusions
- **WHEN** All is selected
- **THEN** nonempty infusions overlap at one center with their own shores and visible contour lines
- **AND** switching to 3D raises the surfaces above the same Ripple pools rim, retaining the level spacing, measurements, camera and inspection behavior
- **AND** the rim remains visible throughout the transition in both directions, including in the gallery preview

#### Scenario: Inspect a stone in either projection
- **WHEN** a taster points at a Ripple pools observation in Taste profile or Taste evolution 3D
- **THEN** the highlight follows the stone outline and leaves its texture or hatching visible without a circular marker inside the stone
- **AND** the same aroma, infusion and intensity remain inspectable at the original hit target
- **AND** leaving the stone restores the resting artwork
