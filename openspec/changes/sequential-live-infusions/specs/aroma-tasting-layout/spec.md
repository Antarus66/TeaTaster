## MODIFIED Requirements

### Requirement: Tasting workspace regions
In Full wheel the tasting screen SHALL reserve space for a compact header that is borderless when the view tabs are present and arrange Tasting details, the original interactive circle and Selections on warm paper with a subtle fiber texture. The live workspace SHALL balance two shared Celadon silk scrolls around the wheel when three columns fit and simplify the treatment as space narrows.

#### Scenario: Desktop reference
- **WHEN** the workspace opens at 1440 × 900 CSS pixels
- **THEN** below the 48 px header, two 270 px wide panels flank an 840 × 840 px wheel centered at (720, 474)
- **AND** 14 px outer side margins, 16 px column gaps and 6 px above and below the three regions keep the panels and wheel aligned
- **AND** the wheel retains its printed face, selection and keyboard controls
- **AND** the page fits the viewport without document scrolling

#### Scenario: Paired hanging scrolls
- **WHEN** a guest or member opens the live workspace in the three-column layout
- **THEN** the header and area around the wheel share a faint, stationary paper grain
- **AND** both Tasting details and Selections use the same flat, lightly textured paper, fine vertical rules and stationary muted green silk rolls with slim brass rings at the top and bottom
- **AND** each panel keeps its centered serif title above a leaf divider, without woven bands, shaded edges or a sheet shadow
- **AND** the left panel presents sign-in guidance or lightly filled tasting fields, and the tracking checkbox sits in the left panel above a spaced divider and member brewing fields or beside guest guidance
- **AND** the right panel presents the infusion step controls, Selections guidance and badges
- **AND** the rollers stop short of the wheel and the decoration leaves all labels, focus indicators, pointer and touch targets unobstructed

#### Scenario: Reading and changing an infusion
- **WHEN** a taster switches between numbered infusions in English or Ukrainian
- **THEN** fine horizontal rules separate the groups and each centered heading sits above its centered, wrapping choices
- **AND** the current label and celadon emphasis follow the active infusion, including its empty guidance when it has no choices
- **AND** the wheel and chips retain their versioned colors and all choices remain selectable and removable in their existing contexts

#### Scenario: Ink landscapes yield to content
- **WHEN** the two scrolls have spare space
- **THEN** a faint mountain wash with a muted sun appears above the member Save area and a second valley with birds appears below the picks
- **WHEN** the form expands, an error appears or selections fill the available space
- **THEN** each landscape shrinks or disappears independently without covering content, adding scroll distance or displacing actions

#### Scenario: Long form and long selection list
- **WHEN** the inline tea form, errors and several infusion groups exceed the available height
- **THEN** details and the picks list scroll independently with every field, the Save area and the last chip reachable
- **AND** scrolling either leaves the wheel and header in place. Tracking scrolls with the left panel independently of the picks

#### Scenario: Narrow portrait workspace
- **WHEN** a taster uses a 320 × 568 or 390 × 844 phone
- **THEN** a collapsed Details summary above the wheel shows the chosen tea or a localized selection prompt, with tracking controls and scrollable picks below the wheel
- **AND** expanding Details in place exposes a scrollable form for members or sign-in guidance for guests without a Save overlay or document scrolling
- **AND** returning to picks preserves form edits, wheel view, current infusion and selections
- **AND** slim muted green side edges frame the paper summary and horizontal green rules frame the active content without rollers, woven bands or landscapes

#### Scenario: Tablet and intermediate widths
- **WHEN** a taster opens a draft at 768 × 1024 or 1024 × 768
- **THEN** the wheel remains circular and centered in its own region with the controls below it in portrait or beside it in landscape
- **AND** where three readable columns do not fit, one control region switches between selections and inline Details without covering the wheel
- **AND** only the visible control region carries the Celadon silk frame, with its ornament confined to that region in both orientations
- **AND** switching regions or rotating preserves the current infusion, pending state, edits and picks

#### Scenario: Short landscape and resizing
- **WHEN** a taster rotates to 740 × 360 or resizes across layouts
- **THEN** at 740 × 360 the wheel and a vertically scrollable control region sit side by side below the header
- **AND** throughout resizing the wheel fits its region and the user can reach Details, tracking and every pick without overlapping controls, document scrolling or lost edits

#### Scenario: Phone reference
- **WHEN** a signed-in taster opens a tracked session at 390 × 844 with Details collapsed at default browser zoom
- **THEN** a 48 px header, 16 px side insets, 44 px Details control and 358 px square wheel precede the infusion step controls, grouped picks and bottom Save area
- **AND** English and Ukrainian labels fit or wrap without obscuring choices or actions

#### Scenario: Reduced usable height
- **WHEN** the available height shrinks for a keyboard, long labels or a 320 × 568 phone
- **THEN** the wheel can shrink and the active content region can scroll to expose the focused field, error and footer
- **AND** the final chip remains operable after closing Details without overlapping the footer

#### Scenario: Live view tabs and panel boundaries
- **WHEN** a guest or member opens a current tasting
- **THEN** Full wheel is selected in the top view tabs and keeps the existing tracking, Details, selection groups, empty guidance and live badges
- **AND** selecting or removing a choice updates the correct occurrence and any explicit intensity indicator, with no tracing table or trace selector
- **WHEN** a user leaves Full wheel during an unfinished intensity gesture
- **THEN** the tentative value is cancelled and the projection uses only committed picks and scores
- **WHEN** the user inspects Taste profile or 3D
- **THEN** the Details scroll yields its space to the plot and the right scroll expands for tracing, below the plot on a narrow portrait screen
- **AND** the editing wheel, the live infusion controls and the wheel badge actions cannot receive focus or pointer events while covered
- **WHEN** the user returns with the last infusion selected
- **THEN** after the side panel narrows and its badges wrap, the active group is in view and pending, guest and member permissions remain unchanged

#### Scenario: Consistent finish across live states
- **WHEN** a guest or member opens an empty draft, adds choices, expands New tea where available, encounters validation or sees a pending save in Full wheel above 570 CSS pixels wide
- **THEN** each visible panel retains Celadon silk and its own fixed rolls without changing the wheel center, diameter, colors or labels at the same viewport and layout
- **AND** the panel finish leaves tracking, removal, sign-in, save and pending restrictions unchanged

#### Scenario: Cross the phone width
- **WHEN** a taster narrows the live workspace from 571 to 570 CSS pixels wide with either panel active
- **THEN** the phone summary and green rules replace the scroll ornament without a second panel, rollers or landscapes
- **WHEN** the taster widens the workspace again
- **THEN** Celadon silk returns on each visible live panel with the same edits, infusion, selections and strengths

#### Scenario: Keep the finish local to live Full wheel
- **WHEN** a taster leaves live Full wheel for Taste profile or 3D, or opens a saved or shared tasting
- **THEN** tracing and review panels retain their existing woven presentation wherever full scrolls are shown
- **WHEN** the taster returns to live Full wheel in the three-column layout
- **THEN** both Celadon silk panels return with the current draft and the active infusion in view
