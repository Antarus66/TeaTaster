# Spec Delta

## ADDED Requirements

### Requirement: Controlled view and panel tabs
The shared design system SHALL offer controlled, named tab groups suitable for the three top views and the two scroll tabs. Each group SHALL expose one selected tab, a linked panel, visible focus and keyboard navigation. Activation SHALL be independent of any form submission.

#### Scenario: Keyboard and touch navigation
- **WHEN** focus enters a tab group
- **THEN** the selected tab is the single tab stop and assistive technology can identify the selected tab and its labelled panel
- **WHEN** the user presses Left or Right, Home or End
- **THEN** selection and focus move together within that group, wrapping at either end for arrows and reaching the first or last item for Home or End
- **AND** touch and pointer activation select the same panel and neither group implicitly changes the other

### Requirement: Shared projection controls
The shared design system SHALL compose the trace selector, numeric and aroma selection controls, playback actions and camera controls from the themed control set. Callers SHALL supply localized labels, selection, availability and actions.

#### Scenario: Inspectable states
- **WHEN** a consumer presents an empty, traced, selected, playing, paused or disabled state
- **THEN** visible and accessible names and pressed or disabled states agree and a disabled action has no effect
- **AND** the same interactions remain usable without relying on colour alone

#### Scenario: Permanent examples
- **WHEN** a contributor opens the permanent tab and projection control examples in Storybook
- **THEN** the production controls demonstrate selection, keyboard focus, translated wrapping, long lists and unavailable actions using deterministic data and the shared theme on phone and desktop
- **AND** live and review page examples demonstrate their composition with the wheel, Selections and the projection scroll
