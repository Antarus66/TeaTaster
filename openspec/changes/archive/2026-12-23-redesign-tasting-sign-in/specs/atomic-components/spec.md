# Spec Delta

## ADDED Requirements

### Requirement: Reusable paper dialog surface
The design system SHALL offer a flat, textured paper dialog with an optional decorative ink illustration, a labeled heading, a content region and a close action. It SHALL use shared theme and accessible modal behavior.

#### Scenario: Open and dismiss the paper dialog
- **WHEN** a caller opens a paper dialog
- **THEN** a flat sheet presents a title and content above its optional decorative illustration, with no scroll hardware
- **AND** keyboard focus starts on Close and stays inside the modal while it is open
- **WHEN** the user dismisses with Close or Escape
- **THEN** focus returns to the initiating control when it remains available

#### Scenario: Limited viewport
- **WHEN** a paper dialog opens on a narrow or short screen, including in Ukrainian
- **THEN** its content and actions stay reachable within the viewport and the decorative art does not obstruct them

### Requirement: Shared provider icon actions
The design system SHALL provide borderless provider icon actions with transparent surfaces at rest, at least 44 × 44 pixel targets, localized accessible names, and matching tooltips on pointer hover and keyboard focus.

#### Scenario: Recognize and activate a provider
- **WHEN** a person encounters a provider action with pointer, keyboard, touch or assistive technology
- **THEN** its icon identifies the provider, its accessible name describes the sign-in action and the target can be activated with the current input
- **AND** hover or keyboard focus reveals the localized action name, such as “Sign in with Google”
