# Spec Delta

## MODIFIED Requirements

### Requirement: Three synchronized tasting views
A current tasting, an owner review and a public review with views available SHALL offer Full wheel, Taste profile and Taste evolution 3D in that order. The corresponding Ukrainian labels SHALL be Повне коло, Профіль смаку and Розвиток смаку 3D. The first view SHALL open by default. Both projections SHALL inspect the same tasting and retain the same selected infusion, aroma trace and panel tab when switching between them.

#### Scenario: Move from tasting to inspection and back
- **WHEN** a taster opens Taste profile from infusion 3, selects infusion 5 and switches to Taste evolution 3D
- **THEN** the plan initially highlights 3 and the tower highlights 5 with the corresponding control visible
- **WHEN** the taster returns to Full wheel
- **THEN** the live wheel and visible selection group correspond to the last explicitly chosen infusion, 5
- **AND** the trace and projection controls disappear and no pick, strength, assignment or brewing field changes

#### Scenario: Preserve the working infusion
- **WHEN** a live taster starts on infusion 3, explores All or traces an aroma across infusions without manually selecting another number
- **THEN** returning to Full wheel restores infusion 3
- **AND** changing tabs alone neither creates a draft edit nor submits a form

#### Scenario: Consistent header across tasting and review
- **WHEN** a taster or reviewer opens a view and changes the interface language
- **THEN** the three visible tab names and their accessible names follow the selected language and the active panel is labelled by its tab
- **AND** the current view, selections, focus within the tasting data and available actions remain consistent with the user's access
- **AND** public review retains the language control and exposes no private controls

#### Scenario: Preserve the drawing area
- **WHEN** the three views are available on a 1440 × 900 desktop
- **THEN** the switcher is centred in the existing 48 px borderless header and Full wheel retains its fitted 840 px diameter
- **WHEN** the header wraps on a 390 × 844 phone
- **THEN** the tabs occupy the existing second row with no additional toolbar and the fitted Full wheel retains its 358 px diameter
- **AND** all three icons and complete labels remain visible at 320 px without overlap, horizontal page scrolling or obstruction of header actions

#### Scenario: No available view group
- **WHEN** a guest sees the home preview or a public tasting is loading or unavailable
- **THEN** the header retains its normal navigation and border without an empty row or inactive view tabs

### Requirement: Stable wheel coordinates
Each projected occurrence SHALL have its original outer sector midpoint as its angle, its effective intensity as its radial coordinate and its actual infusion number as its vertical coordinate. Taste profile SHALL show the same contours and points from directly above with no perspective, tilt or artificial offsets.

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
- **THEN** the contour and aroma points of infusion 1 lie on the wheel plane at height zero, including when it is the only infusion
- **AND** the wash toward infusion 2 starts on that contour when both groups have points
- **AND** each recorded number n occupies height (n − 1) times a common positive step, independent of filters or tracing
- **AND** the first contour remains visible, selectable and aligned with its inspection targets through rotation, zoom and view transitions

#### Scenario: Missing first infusion
- **WHEN** only infusions 3 and 5 are recorded
- **THEN** their heights are two and four steps above the wheel and neither a substitute base layer nor an extra numbered control appears
- **AND** viewing either infusion from above preserves its original angle and intensity radius

### Requirement: Projection tracing panel
Only Taste profile and 3D SHALL display the wider scroll with Table and Infusions tabs, a localized aroma selector, selection summary and an All action when tracking applies. Both projections SHALL support manual inspection only, without Play, Pause or automatic infusion advancement. The scroll SHALL remain usable independently of the drawing.

#### Scenario: Trace a repeated aroma
- **WHEN** the viewer selects an aroma by its row, selector or plotted point
- **THEN** all its occurrences are emphasized with their actual infusion numbers and the two panel tabs reflect that trace
- **WHEN** the viewer selects a populated table cell
- **THEN** only that occurrence is targeted and its inspection text supplies the localized name, infusion and intensity status
- **AND** empty cells are inert and no control in this panel changes a pick or score

#### Scenario: Inspect one infusion
- **WHEN** the viewer activates a table column heading, an Infusions row or a tower number
- **THEN** that infusion is highlighted, competing aroma focus clears and the corresponding control scrolls into view
- **AND** the plan isolates that contour while the tower retains surrounding layers as subdued context
- **WHEN** the viewer activates the same number again or chooses All
- **THEN** the full progression returns without an active trace

#### Scenario: Read and play a long tasting
- **WHEN** the tasting contains recorded numbers 1, 3 and 20
- **THEN** those numbers appear in ascending order with no zero, padded numbers, placeholders for skipped groups or synthetic observations
- **AND** the last column and row remain reachable with their labels, recorded choices and any available brewing data
- **WHEN** the viewer selects 3 and waits or switches projections
- **THEN** infusion 3 remains selected until the viewer changes selection and All restores the full progression
- **AND** neither projection exposes a playback button, keyboard command or automatic timer
