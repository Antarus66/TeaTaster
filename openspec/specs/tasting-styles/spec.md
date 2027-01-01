# tasting-styles Specification

## Purpose

Let a taster choose a coordinated visual treatment for the wheel and both profiles while keeping tasting data and paid preview examples separate.

## Requirements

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
- **AND** a locked edition opens its existing static preview without changing the draft, with the established Spring Mist sample views for Ink currents, Ripple pools and Mountain fan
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
The live picker SHALL show only enabled choices after refreshing the catalog. A hidden edition and its sample MUST be absent from the picker and sample viewer. A visibility change MUST NOT grant premium use, alter the release flag or invalidate an existing tasting.

#### Scenario: A wheel is turned off during a tasting
- **WHEN** a taster opens the picker online with an older draft
- **THEN** current choices reflect the administrator's changes and the draft keeps its original wheel, observations and strengths
- **AND** that tasting can still be completed, retried and reviewed on the same wheel

#### Scenario: Preview subset
- **WHEN** an administrator hides one or all premium editions that provide locked samples
- **THEN** hidden samples disappear from the picker and sample navigation
- **AND** no empty premium section remains if all premium editions and samples are hidden
- **AND** re-enabling the edition restores its configured position and locked sample without changing the release decisions or the member’s grant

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
- **THEN** the landing still features Shino with Citrus and Ripple pools, none of those three is labeled Default, and Start uses the current Cloudy Mountains publication
- **WHEN** the picker decision is absent or false
- **THEN** neither choosing a default nor resuming a Cloudy Mountains tasting enables the picker

#### Scenario: Recognize the featured editions
- **WHEN** Citrus is the current default and the guest examines the captions in any of the three stages
- **THEN** the localized captions identify Citrus as free and default, Shino as free and Ripple pools as premium
- **AND** exploring the illustrations uses the fixed sample without an edition-picker or upgrade action

#### Scenario: Another configured default
- **WHEN** a different wheel is the configured default and a guest opens home
- **THEN** the same three sample drawings remain visible, only a displayed edition confirmed as the configured default can carry the Default label, and Start uses the current default publication
- **AND** the demonstration discloses no personal access decisions, grants no access to Ripple pools and leaves the chooser, locked sample viewer and live wheel availability unchanged

### Requirement: Shino gallery preview
The Shino card SHALL use the published wheel design and the same Painted Petals profile and Kiln freckles 3D artwork as the live views. It MUST use the fixed gallery example independently of personal tastings.

#### Scenario: Preview before choosing Shino
- **WHEN** the desktop hover preview runs with motion enabled
- **THEN** the Shino illustration transitions through the Painted Petals profile and the open ceramic cup on its glazed saucer using the fixed sample
- **AND** the smooth wall, fine fired edges and iron freckles represent only the sample’s drawable infusions and outer observations
- **AND** the slightly flared lip follows the last drawable contour around a visible shaded interior
- **AND** leaving the card restores the stationary full wheel without changing the draft

#### Scenario: Keep the gallery usable without 3D motion
- **WHEN** the preview is idle, on a phone, receives touch or keyboard focus, uses reduced motion or cannot render 3D
- **THEN** the stationary Shino wheel and existing selection controls remain available
- **AND** the preview neither reads personal tasting data nor changes the selected wheel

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
- **THEN** the next successful refresh starts the Premium wheels group with Ripple pools, Lotus folio and Ink currents in that order, and Ripple pools is first in sample navigation
- **AND** disabled previews are absent in both places, empty groups stay hidden and restricted choices remain locked without the required grant and release decisions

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
- **THEN** the existing static preview shows the fixed current Lotus example and cannot apply a wheel or edit a tasting
- **AND** changing the draft, its language or selections cannot supply any personal data to the sample
- **AND** closing the preview restores the existing gallery behavior and leaves the pinned version and observations unchanged

#### Scenario: Distinguish an edition from a temporary drawing
- **WHEN** an existing temporary style is previewed before it has a published wheel identity
- **THEN** it remains subject to the existing isolated sample and temporary drawing rules, with no new catalog choice, composition or entitlement
- **WHEN** that design receives its own current wheel publication
- **THEN** its edition preview follows its assigned collection and cannot inherit any composition from an open draft

### Requirement: Independent named offers
The picker SHALL distinguish eligible named wheels by stable identity and exact publication. Display, locking, selection, sample navigation and ordering MUST support multiple wheels with the same design and collection. Reusing an illustration MUST NOT confer a grant or assign the name of another wheel.

#### Scenario: Enable and reorder a second use of Ink currents
- **GIVEN** Morning ink and Evening ink share Ink currents and `TeaWheel`
- **WHEN** an administrator enables both and moves Evening ink ahead of Morning ink
- **THEN** the next successful refresh shows both names in that order within the premium group, each with its own destination
- **AND** choosing Morning ink marks only its publication active
- **WHEN** the administrator hides Morning ink
- **THEN** Evening ink remains reachable and Morning ink leaves both the picker and its sample navigation without changing a pinned draft

#### Scenario: Inspect two collections with one design
- **WHEN** an administrator assigns a design supported on both collections to two different named wheels
- **THEN** each current preview uses the matching composition and supported artwork, including the correct rings and available identities
- **AND** a locked visitor sees only the corresponding fixed sample with the same existing restrictions on interaction
- **AND** a visitor without the release decision or required account grant cannot apply the premium design under either name
