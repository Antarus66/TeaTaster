# tasting-styles Specification

## Purpose

Let a taster choose a coordinated visual treatment for the wheel and both profiles while keeping tasting data and paid preview examples separate.

## Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium previews.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions are selectable without payment, with Shino first, followed locally by Tea Room, Cloudy Mountains and Citrus
- **AND** production excludes Tea Room from the picker
- **AND** choosing a free edition applies its composition and corresponding artwork to all three views
- **AND** Ink currents with Brush wakes, Ripple pools and Mountain fan with Paper folds remain previews for guests, members without a grant and members without an affirmative `premium_wheels` decision

#### Scenario: Premium editions
- **WHEN** a taster opens the gallery
- **THEN** enabled Glazed Cup and Lotus folio editions appear under Premium wheels
- **AND** applying either requires the account grant and the premium_wheels release decision
- **AND** a locked edition opens a static wheel preview without changing the draft
- **WHEN** a new tasting uses a premium publication
- **THEN** the server checks both conditions before saving the selected wheel and its composition
- **AND** earlier free publications, existing results and exact save retries remain usable

#### Scenario: Granted choices
- **WHEN** a member with a `premium_styles` grant chooses an enabled premium drawing with both `tasting_styles` and `premium_wheels` enabled
- **THEN** the drawing applies to the live tasting without changing the published edition of the draft or saved tasting
- **AND** there is no checkout, price, purchase action or automatic grant
- **AND** the Brush wakes sample uses Watercolor in both projections and the Ripple pools sample retains its own artwork
- **AND** an existing local live visual grant continues to affect only the temporary presentation of the draft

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

#### Scenario: Recognize the second premium choice
- **WHEN** a taster sees the second premium option in a picker, sample or wheel label
- **THEN** its localized name is Ripple pools alone and its Full wheel has an engraved lake inside a printed aroma rim
- **AND** all versioned measurements, labels, hierarchy, selections and wheel controls remain available
- **AND** the locked sample shows matching Spring Mist images for the wheel, profile and 3D view, with the same stone treatment and water colors in both projections

### Requirement: Static previews
Every locked style sample SHALL open an image viewer explicitly identifying the Spring Mist example. The viewer MUST use only fixed sample images. It MUST remain independent of current, pending, saved, shared and previously viewed tastings.

#### Scenario: Inspect a locked style
- **WHEN** a free viewer chooses a locked style sample
- **THEN** a still of its 3D artwork appears first with options to see the sample wheel, the 2D profile and the other enabled locked designs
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
- **WHEN** a visitor opens Wheel by keyboard
- **THEN** focus enters a labeled dialog, controls identify state without color alone and the background cannot be operated
- **AND** wide screens show the enabled square free cards above the enabled square premium cards, wrapping within each section as needed, while phone cards remain horizontal rows
- **WHEN** the visitor returns from a preview or dismisses with Escape or Close
- **THEN** focus returns to the gallery or its trigger respectively, with no change to the wheel or tasting data

#### Scenario: Access changes
- **WHEN** access changes or a preview fails
- **THEN** the visitor can exit and continue with the same data and no personal tasting appears as a sample

### Requirement: Hover previews
The gallery SHALL animate only the hovered wheel illustration on wide screens using a fixed example. Clicking a locked premium entry SHALL still open the static sample viewer.

#### Scenario: Preview a wheel
- **WHEN** a pointing device hovers over any wide-screen wheel with motion allowed
- **THEN** it shows the wheel, taste profile, 3D evolution and return to the wheel while the pointer remains there
- **AND** leaving the illustration stops playback and immediately restores the stationary wheel
- **AND** no selection, local edit or tasting request occurs

#### Scenario: Static interaction
- **WHEN** the gallery is idle, on a phone, receiving a tap or keyboard focus, or reduced motion is requested
- **THEN** the wheel preview stays still and selection and sample controls remain available

### Requirement: Available wheel choices
The live picker SHALL show only enabled choices after refreshing the catalog. A hidden sample MUST be absent from the sample viewer. A visibility change MUST NOT grant premium use, alter the release flag or invalidate an existing tasting.

#### Scenario: A wheel is turned off during a tasting
- **WHEN** a taster opens the picker online with an older draft
- **THEN** current choices reflect the administrator's changes and the draft keeps its original wheel, observations and strengths
- **AND** that tasting can still be completed, retried and reviewed on the same wheel

#### Scenario: Preview subset
- **WHEN** an administrator hides one or all premium samples
- **THEN** hidden samples disappear from the picker and sample navigation
- **AND** no empty premium section remains if all premium editions and samples are hidden
- **AND** re-enabling a sample restores its visibility without changing the release decisions or the member’s grant

### Requirement: Cloudy Mountains choice and previews
Cloudy Mountains SHALL appear as a free choice with its own name, recognizable miniature of the single painted landscape and botanical rim and accessible selection state wherever the current catalog permits that choice. Its previews MUST respect the existing fixed sample, motion and access rules.

#### Scenario: Four local free choices
- **WHEN** a guest or member opens Wheel with all four local free choices enabled
- **THEN** each is reachable once without clipping, horizontal overflow, payment or a premium badge
- **AND** keyboard and touch users can choose Cloudy Mountains and return to the same live view
- **AND** the active indicator identifies Cloudy Mountains independently of Glazed Cup even though both use the same aromas

#### Scenario: Choose after recording
- **WHEN** a taster with access switches between the stock Glazed Cup and Cloudy Mountains editions after recording Lemon across two infusions
- **THEN** both occurrences retain their strengths and assignments without a removed-aroma warning
- **AND** the change stays with this draft and leaves the configured default and other drafts unchanged

#### Scenario: Preview and default
- **WHEN** an authorized administrator inspects Cloudy Mountains in wheel availability
- **THEN** its miniature shows the same Morning mist painting as the free gallery choice and its enabled and default states reflect the catalog
- **WHEN** Cloudy Mountains is the configured default and a visitor opens the home preview
- **THEN** the preview shows that drawing without a gallery and starting a new tasting uses its current publication
- **WHEN** the picker decision is absent or false
- **THEN** neither choosing a default nor resuming a Cloudy Mountains tasting enables the picker

### Requirement: Shino gallery preview
The Shino card SHALL use the published wheel design and the same Painted Petals renderer as the live views.

#### Scenario: Preview before choosing Shino
- **WHEN** the desktop hover preview runs with motion enabled
- **THEN** the Shino illustration transitions through the Painted Petals profile and 3D layers using the fixed sample
- **AND** leaving the card restores the stationary full wheel without changing the draft
