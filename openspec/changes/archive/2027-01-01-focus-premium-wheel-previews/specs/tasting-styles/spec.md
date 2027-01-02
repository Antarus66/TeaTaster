## MODIFIED Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium choices.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions are selectable without payment, in the configured order within the free section
- **AND** the initial local stock sequence is Shino, Tea Room, Cloudy Mountains and Citrus, omitting disabled editions
- **AND** production excludes Tea Room from the picker
- **AND** choosing a free edition applies its composition and corresponding artwork to all three views
- **AND** Ink currents with Brush wakes, Ripple pools and Mountain fan with Paper folds remain previews for guests, members without a grant and members without an affirmative `premium_wheels` decision

#### Scenario: Premium editions
- **WHEN** a taster opens the gallery
- **THEN** the enabled standard Glazed Cup, Lotus folio, Ink currents, Ripple pools and Mountain fan editions and any other enabled premium wheels appear once per wheel in the configured Premium wheels order
- **AND** applying any premium wheel requires the current account grant and an affirmative `premium_wheels` release decision
- **AND** a locked edition opens its own read-only Full wheel without changing the draft
- **WHEN** a new tasting uses a premium publication
- **THEN** the server checks both conditions before saving the selected wheel and its composition
- **AND** earlier free publications, existing results and exact save retries remain usable

#### Scenario: Granted choices
- **WHEN** a member with a `premium_styles` grant explicitly chooses an enabled premium edition with both `tasting_styles` and `premium_wheels` enabled
- **THEN** the application obtains and validates the exact publication and pins it to the editable draft through the ordinary wheel switch
- **AND** the initial Ink currents, Ripple pools and Mountain fan editions use `TeaWheel` in all three views and retain that publication on reload, save and review
- **AND** compatible observations and strengths survive, with the existing notice and undo for missing choices when switching from a different composition
- **AND** there is no checkout, price, purchase action or automatic grant
- **AND** the Brush wakes sample uses Watercolor in both projections and the Ripple pools sample retains its own artwork
- **AND** a previous transient visual choice cannot become a saved publication without an explicit successful switch
- **AND** stale, failed, inaccessible and pending requests cannot replace the original edition, edit another draft or grant access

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
- **GIVEN** Ripple pools is fourth in the full initial Premium wheels group
- **WHEN** a taster sees the unmodified stock Ripple pools wheel in any position in a picker, sample or wheel label
- **THEN** its localized name is Ripple pools alone and its Full wheel has an engraved lake inside a printed aroma rim
- **AND** all versioned measurements, labels, hierarchy, selections and wheel controls remain available
- **AND** the locked wheel, profile and 3D views agree on Yunnan Dian Hong for current TeaWheel editions or the original example for historical editions, with the same stone treatment and water colors in both projections

### Requirement: Hover previews
The gallery SHALL animate only the hovered wheel illustration on wide screens using the standard Yunnan Dian Hong example for current TeaWheel editions and the original fixed example for other compositions. Clicking a locked premium entry SHALL open the selected wheel on Full wheel.

#### Scenario: Preview a wheel
- **WHEN** a pointing device hovers over any wide-screen wheel with motion allowed
- **THEN** it shows the wheel, taste profile, 3D evolution and return to the wheel while the pointer remains there
- **AND** leaving the illustration stops playback and immediately restores the stationary wheel
- **AND** no selection, local edit or tasting request occurs

#### Scenario: Static interaction
- **WHEN** the gallery is idle, on a phone, receiving a tap or keyboard focus, or reduced motion is requested
- **THEN** the wheel preview stays still and selection and sample controls remain available

### Requirement: Available wheel choices
The live picker SHALL show only enabled choices after refreshing the catalog. A hidden edition and its sample MUST be absent from the picker and sample viewer. A visibility change MUST NOT grant premium use, alter the release flag or invalidate an existing tasting.

#### Scenario: A wheel is turned off during a tasting
- **WHEN** a taster opens the picker online with an older draft
- **THEN** current choices reflect the administrator's changes and the draft keeps its original wheel, observations and strengths
- **AND** that tasting can still be completed, retried and reviewed on the same wheel

#### Scenario: Preview subset
- **WHEN** an administrator hides one or all premium editions that provide locked samples
- **THEN** the picker removes hidden entries and their preview actions
- **AND** no empty premium section remains if all premium editions and samples are hidden
- **AND** re-enabling the edition restores its configured position and locked sample without changing the release decisions or the member’s grant

### Requirement: Refresh the configured picker sequence
On each successful catalog refresh, Choose a wheel SHALL display enabled choices in the administrator's order within Free wheels and Premium wheels, in that section sequence. The current-wheel response MUST convey the relative orders in its existing lists and include the enabled public keys in `premium_order` when the administrator has customized the premium group. Opening the picker MUST preserve the active wheel, tasting data, access rules and default.

#### Scenario: First offer differs from the default and active wheel
- **GIVEN** Shino is the default and a draft uses Cloudy Mountains
- **WHEN** an administrator moves Citrus first and the guest or member next opens the picker online
- **THEN** Citrus is first on desktop and phone, Cloudy Mountains remains marked active and no explicit or implicit switch occurs
- **AND** a new tasting still starts with Shino, and the draft, its selections and any saved or shared results stay unchanged

#### Scenario: Filter without sorting
- **WHEN** the configured free order is Citrus, Tea Room, Cloudy Mountains, Shino and Cloudy Mountains is disabled
- **THEN** the local picker offers Citrus, Tea Room and Shino in that order
- **AND** production offers Citrus then Shino, preserving the order of the remaining entries
- **AND** visual, reading and keyboard traversal order agree in English, Ukrainian and Czech

#### Scenario: Order all premium wheels together
- **GIVEN** the initial premium order is Glazed Cup, Lotus folio, Ink currents with Brush wakes, Ripple pools and Mountain fan with Paper folds
- **WHEN** an administrator places Ripple pools first and moves Lotus folio between Ripple pools and Ink currents
- **THEN** the next successful refresh starts the Premium wheels group with Ripple pools, Lotus folio and Ink currents in that order
- **AND** disabled previews are absent from the picker, empty groups stay hidden and restricted choices remain locked without the required grant and release decisions

#### Scenario: Read a pinned publication after reordering
- **WHEN** a client retrieves a specific published wheel after an order change
- **THEN** that version retains its original content and order inside the wheel
- **AND** the pinned response includes neither current choices nor management information

### Requirement: Composition-correct edition previews
A current wheel preview SHALL use a deterministic sample of the composition assigned to that edition. The full wheel and both projected views MUST agree on the sample's selectable identities and artwork. Preview data MUST stay independent of personal tasting data, access and picker order.

#### Scenario: Compare current wheel examples
- **WHEN** a person views the full wheel, miniature or animated example of a current edition in the picker or administration
- **THEN** the preview follows that publication’s collection even when a different named wheel uses the same design with another collection
- **AND** the standard Lotus folio example has 128 outer aromas with the Lotus captions and artwork, without the two historical inner rings
- **AND** the same design and composition appear in the corresponding current Storybook examples, with historical examples kept separately

#### Scenario: Inspect a locked edition
- **WHEN** a viewer without premium access inspects Lotus folio while a draft is open on another wheel
- **THEN** the viewer can inspect Full wheel, Taste profile and Taste evolution 3D for the same fixed current Lotus example
- **AND** changing the draft, its language or selections cannot supply any personal data to the sample
- **AND** closing the preview restores the existing gallery behavior and leaves the pinned version and observations unchanged

#### Scenario: Distinguish an edition from a temporary drawing
- **WHEN** an existing temporary style is previewed before it has a published wheel identity
- **THEN** it remains subject to the existing isolated sample and temporary drawing rules, with no new catalog choice, composition or entitlement
- **WHEN** that design receives its own current wheel publication
- **THEN** its edition preview follows its assigned collection and cannot inherit any composition from an open draft

### Requirement: Independent named offers
The picker SHALL distinguish eligible named wheels by stable identity and exact publication. Display, locking, selection, preview entry and ordering MUST support multiple wheels with the same design and collection. Reusing an illustration MUST NOT confer a grant or assign the name of another wheel.

#### Scenario: Enable and reorder a second use of Ink currents
- **GIVEN** Morning ink and Evening ink share Ink currents and `TeaWheel`
- **WHEN** an administrator enables both and moves Evening ink ahead of Morning ink
- **THEN** the next successful refresh shows both names in that order within the premium group, each with its own destination
- **AND** choosing Morning ink marks only its publication active
- **WHEN** the administrator hides Morning ink
- **THEN** Evening ink remains reachable and Morning ink leaves the picker and loses its preview action without changing a pinned draft

#### Scenario: Inspect two collections with one design
- **WHEN** an administrator assigns a design supported on both collections to two different named wheels
- **THEN** each current preview uses the matching composition and supported artwork, including the correct rings and available identities
- **AND** a locked visitor sees only the corresponding fixed sample with the same read-only controls
- **AND** a visitor without the release decision or required account grant cannot apply the premium design under either name

## REMOVED Requirements

### Requirement: Static previews
**Reason**: The image viewer starts in 3D, duplicates wheel selection and cannot supply camera controls.
**Migration**: Replace the viewer with the read-only preview below. Retain the fixed examples and access restrictions.

## ADDED Requirements

### Requirement: Read-only wheel preview
Each locked preview SHALL show one wheel. Only Choose a wheel SHALL offer other wheels.
The preview MUST use the shared dialog and tabs with the same order on desktop and phone.

#### Scenario: Open and reopen a preview
- **WHEN** a visitor opens Ink currents, Ripple pools, Mountain fan or Lotus folio from a locked tile
- **THEN** the dialog identifies that wheel and selects Full wheel before the first illustration appears
- **AND** the top tabs read Full wheel, Taste profile and Taste evolution 3D in that order in the active language
- **AND** the illustration follows the tabs without a second picker or an Apply action
- **WHEN** the visitor selects 3D and returns through All wheels
- **THEN** focus returns to the original tile
- **AND** reopening that wheel or another wheel starts on Full wheel with the initial camera

#### Scenario: Use the available space
- **WHEN** a visitor opens the current Ink currents example at 1440 × 900 or 390 × 844 at default text size
- **THEN** the square illustration area measures at least 720 CSS pixels or 360 CSS pixels respectively
- **AND** the rim, tabs, All wheels and Close fit without scrolling or clipping in English, Ukrainian and Czech
- **AND** smaller screens and enlarged text retain access to all controls without horizontal scrolling

#### Scenario: Compare current artwork
- **WHEN** a visitor opens the standard Ink currents publication
- **THEN** Full wheel matches the current selectable Ink currents drawing with its 128 outer aromas, grouped labels and central landscape
- **AND** both projections use Brush wakes with Watercolor
- **AND** the sample caption is absent in all views
- **AND** earlier compositions retain their matching examples, labels and rings
- **AND** Taste profile shows aroma names by default

#### Scenario: Inspect without changing a tasting
- **WHEN** a visitor changes tabs, zooms a profile, rotates the 3D view by touch, pointer or keyboard, or resets the camera
- **THEN** only the sample view changes
- **AND** no gesture reaches the draft or applies a wheel, grants access or edits observations
- **AND** changing tabs works with reduced motion and keyboard input
- **WHEN** the visitor closes the dialog with Escape or Close
- **THEN** focus returns to the gallery trigger and the original tasting, view and camera remain unchanged

#### Scenario: Sample isolation and recovery
- **WHEN** a visitor opens the same preview and locale after editing a draft or viewing another tasting
- **THEN** the same example appears without personal labels or requests for current, pending, saved, shared or previous tasting data
- **WHEN** the sample or renderer fails
- **THEN** a localized unavailable message replaces the failed view
- **AND** All wheels and Close still work without any fallback to personal data
