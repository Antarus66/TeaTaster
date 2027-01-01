# Spec Delta

## ADDED Requirements

### Requirement: Sea of mist in Taste profile
A Cloudy Mountains tasting SHALL show Sea of mist directly from above. Visible outer aromas MUST shape a blue-green bank with scalloped ink contours, curled crests and a translucent center over the mountain. Each aroma’s strongest visible reading SHALL set its crest’s reach. All its visible readings SHALL contribute to fullness. Only the original points in their versioned colors SHALL represent observations.

#### Scenario: Read a cloud from above
- **WHEN** a viewer opens All with multiple neighboring aromas
- **THEN** their crests merge into one bank above the painted wheel, with five strength guides and the landscape visible through the center
- **AND** each point retains its detailed wheel bearing and effective radius, with no extra point, label or target on a decorative curl
- **WHEN** the viewer isolates a single aroma
- **THEN** the cloud follows that aroma alone and the empty bearings acquire no extra crests

#### Scenario: Change a weaker observation
- **GIVEN** Jasmine is recorded at 3 in infusion 1 and 5 in infusion 3
- **WHEN** the taster lowers the first score to 2 on Full wheel and returns to All
- **THEN** the first point moves from 60% to 40% of the maximum radius and the Jasmine crest becomes less full
- **AND** the strongest point and reach stay at 100%, and other aromas retain their coordinates
- **AND** in 3D the first bank changes shape while the third bank retains its geometry

#### Scenario: Add and remove an aroma
- **WHEN** a taster adds a previously absent outer aroma to one infusion
- **THEN** the plan gains a crest on its bearing and that infusion’s volume grows around the new point
- **WHEN** the taster removes that pick
- **THEN** both views return to the same shapes and observations as before the addition

#### Scenario: Distinguish unset and repeated scores
- **WHEN** two readings of one aroma have an unset strength and an explicit four
- **THEN** both points lie at 80% without averaging or displacement
- **AND** each remains separately inspectable in the table with the correct strength status, and viewing the cloud records no score

### Requirement: Sea of mist in Taste evolution 3D
Cloudy Mountains SHALL show one solid cloud for each infusion with drawable observations. The picks, bearings and effective strengths MUST shape its rounded, scalloped silhouette. Each cloud MUST stay filled without holes, loops or thin strands throughout orbit. Side thickness and changing occlusion MUST come from volume within the level. Flat cards, camera-facing cutouts and extruded copies of a single outline cannot substitute for these volumes.

#### Scenario: Inspect one infusion
- **WHEN** an infusion contains observations on widely separated bearings and the viewer orbits it
- **THEN** its lobes merge into one filled body with no visible openings, hollow rings or connecting lines of mist
- **AND** changing one observation reshapes the body while the remaining measured points stay in place

#### Scenario: Orbit clouds above the wheel
- **WHEN** a viewer rotates a multi-infusion tasting from the front to the side and tilts toward overhead
- **THEN** billows pass in front of one another, reveal previously hidden surfaces and retain rounded thickness from the side
- **AND** the same measured points, leaders, level controls and inspection targets stay aligned above the tilted Cloudy Mountains wheel
- **AND** an orbit does not activate a point on release

#### Scenario: Recognize the overhead illustration in the tower
- **WHEN** a viewer turns and tilts a populated infusion
- **THEN** the painted scallops, pale highlights and blue-green ink curls follow the rounded surface and disappear behind nearer billows
- **AND** the painted detail leaves the silhouette filled and keeps measured points visible at their original locations

#### Scenario: Preserve discontinuities
- **WHEN** the same aroma occurs in infusions 1, 3 and 20 with no other observations
- **THEN** its points sit on the wheel, two intervals above it and nineteen intervals above it at one bearing
- **AND** the clouds leave open gaps across missing infusions, with no connecting wash, substitute bank or extra numbered control
- **WHEN** an intervening group contains only inner choices
- **THEN** it contributes no cloud or measured point

#### Scenario: Inspect a session or an empty group
- **WHEN** tracking is off
- **THEN** both views use only the unnumbered session picks at their existing placement, with no hidden assignments or numbered controls
- **WHEN** the visible selection has no drawable occurrences
- **THEN** its localized empty state leaves the other groups and Full wheel reachable without a synthetic cloud or sample point

### Requirement: Sea of mist inspection and continuity
Sea of mist SHALL follow the resolved Cloudy Mountains drawing in live, owner and authorized public views across phone and desktop layouts. Both views MUST keep the shared read-only tracing panel, accessible inspection, reversible transitions, camera controls and recovery behavior. Taste profile MUST remain usable independently of the 3D renderer.

#### Scenario: Inspect through a change of view
- **WHEN** a viewer chooses an infusion
- **THEN** only its cloud shapes the plan and the tower subdues other populated levels at their original heights
- **WHEN** the viewer traces an aroma, switches between views and focuses a populated table cell
- **THEN** the trace and panel tab survive the switch, and cell focus identifies exactly that occurrence even behind a billow
- **AND** keyboard and touch inspection, independent Names and Infusions toggles, zoom, reset and All leave tasting data unchanged

#### Scenario: Reopen a pinned result
- **WHEN** an owner or authorized visitor reopens a Cloudy Mountains result after a change of default, picker availability or language
- **THEN** the clouds use the permitted result’s pinned wheel, observations and colors with localized labels
- **AND** public review exposes no private controls or draft data
- **AND** another drawing with the same aroma collection retains its own artwork

#### Scenario: Reverse motion or recover from a rendering failure
- **WHEN** the viewer reverses a lift before it settles
- **THEN** the same mountain and measured points follow the visible pose back to the requested view without an intervening generic folded profile
- **AND** reduced motion presents the settled result immediately
- **WHEN** 3D fails during loading or inspection
- **THEN** localized recovery and retry preserve the selection and access to the panel, Taste profile and Full wheel
- **AND** a successful retry displays the current tasting without stale clouds or lost edits
