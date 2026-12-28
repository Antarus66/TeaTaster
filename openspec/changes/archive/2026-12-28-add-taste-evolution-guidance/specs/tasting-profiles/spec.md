# Spec Delta

## ADDED Requirements

### Requirement: Ground-level profiles in live Taste evolution 3D

In the current tasting, the untracked profile and tracked infusion 1 SHALL place all measured aroma points and contours on the wheel plane at height zero. Their inspection targets MUST stay aligned during view transitions, rotation and zoom.

#### Scenario: Tracking off with session aromas
- **WHEN** a taster opens 3D with tracking off and drawable session aromas
- **THEN** the single profile lies directly on the wheel at height zero with its original aroma angles and intensity radii
- **AND** no infusion number, numbered control or zero label appears

#### Scenario: Switching to the first tracked infusion
- **WHEN** the same aromas and strengths are assigned to infusion 1 and the taster returns to 3D
- **THEN** the points and measured contour remain at height zero and the layer is identified as infusion 1
- **AND** selecting an empty second infusion creates no additional measured layer

#### Scenario: Later infusions retain their recorded heights
- **WHEN** infusion 2 is recorded and the taster filters the view to that infusion alone
- **THEN** infusion 2 remains one step above the wheel
- **AND** clearing the filter shows infusion 1 on the wheel and infusion 2 at the same elevated height

### Requirement: Live Taste evolution 3D guidance

The current tasting SHALL show a centered, noninteractive localized caption above the 3D wheel according to tracking and the total number of distinct recorded infusions with choices. The caption MUST remain readable on phone and desktop without blocking wheel controls or changing the profile, camera, filter or focus.

#### Scenario: Tracking disabled
- **WHEN** a taster opens Taste evolution 3D with tracking off
- **THEN** the English caption reads “Track infusions to see taste evolution in 3D.”
- **AND** any drawable session profile remains unnumbered on the wheel plane

#### Scenario: One recorded infusion
- **WHEN** tracking is enabled and only infusion 1 has choices
- **THEN** the English caption reads “Add a second infusion to see taste evolution in 3D.”
- **AND** infusion 1 remains on the wheel plane even after an empty second infusion is selected

#### Scenario: Recorded count changes
- **WHEN** a second distinct infusion gains a choice
- **THEN** neither caption appears in 3D even when filtering or tracing shows only one infusion
- **AND** removing the second infusion’s last choice restores the single-infusion caption when viewing 3D

#### Scenario: Other contexts
- **WHEN** tracking is enabled with no recorded choices, the taster leaves 3D, or someone opens an owner or public review
- **THEN** neither caption appears and existing empty states and navigation remain available

#### Scenario: Translated captions
- **WHEN** either caption is visible and the language changes to Ukrainian or Czech
- **THEN** the equivalent localized instruction appears in the same position and wraps within the available width
