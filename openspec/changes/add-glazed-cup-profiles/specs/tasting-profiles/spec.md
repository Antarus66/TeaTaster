# Spec Delta

## ADDED Requirements

### Requirement: Glazed Cup projection identity
The Flowing hues publication of Glazed Cup SHALL use Pearl trails for Taste profile and Glaze ribbons for Taste evolution 3D wherever those views are available. The artwork SHALL follow the tasting's pinned wheel and vocabulary, independently of the current wheel default, picker visibility and translated display name.

#### Scenario: Inspect a current or saved tasting
- **WHEN** a guest or member inspects a live Glazed Cup tasting or an owner reopens the same saved tasting after the default wheel changes
- **THEN** the two views use the selected artwork and the original 16 families, 136 aromas, sector positions and colors
- **AND** Full wheel and the tasting's picks, intensities and brewing information remain unchanged

#### Scenario: Open a public Glazed Cup result
- **WHEN** a reader opens a shared result identified by the public Flowing hues vocabulary revision alone
- **THEN** the same two views use the shared observations without requesting private wheel details or exposing editing controls

#### Scenario: Distinguish an earlier publication
- **WHEN** the tasting uses the earlier 144-aroma wheel with the same display name or any other supported wheel
- **THEN** it retains its own artwork, measurements and interactions in both views

### Requirement: Pearl trails in Taste profile
The Glazed Cup plan SHALL show the muted wheel rim around a softly lit ivory well. Pigment SHALL taper and curl into a common swirl without sharp radial folds. A highlighted pearl SHALL mark each observed aroma at its original angle and effective intensity radius. Pigment, reflections and texture SHALL add no measurements or interactive targets.

#### Scenario: Read multiple strengths from above
- **WHEN** All includes the same aroma at levels 1, 3 and 5
- **THEN** its trail extends to the strongest visible pearl and the three observations lie at 20%, 60% and 100% of the common radius on the same bearing
- **AND** selecting the infusion rated 3 isolates that observation and its shorter trail without changing the scale

#### Scenario: Distinguish coincident observations
- **WHEN** one occurrence has no intensity and another of the same aroma has an explicit 4
- **THEN** their pearls coincide at 80% without averaging or displacement
- **AND** each remains individually inspectable through its table cell with the correct recorded or defaulted status

### Requirement: Glaze ribbons in Taste evolution 3D
The Glazed Cup tower SHALL retain the tilted glazed wheel as its base and show each pearl at its measured radius, bearing and actual infusion height. Softly twisting bands of the aroma's pigment with a narrow reflective edge SHALL connect successive observations of the same aroma only when their infusion numbers are consecutive. Neither a band nor its edge SHALL count as an observation.

#### Scenario: Preserve discontinuities
- **WHEN** an aroma occurs in infusions 1, 2, 4 and 5 and infusion 3 is missing, empty or contains only other choices
- **THEN** there are separate ribbons from 1 to 2 and from 4 to 5 for this aroma
- **AND** the distance in height between 2 and 4 is twice a single interval, even when a trace is active
- **AND** no ribbon crosses the gap or joins a different aroma

#### Scenario: Inspect a sparse or untracked tasting
- **WHEN** the only observations of a tracked aroma are in infusions 1 and 20
- **THEN** the first pearl sits on the base and the last is nineteen intervals higher with no connecting ribbon
- **WHEN** tracking is disabled
- **THEN** the session pearls appear on a single unnumbered plane without ribbons or numbered controls

#### Scenario: Leave an empty group empty
- **WHEN** a selected group has no outer aromas
- **THEN** neither projection invents a pearl, trail or connection for it
- **AND** the localized empty message, recorded groups and Full wheel remain available

### Requirement: Glazed Cup inspection and recovery
The glazed views SHALL preserve the existing trace, panel, camera and reversible transition behavior across desktop and phone layouts. Taste profile SHALL work without 3D support. An unavailable or interrupted 3D view SHALL offer a localized, accessible explanation and retry while preserving the selection and access to the tasting.

#### Scenario: Move a trace between the glazed views
- **WHEN** a viewer selects an aroma by its point, row or selector and switches views
- **THEN** every occurrence of that aroma remains emphasized and the active panel tab is retained
- **AND** selecting one populated cell focuses only that occurrence, including by keyboard or touch
- **AND** selecting an infusion isolates it in the plan and keeps other heights subdued in the tower until All restores the progression

#### Scenario: Interrupt the lift
- **WHEN** a viewer reverses a switch to 3D before the lift settles
- **THEN** the transition returns from its current pose and only the active view responds to input
- **AND** with reduced motion the destination appears without a sweep or automatic playback

#### Scenario: Recover from a failed 3D view
- **WHEN** 3D cannot start or stops rendering during inspection
- **THEN** the table, current selection, Taste profile and Full wheel remain reachable with no lost edits or substituted wheel
- **AND** a successful retry restores the glazed view for the current tasting and selection
