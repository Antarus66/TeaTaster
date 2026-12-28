## MODIFIED Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium previews.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions are selectable without payment, including Glazed Cup, Tea Room, Lotus folio and Cloudy Mountains locally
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
- **AND** wide screens show the enabled square free cards above the enabled square premium cards, wrapping within each section as needed, while phone cards remain horizontal rows
- **WHEN** the visitor returns from a preview or dismisses with Escape or Close
- **THEN** focus returns to the gallery or its trigger respectively, with no change to the wheel or tasting data

#### Scenario: Access changes
- **WHEN** access changes or a preview fails
- **THEN** the visitor can exit and continue with the same data and no personal tasting appears as a sample

## ADDED Requirements

### Requirement: Cloudy Mountains choice and previews
Cloudy Mountains SHALL appear as a free choice with its own name, recognizable miniature of the single painted landscape and botanical rim and accessible selection state wherever the current catalog permits that choice. Its previews MUST respect the existing fixed sample, motion and access rules.

#### Scenario: Four local free choices
- **WHEN** a guest or member opens Wheel with all four local stock choices enabled
- **THEN** each is reachable once without clipping, horizontal overflow, payment or a premium badge
- **AND** keyboard and touch users can choose Cloudy Mountains and return to the same live view
- **AND** the active indicator identifies Cloudy Mountains independently of Glazed Cup even though both use the same aromas

#### Scenario: Choose after recording
- **WHEN** the taster switches between the stock Glazed Cup and Cloudy Mountains editions after recording Lemon across two infusions
- **THEN** both occurrences retain their strengths and assignments without a removed-aroma warning
- **AND** the change stays with this draft and leaves the configured default and other drafts unchanged

#### Scenario: Preview and default
- **WHEN** an authorized administrator inspects Cloudy Mountains in wheel availability
- **THEN** its miniature shows the same Morning mist painting as the free gallery choice and its enabled and default states reflect the catalog
- **WHEN** Cloudy Mountains is the configured default and a visitor opens the home preview
- **THEN** the preview shows that drawing without a gallery and starting a new tasting uses its current publication
- **WHEN** the picker decision is absent or false
- **THEN** neither choosing a default nor resuming a Cloudy Mountains tasting enables the picker
