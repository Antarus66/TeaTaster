# Spec Delta

## ADDED Requirements

### Requirement: Icon-only actions
The interface SHALL provide compact centered icons with localized accessible names, visible focus, disabled states and independent touch targets of at least 44 by 44 CSS pixels.

#### Scenario: Discover and operate an action
- **WHEN** a user hovers over or keyboard-focuses an icon action
- **THEN** a localized tooltip explains its purpose and the accessible name includes the record name for row actions
- **AND** the icon is centered with no permanent text label or redundant spoken glyph
- **WHEN** an action is disabled
- **THEN** activating it causes no change
