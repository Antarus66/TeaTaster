# Spec Delta

## ADDED Requirements

### Requirement: Fine lines for one aroma across consecutive infusions

Taste evolution 3D SHALL show fine trace lines only with infusion tracking enabled, all infusions in scope and one outer aroma traced. It SHALL draw exactly one straight line between that selection's marks at infusion numbers n and n + 1 and leave a gap if either mark is absent. Live, saved and authorized shared views SHALL use the tasting's pinned wheel for selection identity, placement and colors.

#### Scenario: Start or replace a trace
- **WHEN** a tracked tasting opens in 3D with all infusions visible and no aroma selected
- **THEN** no fine trace lines appear, including on hover
- **WHEN** the viewer selects Jasmine by its row, aroma selector or plotted point and it occurs in infusions 1 through 6
- **THEN** five fine lines follow Jasmine alone, even if other aromas also occur in all six infusions
- **WHEN** the viewer switches to Moss, recorded in 1, 2, 3, 5 and 6
- **THEN** the Jasmine lines disappear and only the Moss connections 1–2, 2–3 and 5–6 appear

#### Scenario: Keep one or more missing infusions visible as a break
- **WHEN** the traced aroma occurs in 1, 2, 5 and 6
- **THEN** the only connections are 1–2 and 5–6 with no bridge across 3 and 4
- **AND** the same break applies whether those infusions are unrecorded, empty, contain only inner choices or contain other aromas, even ones of the same family or color
- **WHEN** the only occurrences are in 1, 3 and 6
- **THEN** each occurrence remains inspectable with no line

#### Scenario: Trace the same design on different collections
- **WHEN** two named wheels use Lotus folio with different compatible collections
- **THEN** each trace follows the marks and colors of its own tasting, including when the same aroma has a different position in the other collection
- **AND** a different selection with the same translated name or a related meaning cannot fill a gap

#### Scenario: Reopen a historical tasting after the wheel changes
- **WHEN** a named wheel is renamed, reassigned or retired after a tasting is saved
- **THEN** the owner and an authorized viewer of the shared result see the original trace endpoints, gaps and artwork when they select that aroma
- **AND** an older Minimalist tasting retains its original marks while a Glazed Cup tasting retains its pearls and ribbons

#### Scenario: Leave the whole-aroma trace
- **WHEN** the viewer inspects a single infusion or a populated cell, clears the trace or chooses All
- **THEN** all fine trace lines disappear even if the surrounding infusions remain visible
- **WHEN** the viewer selects an aroma across all infusions again
- **THEN** the connections return for that aroma alone
- **AND** hiding or showing infusion labels does not change the trace

#### Scenario: Keep the trace specific to tracked 3D data
- **WHEN** the viewer moves an active trace to Taste profile and then back to Taste evolution 3D
- **THEN** the 2D view retains the aroma selection without the fine lines and the 3D view restores its valid connections
- **AND** Full wheel, untracked data and groups without drawable aromas never acquire fine trace lines

#### Scenario: Keep the marks and the wheel readable
- **WHEN** the viewer rotates, zooms or resizes a traced 3D scene
- **THEN** the fine line stays aligned with both measured marks at their actual infusion heights and displayed strengths, including equal strengths and the existing unscored fallback
- **AND** the wheel retains its underlying artwork, including any Glazed Cup ribbons or Citrus surface, without a second trace line for the same pair
- **AND** the line adds no selectable value, hides no endpoint and leaves the table, labels and inspection controls usable

#### Scenario: Update the trace with live observations
- **WHEN** an edit removes the middle occurrence of an aroma traced through 1, 2 and 3
- **THEN** both connections disappear without a new 1–3 connection
- **WHEN** the observation returns or its strength changes while the trace is active
- **THEN** the current pairs follow the updated marks and tracing itself changes no tasting data
