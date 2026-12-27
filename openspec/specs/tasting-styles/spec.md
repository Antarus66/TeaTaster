# tasting-styles Specification

## Purpose

Let a taster choose a coordinated visual treatment for the wheel and both profiles while keeping tasting data and paid preview examples separate.

## Requirements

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

### Requirement: Static previews
Every locked entry SHALL open an image viewer explicitly identifying the Spring Mist example. The viewer MUST use only fixed sample images. It MUST remain independent of current, pending, saved, shared and previously viewed tastings.

#### Scenario: Inspect a locked style
- **WHEN** a free viewer chooses a locked entry
- **THEN** a still of its 3D artwork appears first with options to see the sample wheel, the 2D profile and the other two locked designs
- **AND** rotation, zoom controls, point inspection, camera keys, playback, applying the design and editing are unavailable
- **AND** dragging or tapping the image does not move the underlying tasting or activate its controls

#### Scenario: Sample isolation and recovery
- **WHEN** the viewer edits tea details, selects different aromas, changes intensities or opens a different historical record before returning to the same preview and locale
- **THEN** the example is identical, with no tasting lookups for the preview and no personal information in its labels or requests
- **WHEN** an image fails to load
- **THEN** the viewer shows a localized unavailable state and keeps Back and Close usable without falling back to customer data

### Requirement: Accessible selection and fallback
The gallery SHALL support English, Ukrainian and Czech, phone and desktop layouts, keyboard operation and reduced motion. Changes to access or drawing availability MUST leave the tasting usable.

#### Scenario: Open and dismiss
- **WHEN** a visitor opens Style by keyboard
- **THEN** focus enters a labeled dialog, controls identify state without color alone and the background cannot be operated
- **AND** on desktop the two free options sit above the three premium cards and on phones premium choices form a vertical list
- **WHEN** the visitor returns from a preview or dismisses with Escape or Close
- **THEN** focus returns to the gallery or its trigger respectively, with no change to style or tasting data

#### Scenario: Access changes
- **WHEN** the account changes, signs out, loses its grant on session refresh or can no longer establish access for an active premium style
- **THEN** premium choices return to preview mode and the workspace switches safely to Classic without moving any personal data between accounts
- **WHEN** an additional drawing cannot render
- **THEN** Classic remains usable with the same data and the viewer receives a localized explanation
