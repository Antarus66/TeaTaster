## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Composition-correct edition previews
A current wheel preview SHALL use a deterministic sample of the composition assigned to that edition. The full wheel and both projected views MUST agree on the sample's selectable identities and artwork. Preview data MUST stay independent of personal tasting data, access and picker order.

#### Scenario: Compare current wheel examples
- **WHEN** a person views the full wheel, miniature or animated example of a current edition in the picker or administration
- **THEN** the preview follows that publication’s collection even when a different named wheel uses the same design with another collection
- **AND** the standard Lotus folio example has 136 outer aromas with the Lotus captions and artwork, without the two historical inner rings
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
