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

### Requirement: Sea of mist gallery preview
The Cloudy Mountains gallery illustration SHALL use the same Sea of mist profile and volumetric evolution as the tasting views during an eligible hover preview. The preview MUST use only its fixed example and preserve the existing stationary wheel, motion, access and selection rules.

#### Scenario: Preview a different tea
- **GIVEN** a taster has an editable draft with different picks from the fixed example
- **WHEN** the pointer hovers over the Cloudy Mountains illustration on a wide screen with motion enabled
- **THEN** the painted wheel transitions to the example’s scalloped mist, lifts into its rounded cloud banks and returns to the wheel
- **AND** changing the draft’s observations leaves the preview unchanged and previewing neither loads personal data nor selects a wheel

#### Scenario: Stop or suppress the preview
- **WHEN** the pointer leaves, the gallery closes, reduced motion becomes active or preview drawing fails
- **THEN** the moving clouds stop, the stationary mountain wheel is restored wherever the card remains visible and the draft stays intact
- **AND** reopening the gallery shows no leftover animation
- **WHEN** the viewer uses a phone, taps the card or navigates by keyboard
- **THEN** the still illustration and existing selection controls remain usable without starting the hover journey

### Requirement: Ink rim in the moving Cloudy Mountains preview

The Cloudy Mountains gallery preview SHALL preserve the sharp ink contour and top-only illustration of Taste evolution 3D throughout its animated tower phase.

#### Scenario: Preview and leave
- **WHEN** an eligible viewer hovers over the Cloudy Mountains illustration
- **THEN** the existing sample rises into rounded clouds with sharp outlines and illustration confined to the tops throughout motion
- **AND** leaving or losing the drawing restores the still wheel without changing the viewer's tasting or selection

#### Scenario: Suppress preview motion
- **WHEN** the viewer uses reduced motion or a touch-only phone
- **THEN** the still illustration and selection controls remain usable without starting the animation

### Requirement: Standard Yunnan Dian Hong showcase
Current TeaWheel demonstrations SHALL use one illustrative tasting of Yunnan Dian Hong, Honey and malt, revision 1. The same six aromas, 38 explicit intensities and eight numbered infusions MUST determine every showcase profile, gallery hover journey and corresponding sample image. Actual tastings and dedicated historical examples MUST retain their own observations.

#### Scenario: Follow the same leaves
- **WHEN** a viewer inspects the sample brewing record
- **THEN** the eight pours use the same 5 g of leaf, 100 ml per infusion and 90 °C water
- **AND** pours 1 through 8 last 10, 12, 15, 20, 25, 35, 50 and 75 seconds respectively
- **AND** no rinse occupies a numbered level and no producer, harvest year or rating is claimed

#### Scenario: Compare a wheel, its profile and its evolution
- **WHEN** a viewer compares the current showcase across views, supported TeaWheel drawings or languages
- **THEN** the following scores apply in infusion order, where a dash means the aroma is absent
- **AND** repeated observations retain their own number and intensity even when their markers coincide in 2D
- **AND** no extra aromas, default scores or intermediate infusions are introduced

| Aroma | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Osmanthus | 2 | 3 | 2 | 1 | – | – | – | – |
| Dried apricot | 1 | 3 | 4 | 3 | 2 | 1 | – | – |
| Dark honey | 3 | 4 | 5 | 4 | 3 | 3 | 2 | 1 |
| Bread crust | – | 1 | 2 | 3 | 2 | 1 | – | – |
| Malt | 2 | 3 | 4 | 5 | 4 | 3 | 3 | 2 |
| Cocoa powder | 1 | 2 | 2 | 3 | 4 | 3 | 2 | – |

#### Scenario: Compare the three landing examples
- **WHEN** a guest scrolls through the Ripple pools, Citrus and Cloudy Mountains examples on the landing page
- **THEN** all three use the standard Yunnan Dian Hong record in the full wheel, profile and evolution views
- **AND** all eight infusions and 38 observations appear by default
- **AND** changing an aroma on any flat wheel edits all three examples and leaves the other aromas and their scores intact. Dark honey, malt and cocoa powder remain available as shortcuts in all three views
- **AND** an aroma absent from the sample appears in the first infusion when selected
- **AND** the demonstration leaves the user's own tea and draft data unchanged

#### Scenario: Return to personal work
- **WHEN** a guest or member previews a design and returns to a new or existing tasting
- **THEN** the example creates no tea, draft, history entry, share or saved tasting
- **AND** no sample selections, notes or brewing values enter the person's record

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
