# Spec Delta

## MODIFIED Requirements

### Requirement: Tasting workspace regions
The tasting screen SHALL reserve space for a compact, ruled header and arrange Tasting details, the original interactive circle and Infusions and selections on a plain warm background. Side panels SHALL be visually bounded and balanced around the wheel.

#### Scenario: Desktop reference
- **WHEN** the workspace opens at 1440 × 900 CSS pixels
- **THEN** below the 48 px header, two 270 px wide panels flank an 840 × 840 px wheel centered at (720, 474)
- **AND** 14 px outer side margins, 16 px column gaps and 6 px above and below the three regions keep the panels and wheel aligned
- **AND** the wheel retains its printed face, zoom, return, selection and keyboard controls
- **AND** the page fits the viewport without document scrolling

#### Scenario: Long form and long selection list
- **WHEN** the inline tea form, errors and several infusion groups exceed the available height
- **THEN** details and the picks list scroll independently with every field, the Save area and the last chip reachable
- **AND** scrolling either leaves the wheel, header and tracking controls in place

#### Scenario: Narrow portrait workspace
- **WHEN** a taster uses a 320 × 568 or 390 × 844 phone
- **THEN** a collapsed Details summary above the wheel shows the chosen tea or a localized selection prompt, with tracking controls and scrollable picks below the wheel
- **AND** expanding Details in place exposes a scrollable form for members or sign-in guidance for guests without a Save overlay or document scrolling
- **AND** returning to picks preserves form edits, wheel view, current infusion and selections

#### Scenario: Tablet and intermediate widths
- **WHEN** a taster opens a draft at 768 × 1024 or 1024 × 768
- **THEN** the wheel remains circular and centered in its own region with the controls below it in portrait or beside it in landscape
- **AND** where three readable columns do not fit, one control region switches between selections and inline Details without covering the wheel
- **AND** switching regions or rotating preserves the current infusion, pending state, edits, picks and zoom

#### Scenario: Short landscape and resizing
- **WHEN** a taster rotates to 740 × 360 or resizes across layouts
- **THEN** at 740 × 360 the wheel and a vertically scrollable control region sit side by side below the header
- **AND** throughout resizing the wheel fits its region and the user can reach Details, tracking and every pick without overlapping controls, document scrolling or lost edits

#### Scenario: Phone reference
- **WHEN** a signed-in taster opens a tracked session at 390 × 844 with Details collapsed at default zoom
- **THEN** a 48 px header, 16 px side insets, 44 px Details control and 358 px square wheel precede the infusion shortcuts, grouped picks and bottom Save area
- **AND** English and Ukrainian labels fit or wrap without obscuring choices or actions

#### Scenario: Reduced usable height
- **WHEN** the available height shrinks for a keyboard, long labels or a 320 × 568 phone
- **THEN** the wheel can shrink and the active content region can scroll to expose the focused field, error and footer
- **AND** the final chip remains operable after closing Details without overlapping the footer
