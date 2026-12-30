# Spec Delta

## MODIFIED Requirements

### Requirement: Shino Painted Petals
Shino SHALL use Painted Petals for Taste profile and Kiln freckles for Taste evolution 3D. Both views MUST preserve the detailed Shino rim angles, recorded strengths and infusion assignments.

#### Scenario: Move between the Shino wheel and Taste profile
- **WHEN** the user switches between Full wheel and Taste profile
- **THEN** the ceramic surface remains visible as the bridge and inner labels crossfade with the painted petals
- **AND** no white disc replaces the glaze during the transition

#### Scenario: Read a Shino profile
- **WHEN** a taster opens Taste profile on Shino
- **THEN** the profile shows translucent colored petals over a warm ceramic ground with fine crackle sampled from the Full wheel
- **AND** each measured point appears as an irregular iron-colored brush mark without a line joining the petal tips
- **AND** the marks and petals remain visible while the texture loads or if it cannot be decoded

#### Scenario: Inspect successive infusions
- **WHEN** the taster switches to Taste evolution 3D
- **THEN** one open ceramic cup on a shallow saucer joins the contours of the drawable infusions at their measured heights with a smooth, opaque wall
- **AND** rotating, zooming and selecting an infusion preserve the alignment of fired freckles, inspection targets and visible annotation lines

#### Scenario: Reopen a Shino tasting
- **WHEN** the owner saves a tasting on Shino and later reloads its review
- **THEN** both projections use the pinned Shino edition and the saved measurements even if the current default differs

### Requirement: Shino Kiln freckles

Shino 3D SHALL show one open cup of opaque clay with a warm crackle glaze. Each drawable infusion MUST shape the wall and have one fine fired edge through its measured points. Each plotted occurrence MUST have one distinct irregular iron-brown freckle with a warm halo at its true position. The wheel MUST form a three-dimensional saucer with matching glaze.

#### Scenario: Read the ceramic form
- **WHEN** a viewer rotates a Shino tasting with several measured infusions
- **THEN** the wall flows smoothly between measured edges without a repeated twist, stacked bulges or exposed layers
- **AND** hairline cracks, fine pores and warm variations stay fixed to the clay as the reflections change
- **AND** the wheel lettering follows the shallow well and rising sides, with a rounded lip, curved underside and small foot
- **AND** the saucer and body turn together with consistent depth and no second flat wheel

#### Scenario: Recognize the opening
- **WHEN** a viewer tilts the cup to look down into it
- **THEN** a slightly flared, rounded lip follows the last drawable contour above its measured edge and turns into a shaded inner wall
- **AND** the opening has visible depth and an opaque floor with no view through to the saucer
- **AND** the lip and interior add no infusion, score, freckle, label or inspection target

#### Scenario: Read a one-sided infusion
- **WHEN** an infusion has a gap of at least half a turn between successive tastes around the wheel
- **THEN** the wall turns back toward the center across the unoccupied sector with positive clearance around the center
- **AND** the contour extends toward the actual tastes, joining nearby tastes with soft shoulders through their measured strengths
- **WHEN** the same cluster moves to a different sector in a later infusion
- **THEN** the outline at the later height follows the new direction, even when the viewer cannot see the freckles

#### Scenario: Compare a narrow infusion with its neighbors
- **WHEN** a broad infusion narrows to tastes on one side and opens out again at the following infusion
- **THEN** the wall narrows at the middle edge and expands at the next without rounding all three levels into a common circle
- **AND** rotation, zoom, selection and locale changes preserve these contours and their orientation relative to the wheel

#### Scenario: Locate one taste
- **WHEN** the same outer aroma occurs at strengths 5, unset and 1 on infusions 1, 3 and 4
- **THEN** its three freckles lie on the published bearing at 100%, 80% and 20% of the common maximum radius and at the three recorded heights
- **AND** the body spans the empty interval without adding a fired edge, freckle, inspection target or trace observation for infusion 2
- **AND** the panel still distinguishes an unset intensity from an explicit 4

#### Scenario: Change the measurements
- **WHEN** the taster rescores, adds or removes an outer observation
- **THEN** the corresponding freckle moves, appears or disappears and the affected contour follows the revised measurements
- **AND** all other measured points retain their coordinates, including points close to that bearing
- **AND** decorative pores and cracks have no selectable targets or entries in the table

#### Scenario: Start or inspect sparse data
- **WHEN** there is only one drawable group
- **THEN** the saucer carries a low open vessel with its freckles at the actual group height, even for one or two points
- **AND** untracked picks remain unnumbered at the existing session height, and live untracked picks and tracked infusion 1 stay at ground level
- **WHEN** no drawable outer observation exists
- **THEN** the empty presentation and applicable live guidance remain available without a fabricated cup, edge or taste mark

#### Scenario: Inspect an obscured occurrence
- **WHEN** an occurrence is on the far side of the cup behind the wall or lip
- **THEN** its freckle is hidden by the clay, cannot be picked through the surface and never appears on the interior, and the viewer can still inspect it using the table or rotate it into view
- **WHEN** a viewer selects an infusion or traces an aroma from the panel
- **THEN** the selected occurrences are identified, the remaining shape provides subdued context and clearing the selection restores the same geometry
- **AND** every occurrence remains individually available to keyboard and touch users even if marks visually overlap

#### Scenario: Turn a hidden taste into view
- **WHEN** a viewer rotates a previously obscured occurrence into view and starts a trace from its freckle
- **THEN** the visible target and trace follow the same recorded occurrence as the panel
- **AND** the trace retains the existing rules for consecutive infusions and gaps as the viewer moves the camera

#### Scenario: Recover from unavailable artwork
- **WHEN** the 3D surface cannot be displayed or its rendering context is lost
- **THEN** a localized explanation, available tasting data and a route to Full wheel remain usable without losing picks or editing the tasting
- **AND** a later successful render restores the same measurements and inspection state
