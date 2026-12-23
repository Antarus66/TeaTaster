# Spec Delta

## ADDED Requirements

### Requirement: Independent ink landscapes
The design system SHALL offer a standalone, decorative landscape with at least the ten approved scenes. Consumers SHALL choose a scene by a stable name without supplying panel markup, tasting data or private styles.

#### Scenario: Render a named scene
- **WHEN** a caller renders any of hills, valley, sail, bridge, pagoda, bamboo, terraces, pine, village or plum outside a panel
- **THEN** the corresponding artwork scales proportionally across the available width with soft edges and the underlying paper showing through
- **AND** the same scene keeps its composition across redraws, language changes and reloads without external network access

#### Scenario: Decorative behavior
- **WHEN** an illustration is present, omitted or unavailable
- **THEN** it adds no announcement, tab stop, interactive target, broken image indicator or obstruction to nearby controls
- **AND** the content remains readable and operable without the illustration

### Requirement: Self-contained hanging scroll panel
The design system SHALL provide an opt-in hanging scroll that accepts a localized heading and arbitrary content, with optional controls, decoration and footer. A caller SHALL be able to place it as one unit without adding separate rollers, importing private styles or reproducing internal structure.

#### Scenario: Mount one panel independently
- **WHEN** a caller provides only a title and content in a bounded desktop region
- **THEN** the panel provides its own light paper, woven bands, shaded edges, stationary rollers and centered title with leaf divider
- **AND** omitted controls, artwork and footer leave no reserved rows
- **AND** an ordinary panel beside it retains its plain presentation

#### Scenario: Resize a scroll
- **WHEN** a caller switches to compact presentation
- **THEN** slim green rules frame the active paper and the rollers and woven bands are absent
- **AND** the caller can omit the decoration and keep the panel accessible by its localized name
- **AND** switching presentation preserves content, edits and keyboard access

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
