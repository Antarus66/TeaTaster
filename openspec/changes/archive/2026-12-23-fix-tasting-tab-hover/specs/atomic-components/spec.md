# Spec Delta

## MODIFIED Requirements

### Requirement: Controlled view and panel tabs
The shared design system SHALL offer controlled, named tab groups suitable for the three top views and the two scroll tabs. Each group SHALL expose one selected tab, a linked panel, visible focus and keyboard navigation. Activation SHALL be independent of any form submission. Hover feedback on a tasting view tab SHALL leave the group baseline, selected tab and active view unchanged.

#### Scenario: Keyboard and touch navigation
- **WHEN** focus enters a tab group
- **THEN** the selected tab is the single tab stop and assistive technology can identify the selected tab and its labelled panel
- **WHEN** the user presses Left or Right, Home or End
- **THEN** selection and focus move together within that group, wrapping at either end for arrows and reaching the first or last item for Home or End
- **AND** touch and pointer activation select the same panel and neither group implicitly changes the other

#### Scenario: Borderless tasting header
- **WHEN** the three tasting views are available
- **THEN** the header has no full-width border or enclosing pill and the fine baseline extends only across the three tabs
- **AND** each tab retains its visible wheel, radar or layers icon and its label is centred within the tab independently of the icon
- **AND** the selected tab uses stronger green lettering, a translucent green wash and a 3 px green underline at the group baseline
- **AND** the keyboard focus indicator remains distinct from selection and each target is at least 44 px high

#### Scenario: Narrow view and independent panel tabs
- **WHEN** the viewport cannot accommodate inline icons and centred names
- **THEN** the icons move above the complete centred names without clipping, overlap or a divider between header rows
- **AND** choosing Table or Infusions retains the active view and the panel's own tab treatment

#### Scenario: Hover an inactive view tab
- **WHEN** a pointer hovers over any part of an inactive view tab in a live tasting, owner review or public review
- **THEN** the label turns green and a light translucent green wash appears inside the tab with rounded top corners
- **AND** the wash stops immediately above the 1 px baseline, leaving the line and the area below it unchanged in both inline and stacked layouts
- **AND** the icon, label, focus indicator and neighbouring tabs stay in place
- **WHEN** the pointer leaves without activating the tab
- **THEN** the tab returns to its resting appearance and the current view retains its selection and focus

#### Scenario: Hover the selected tab or activate another tab
- **WHEN** the pointer moves onto the selected view tab
- **THEN** its lettering, wash and 3 px underline keep their original appearance without extra tint above or below the tab face
- **WHEN** the user activates another tab with the pointer still over it
- **THEN** the new tab shows only the selected treatment and the previous tab returns to its resting appearance

#### Scenario: Motion and touch preferences
- **WHEN** a hover-capable pointer enters or leaves an inactive tab
- **THEN** the wash fades over 140 ms, or changes immediately when reduced motion is requested
- **WHEN** the user taps anywhere in a view tab’s target on a device without hover
- **THEN** the view activates on the first tap with no lingering hover feedback
