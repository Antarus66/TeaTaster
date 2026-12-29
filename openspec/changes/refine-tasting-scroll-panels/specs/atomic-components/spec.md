# Spec Delta

## MODIFIED Requirements

### Requirement: Self-contained hanging scroll panel
The design system SHALL provide an opt-in hanging scroll that accepts a localized heading and arbitrary content, with optional controls, decoration and footer. A caller SHALL be able to place it as one unit without adding separate rollers, importing private styles or reproducing internal structure. The panel SHALL accept Rolled paper, Pale bamboo and Celadon silk via `appearance` and retain Woven by default.

#### Scenario: Mount one panel independently
- **WHEN** a caller provides only a title and content in a bounded desktop region
- **THEN** the panel provides its own light paper, woven bands, shaded edges, stationary rollers and centered title with leaf divider
- **AND** omitted controls, artwork and footer leave no reserved rows
- **AND** an ordinary panel beside it retains its plain presentation

#### Scenario: Resize a scroll
- **WHEN** a caller switches any appearance to compact presentation
- **THEN** slim green rules frame the active paper and the rollers and woven bands are absent
- **AND** the caller can omit the decoration and keep the panel accessible by its localized name
- **AND** switching presentation preserves content, edits and keyboard access

#### Scenario: Choose Rolled paper independently
- **WHEN** a caller chooses Rolled paper for one noncompact scroll beside a default scroll
- **THEN** the chosen scroll shows a flat, lightly textured sheet with fine vertical rules and slim ivory rolls above and below, each with a short exposed wood tip at each end
- **AND** only the rolls show relief, with no woven bands, shaded sheet edges, dark bars or cast shadow on the sheet
- **AND** the default scroll retains its woven finish, just like a scroll explicitly set to Woven
- **AND** the same bounds and content give both finishes the same heading, leaf divider, spacing, usable area and scroll distance

#### Scenario: Switch the roller material
- **WHEN** a caller switches a desktop panel from Rolled paper to Pale bamboo or Celadon silk
- **THEN** both rolls change together to pale bamboo with sage edging or green silk with brass rings respectively
- **AND** the ruled sheet, scroll position, input value, focus and neighboring panels remain unchanged

#### Scenario: Operate a flat paper panel
- **WHEN** a user scrolls overflowing content or navigates from the first control to the last by keyboard or touch
- **THEN** both rolls stay fixed to the frame, leaving the content, focus indicators, scrollbar and footer reachable
- **AND** the decoration has no accessible name, tab stop, pointer target or motion
- **AND** the localized panel name remains available even when the visible title is hidden

#### Scenario: Missing decorative assets
- **WHEN** either roll, both rolls or the paper texture fail to load for any flat paper panel
- **THEN** the light sheet and fine side rules remain visible with readable content and no broken image indicator
- **AND** the content bounds, scroll position, focus, edits and available actions remain unchanged
