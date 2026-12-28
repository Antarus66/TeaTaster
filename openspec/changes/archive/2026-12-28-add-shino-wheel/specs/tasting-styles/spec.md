# Spec Delta

## MODIFIED Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium previews.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions are selectable without payment, including Glazed Cup, Tea Room, Lotus folio and Shino locally
- **AND** production excludes Tea Room from the picker
- **AND** choosing a free edition applies its composition and corresponding artwork to all three views
- **AND** Ink currents with Brush wakes, Ink currents with Ripple pools and Mountain fan with Paper folds remain preview-only until monetization is separately introduced

#### Scenario: Granted choices
- **WHEN** an account with a historical manual grant views an enabled premium choice
- **THEN** the example is available without checkout, price, purchase action or automatic grant
- **AND** the two Ink currents samples share their wheel and profile and differ in 3D

#### Scenario: Continue working
- **WHEN** a taster switches from a projection
- **THEN** the same view, active infusion, compatible selection, panel and valid camera settings remain
- **AND** navigation among the three views maintains the chosen wheel

#### Scenario: Public and unavailable states
- **WHEN** a visitor opens a public tasting, home wheel, missing wheel or loading state
- **THEN** there is no gallery or disclosure of owner access and loading and recovery remain usable

#### Scenario: Disabled or unavailable styles
- **WHEN** the decision is missing, false or invalidated, a submission is pending, or the viewer is reviewing a saved or shared tasting
- **THEN** the picker is absent and the pinned wheel remains available
- **AND** a new tasting uses the administrator's current default independently of the flag

### Requirement: Accessible selection and fallback
The gallery SHALL support English, Ukrainian and Czech, phone and desktop layouts, keyboard operation and reduced motion. Changes to access or drawing availability MUST leave the tasting usable.

#### Scenario: Open and dismiss
- **WHEN** a visitor opens Wheel by keyboard
- **THEN** focus enters a labeled dialog, controls identify state without color alone and the background cannot be operated
- **AND** wide screens show square cards for the enabled free wheels above any available premium cards, while phone cards remain horizontal rows
- **WHEN** the visitor returns from a preview or dismisses with Escape or Close
- **THEN** focus returns to the gallery or its trigger respectively, with no change to the wheel or tasting data

#### Scenario: Access changes
- **WHEN** access changes or a preview fails
- **THEN** the visitor can exit and continue with the same data and no personal tasting appears as a sample

## ADDED Requirements

### Requirement: Shino gallery preview
The Shino card SHALL use the published wheel design and the same Painted Petals renderer as the live views.

#### Scenario: Preview before choosing Shino
- **WHEN** the desktop hover preview runs with motion enabled
- **THEN** the Shino illustration transitions through the Painted Petals profile and 3D layers using the fixed sample
- **AND** leaving the card restores the stationary full wheel without changing the draft
