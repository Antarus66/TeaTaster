## MODIFIED Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium previews.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions including Minimalist, T room and Lotus folio are selectable without payment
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

### Requirement: Static previews
Every locked entry SHALL open an image viewer explicitly identifying the Spring Mist example. The viewer MUST use only fixed sample images. It MUST remain independent of current, pending, saved, shared and previously viewed tastings.

#### Scenario: Inspect a locked style
- **WHEN** a free viewer chooses a locked entry
- **THEN** a still of its 3D artwork appears first with options to see the sample wheel, the 2D profile and the other enabled locked designs
- **AND** rotation, zoom controls, point inspection, camera keys, playback, applying the design and editing are unavailable
- **AND** dragging or tapping the image does not move the underlying tasting or activate its controls

#### Scenario: Sample isolation and recovery
- **WHEN** the viewer edits tea details, selects different aromas, changes intensities or opens a different historical record before returning to the same preview and locale
- **THEN** the example is identical, with no tasting lookups for the preview and no personal information in its labels or requests
- **WHEN** an image fails to load
- **THEN** the viewer shows a localized unavailable state and keeps Back and Close usable without falling back to customer data

## ADDED Requirements

### Requirement: Available wheel choices
The live picker SHALL show only enabled choices after refreshing the catalog. A hidden sample MUST be absent from the sample viewer. A visibility change MUST NOT grant premium use, alter the release flag or invalidate an existing tasting.

#### Scenario: A wheel is turned off during a tasting
- **WHEN** a taster opens the picker online with an older draft
- **THEN** current choices reflect the administrator's changes and the draft keeps its original wheel, observations and strengths
- **AND** that tasting can still be completed, retried and reviewed on the same wheel

#### Scenario: Preview subset
- **WHEN** an administrator hides one or all premium samples
- **THEN** hidden samples disappear from the picker and sample navigation
- **AND** no empty premium section remains if all are hidden
- **AND** re-enabling a sample restores preview access only
