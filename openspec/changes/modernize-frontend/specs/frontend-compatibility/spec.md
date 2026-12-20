# Spec Delta

## Purpose

Browser behavior and production build compatibility across framework upgrades.

## ADDED Requirements

### Requirement: Production navigation
The production application SHALL serve the home and tasting routes through direct loads and client navigation, with usable account controls.

#### Scenario: Guest starts tasting
- **WHEN** a guest follows Start from / and reloads /new-degustation
- **THEN** the wheel initializes once per mount and the sign-in action remains accessible

#### Scenario: Returning user
- **WHEN** a signed-in user opens the header
- **THEN** their profile and sign-out controls are available

### Requirement: Localized interaction
The application SHALL retain active selections when switching between English and Ukrainian or resizing the chart.

#### Scenario: Locale switch
- **WHEN** a taster zooms a category, picks a leaf and changes language
- **THEN** the wheel and chip show translated labels for the same selection and the chip can still be removed

#### Scenario: Small viewport
- **WHEN** the window narrows with multiple selected chips
- **THEN** the chart fits and the chip area scrolls within the viewport
