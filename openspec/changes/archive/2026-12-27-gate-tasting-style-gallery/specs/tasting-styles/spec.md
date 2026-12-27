# Spec Delta

## MODIFIED Requirements

### Requirement: One gallery for three views
A live tasting with an available wheel and an owner's private review SHALL start on Classic and offer one Style action in the header across Full wheel, Taste profile and Taste evolution 3D only when the session enables `tasting_styles`. A choice SHALL change only presentation for the open workspace. The gallery MUST distinguish the active style, available alternatives and locked previews.

#### Scenario: Free choices
- **WHEN** a guest or account without an unlock opens Style
- **THEN** the gallery presents Classic with its original wheel, profile and tower, and Lotus folio with Petals and Open blooms as the two usable choices
- **AND** Ink currents with Brush wakes, Ink currents with Ripple pools and Mountain fan with Paper folds are the only locked entries
- **WHEN** the visitor selects Lotus folio
- **THEN** the dialog closes, the Style action names Lotus folio, and all three views use the linked presentation without another setup step

#### Scenario: Granted choices
- **WHEN** an account with the manual unlock selects any of the three additional entries
- **THEN** its corresponding wheel, 2D profile and interactive 3D artwork apply to the current tasting
- **AND** the two Ink currents choices use the same wheel and profile and differ in 3D
- **AND** no checkout, price, purchase action or automatic grant appears

#### Scenario: Continue working
- **WHEN** a taster changes an available style from a projection during inspection
- **THEN** the same view, active infusion, trace or cell, panel and valid camera settings remain selected
- **AND** navigating among the three views maintains the chosen style
- **AND** a new workspace begins on Classic and no style is written into a tasting, draft, pending save or shared link

#### Scenario: Public and unavailable states
- **WHEN** a visitor opens a public tasting or the home wheel
- **THEN** the existing Classic presentation stays available without a gallery, account lookup for styles or disclosure of owner access
- **WHEN** a wheel is missing or still loading
- **THEN** existing loading and recovery behavior remains and the gallery stays unavailable

#### Scenario: Disabled or unavailable styles
- **WHEN** the decision is false, unknown or invalidated for any guest or member, including a premium account
- **THEN** the complete Style button and gallery are absent and Classic remains available with all three views
- **WHEN** the decision becomes unavailable or false during a non-Classic view or open preview
- **THEN** the workspace closes the picker and returns to Classic without losing tasting data or changing the active view
- **AND** enabling the flag again starts on Classic and still requires the entitlement for premium choices
