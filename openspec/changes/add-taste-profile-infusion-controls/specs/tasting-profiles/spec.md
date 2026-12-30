# Spec Delta

## ADDED Requirements

### Requirement: Independent Taste profile display settings
Live, owner and authorized public Taste profile views SHALL put independent Names and Infusions checkboxes at the right end of the 2D camera bar. Names SHALL start off. Infusions SHALL start on when tracking is enabled. Each projection MUST remember its own choices only for the open tasting.

#### Scenario: First entry from Full wheel
- **WHEN** a viewer opens Taste profile from infusion 3 of a tracked tasting
- **THEN** the drawing hides its printed aroma and family names, shows the infusion column and keeps infusion 3 selected
- **AND** the panel, accessible inspection text and point hints still identify aromas in the current language
- **WHEN** the viewer enables Names
- **THEN** the drawing restores the pinned design's localized labels without changing its sector order, colors, measurements, filter or zoom

#### Scenario: Keep views independent within one tasting
- **WHEN** the viewer enables Names and disables Infusions in Taste profile and first opens Taste evolution 3D
- **THEN** the tower starts with both controls enabled and retains the shared selection and panel tab
- **WHEN** the viewer changes the tower controls and revisits Taste profile via Full wheel
- **THEN** the 2D controls still show Names on and Infusions off
- **AND** changing the language, resetting the camera or revisiting 3D preserves each projection's choices
- **WHEN** the viewer reloads, closes and reopens the tasting or opens a different tasting
- **THEN** each view starts with its own defaults, without reading or writing persistent label preferences

#### Scenario: Hide only the shortcuts
- **WHEN** the viewer disables Infusions while inspecting a single infusion or tracing an aroma
- **THEN** the numbered column and its All button disappear together and cannot receive focus
- **AND** the current inspection, Names setting, camera zoom and panel controls remain available
- **WHEN** the viewer selects another infusion in the panel and enables Infusions again
- **THEN** the column reflects the new selection

### Requirement: Taste profile infusion side column
When Infusions is on and tracked choices exist, Taste profile SHALL show a vertical column to the right of the drawing with All above the ascending recorded numbers. The column MUST use the same inspection as the tracing panel and 3D view. Display controls and inspection MUST leave the tasting's observations and brewing data unchanged.

#### Scenario: Isolate one infusion and restore all
- **WHEN** a viewer chooses 5 in the column while tracing an aroma
- **THEN** only infusion 5 is shown in the plan, the trace clears, and the number, table and Infusions tab agree
- **WHEN** the viewer chooses that active group again or activates All in the column or panel
- **THEN** all recorded occurrences return, including coincident points, with no active group, cell or trace
- **AND** the column's All button is disabled while the full unfiltered profile is visible
- **WHEN** a viewer selects a single cell or aroma
- **THEN** the corresponding number or contributing numbers are indicated and All can clear the inspection

#### Scenario: Return to editing or review
- **WHEN** a live taster starts on 3, explicitly selects 5 in the column, chooses All and returns to Full wheel
- **THEN** the eligible editor resumes on 5 under the existing manual selection rule
- **AND** choosing All without choosing another number preserves the starting working infusion
- **WHEN** a reviewer returns to Full wheel after choosing All
- **THEN** the review shows all infusions without changing the saved tasting or access rights

#### Scenario: Omit unavailable numbers
- **WHEN** recorded infusions are 1, 3 and 20 and the live working number 4 is empty
- **THEN** the column offers only All, 1, 3 and 20, and 4 gains no artificial point or button
- **WHEN** a tracked tasting has no choices
- **THEN** the empty profile has no column and retains access to Full wheel
- **WHEN** tracking is off
- **THEN** only Names is offered among the two checkboxes and no numbered column or All action appears

#### Scenario: Use a short or narrow screen
- **WHEN** the viewer inspects a tasting with 20 infusions on desktop or a phone as narrow as 320 CSS pixels
- **THEN** keyboard and touch users can reach All and every number in the right column, scrolling it vertically as needed
- **AND** the column, zoom controls and localized checkboxes do not overlap one another or require horizontal page scrolling
- **AND** controls have visible focus, accessible names and discernible checked, selected and disabled states
