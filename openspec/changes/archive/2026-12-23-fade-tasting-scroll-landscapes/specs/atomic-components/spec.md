# Spec Delta

## MODIFIED Requirements

### Requirement: Closing wash yields to content
When given a landscape, a hanging scroll SHALL place it in spare space below the content and above any footer. The decoration SHALL shrink independently in each panel without changing space available for controls or increasing scroll distance.

#### Scenario: Content grows and contracts
- **WHEN** two panels show different scenes and one fills with selections, expanded fields or errors
- **THEN** its painting recedes to zero if necessary while the other panel retains its own painting
- **AND** controls, errors, focus indicators, the last item and any footer remain reachable
- **AND** removing the painting from the crowded panel leaves its scroll extent unchanged
- **WHEN** the content becomes shorter again
- **THEN** the same scene returns without resetting form values or changing the active infusion

#### Scenario: Live tasting uses the shared panel
- **WHEN** a member uses the full tasting workspace with spare room in both panels
- **THEN** the mountains and sun sit above Save and the bird valley sits below the choices without a scene selector
- **AND** switching infusions, removing a flavor or opening validation preserves wheel geometry and the current responsive control arrangement

#### Scenario: Desktop tasting landscapes reach the paper edges
- **WHEN** a desktop tasting workspace or saved tasting review shows landscapes in its hanging scrolls
- **THEN** each landscape spans the width of the paper and fades smoothly to transparency at its lower edge
- **AND** the panel heading, selection rows and form controls retain their content insets
