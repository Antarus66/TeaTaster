# Tasting profiles

## MODIFIED Requirements

### Requirement: Stable wheel coordinates
Each projected occurrence SHALL have its original outer sector midpoint as its angle, its effective intensity as its radial coordinate and its actual infusion number as its vertical coordinate. Taste profile SHALL show those points directly from above with no perspective, tilt or artificial offsets. Classic retains the same contours in both views. Styled artwork SHALL preserve the positions of every measured point.

#### Scenario: Original wheel and equal distances
- **WHEN** the pinned wheel contains 120 outer aromas and only three occur in a selected infusion
- **THEN** both projections retain all 120 positions, labels and order, with the three selected sectors at their original colours and the rest dimmed
- **AND** changing the number of selected aromas, language, filter, viewport or viewing angle leaves their underlying angles and distances unchanged
- **WHEN** a different pinned version has another outer count or order
- **THEN** the positions follow that complete version, including unselected and retired leaves

#### Scenario: Gaps and repeated identities
- **WHEN** the same aroma occurs in 1, 3 and 5, with a different aroma in 2
- **THEN** its three occurrences share an angle and the vertical separation from 3 to 5 is twice that from 1 to 2
- **AND** there is no invented infusion 4, compressed gap, averaged point or connecting wash across the gap
- **AND** 2D All retains every occurrence, including coincident points individually accessible in the table

#### Scenario: First infusion shares the wheel plane
- **WHEN** a tracked tasting is viewed in 3D
- **THEN** the aroma points and any measured contour of infusion 1 lie on the wheel plane at height zero, including when it is the only infusion
- **AND** in Classic the wash toward infusion 2 starts on that contour when both groups have points
- **AND** each recorded number n occupies height (n − 1) times a common positive step, independent of filters or tracing
- **AND** the first measured layer remains visible, selectable and aligned with its inspection targets through rotation, zoom and view transitions

#### Scenario: Missing first infusion
- **WHEN** only infusions 3 and 5 are recorded
- **THEN** their heights are two and four steps above the wheel and neither a substitute base layer nor an extra numbered control appears
- **AND** viewing either infusion from above preserves its original angle and intensity radius

### Requirement: Mist Study contours
The two Classic projections SHALL use the same deterministic Shallow folds outline for each infusion. The outline SHALL pass through the exact observations in circular order. Colour, folded faces and translucent wash SHALL remain on without configuration controls. Height SHALL encode infusion number alone.

#### Scenario: One rounded valley
- **WHEN** two angular neighbours in Classic are separated by less than half a turn, including Light honey and Osmanthus in the third reference infusion
- **THEN** the line turns smoothly at each measured peak and makes one rounded inward dip between them without a secondary bump, overshoot or crossing the centre
- **AND** unequal intensities retain their individual peak positions with no extra peak representing a nonexistent observation

#### Scenario: Sparse return
- **WHEN** a Classic contour gap spans at least half a turn, including a single aroma returning to itself, opposite points or the Dark honey to Moss return in infusion 6
- **THEN** the contour rounds the unoccupied side with positive centre clearance and an unmarked inner turn
- **AND** only actual picks provide selectable points, labels and coloured folds

#### Scenario: Colour over time
- **WHEN** adjacent numbered infusions in Classic both have aroma profiles
- **THEN** the wash follows their outlines, retaining the original tint of repeated aromas and fading one-sided occurrences
- **AND** folds and intermediate shading introduce no extra scores, infusion numbers or trace targets

## ADDED Requirements

### Requirement: Styled profile artwork
Lotus folio SHALL show the selected Petals profile from directly above and Open blooms in 3D. Ink currents SHALL offer Brush wakes and Ripple pools with one common 2D profile. Mountain fan SHALL use Paper folds with its corresponding profile. Each design MUST preserve Classic measurements, versioned choice colors, trace and table semantics, and existing camera controls for authorized users.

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
