# Spec Delta

## MODIFIED Requirements

### Requirement: Legible and operable projections
3D SHALL start with Infusions enabled where applicable and Names enabled except on Shino. Shino 3D SHALL initially hide Names to expose the glaze. The controls MUST remain independent. Both projections SHALL support accessible inspection and camera reset. All relevant observations SHALL remain available without precision pointing, colour discrimination or dragging.

#### Scenario: Read the tower
- **WHEN** the tower opens
- **THEN** visible leader labels use localized aroma names alone, with no list of infusion numbers beneath them, and separate clickable level numbers correspond to the recorded heights
- **WHEN** the viewer toggles either label set
- **THEN** only that set changes and the table remains usable even with both sets off

#### Scenario: Inspect small and overlapping targets
- **WHEN** the pointer comes within 22 CSS pixels of a plan point or 20 of a tower point, or a touch lands within 24
- **THEN** the nearest eligible point gives a bounded localized hint and a focused occurrence takes precedence for coincident hits
- **AND** keyboard and touch users can inspect each occurrence and its intensity through the panel, including points obscured by another layer

#### Scenario: Control the camera
- **WHEN** the user rotates 3D by dragging or using arrow keys, zooms a projection or resets its camera
- **THEN** markers, labels, levels and hit targets remain aligned with the same observations and reset restores framing without clearing the selection
- **AND** an orbit gesture never selects an aroma on release

#### Scenario: Inspect the glaze without text
- **WHEN** a viewer first opens Shino 3D for a tracked tasting
- **THEN** the freckled surface and available infusion numbers appear with Names off
- **WHEN** the viewer enables Names, changes the camera or traces an aroma
- **THEN** the chosen label visibility persists during inspection and the localized labels remain tied to the same observations

### Requirement: Shino Painted Petals
Shino SHALL use Painted Petals for Taste profile and Kiln freckles for Taste evolution 3D. Both views MUST preserve the detailed Shino rim angles, recorded strengths and infusion assignments.

#### Scenario: Read a Shino profile
- **WHEN** a taster opens Taste profile on Shino
- **THEN** the profile shows translucent colored petals over a warm ceramic ground with fine crackle sampled from the Full wheel
- **AND** each measured point appears as an irregular iron-colored brush mark without a line joining the petal tips
- **AND** the marks and petals remain visible while the texture loads or if it cannot be decoded

#### Scenario: Inspect successive infusions
- **WHEN** the taster switches to Taste evolution 3D
- **THEN** one opaque fluted body joins the glazed ridges of the drawable infusions at their measured heights on a shallow ceramic saucer
- **AND** rotating, zooming and selecting an infusion preserve the alignment of fired freckles, inspection targets and visible annotation lines

#### Scenario: Reopen a Shino tasting
- **WHEN** the owner saves a tasting on Shino and later reloads its review
- **THEN** both projections use the pinned Shino edition and the saved measurements even if the current default differs

## ADDED Requirements

### Requirement: Shino Kiln freckles

Shino 3D SHALL show a warm crackle glaze over opaque clay. Each drawable infusion MUST have one gently projecting glazed ridge through its measured points. Each plotted occurrence MUST have one distinct irregular iron-brown freckle with a warm halo at its true position. The wheel MUST form a three-dimensional saucer with matching glaze.

#### Scenario: Read the ceramic form
- **WHEN** a viewer rotates a Shino tasting with several measured infusions
- **THEN** one continuous, closed body winds from ridge to ridge with a softly lobed top and no visible internal layers
- **AND** hairline cracks, fine pores and warm variations stay fixed to the clay as the reflections change
- **AND** the wheel lettering follows the shallow well and rising sides, with a rounded lip, curved underside and small foot
- **AND** the saucer and body turn together with consistent depth and no second flat wheel

#### Scenario: Locate one taste
- **WHEN** the same outer aroma occurs at strengths 5, unset and 1 on infusions 1, 3 and 4
- **THEN** its three freckles lie on the published bearing at 100%, 80% and 20% of the common maximum radius and at the three recorded heights
- **AND** the body spans the empty interval without adding a ridge, freckle, inspection target or trace observation for infusion 2
- **AND** the panel still distinguishes an unset intensity from an explicit 4

#### Scenario: Change the measurements
- **WHEN** the taster rescores, adds or removes an outer observation
- **THEN** the corresponding freckle moves, appears or disappears and the affected contour follows the revised measurements
- **AND** all other measured points retain their coordinates, including points close to that bearing
- **AND** decorative pores and cracks have no selectable targets or entries in the table

#### Scenario: Start or inspect sparse data
- **WHEN** there is only one drawable group
- **THEN** the saucer carries a single low glazed contour with its freckles at the actual group height, even for one or two points
- **AND** untracked picks remain unnumbered at the existing session height, and live untracked picks and tracked infusion 1 stay at ground level
- **WHEN** no drawable outer observation exists
- **THEN** the empty presentation and applicable live guidance remain available without a fabricated body, ridge or taste mark

#### Scenario: Inspect an obscured occurrence
- **WHEN** an occurrence is on the far side of the solid
- **THEN** its freckle is hidden by the clay and the viewer can still inspect it using the table or rotate it into view
- **WHEN** a viewer selects an infusion or traces an aroma from the panel
- **THEN** the selected occurrences are identified, the remaining shape provides subdued context and clearing the selection restores the same geometry
- **AND** every occurrence remains individually available to keyboard and touch users even if marks visually overlap

#### Scenario: Recover from unavailable artwork
- **WHEN** the 3D surface cannot be displayed or its rendering context is lost
- **THEN** a localized explanation, available tasting data and a route to Full wheel remain usable without losing picks or editing the tasting
- **AND** a later successful render restores the same measurements and inspection state
