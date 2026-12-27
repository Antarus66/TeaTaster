# Spec Delta

## MODIFIED Requirements

### Requirement: Shared provider icon actions
The design system SHALL offer equally prominent provider marks on white circular faces with a visible boundary inside transparent, borderless targets of at least 44 × 44 CSS pixels. Each action SHALL have a localized accessible name, a visible keyboard focus ring and a matching tooltip on pointer hover and keyboard focus. Displaying the row SHALL require no request to a provider.

#### Scenario: Recognize and activate a provider
- **WHEN** a person encounters a provider action with pointer, keyboard, touch or assistive technology
- **THEN** its icon identifies the provider, its accessible name describes the sign-in action and the target can be activated with the current input
- **AND** hover or keyboard focus reveals the localized action name, such as “Sign in with Google”
- **AND** activating any part of the target selects that provider exactly once

#### Scenario: Identify providers in either guest entry point
- **WHEN** the guest chooser or the tasting Details footer offers sign-in
- **THEN** the visual and keyboard order is Google, Facebook and GitHub
- **AND** each face measures 40 × 40 CSS pixels and shows only its mark at rest
- **AND** the faces use Google's multicolor light icon button, the primary blue Facebook logo with white letter and the black GitHub Invertocat
- **AND** focus, hover and press leave the artwork's colors, proportions and boundary intact

#### Scenario: Use a narrow viewport or a translated interface
- **WHEN** a guest uses either entry point at 320 or 390 CSS pixels wide in English, Ukrainian or Czech
- **THEN** all three targets remain reachable without horizontal scrolling or overlap
- **AND** the localized action name is available without relying on color or pointer hover
- **AND** notices precede the actions and the provider row does not cover the tasting controls
