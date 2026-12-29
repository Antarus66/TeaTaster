## MODIFIED Requirements

### Requirement: One gallery for three views
The application SHALL present one Wheel action in the header across Full wheel, Taste profile and Taste evolution 3D only for editable live drafts with an affirmative tasting_styles decision. The action MUST identify the active wheel, free choices and premium choices.

#### Scenario: Free choices
- **WHEN** a guest or member opens Wheel
- **THEN** enabled free editions are selectable without payment, in the configured order within the free section
- **AND** before an administrator changes that order, the local sequence is Shino, Tea Room, Cloudy Mountains and Citrus, omitting disabled editions
- **AND** production excludes Tea Room from the picker
- **AND** choosing a free edition applies its composition and corresponding artwork to all three views
- **AND** Ink currents with Brush wakes, Ripple pools and Mountain fan with Paper folds remain previews for guests, members without a grant and members without an affirmative `premium_wheels` decision

#### Scenario: Premium editions
- **WHEN** a taster opens the gallery
- **THEN** enabled Glazed Cup and Lotus folio editions appear under Premium wheels in the same ordered group as Ink currents, Ripple pools and Mountain fan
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
- **GIVEN** Ripple pools is fourth in the full initial Premium wheels group
- **WHEN** a taster sees the Ripple pools design in any position in a picker, sample or wheel label
- **THEN** its localized name is Ripple pools alone and its Full wheel has an engraved lake inside a printed aroma rim
- **AND** all versioned measurements, labels, hierarchy, selections and wheel controls remain available
- **AND** the locked sample shows matching Spring Mist images for the wheel, profile and 3D view, with the same stone treatment and water colors in both projections

## ADDED Requirements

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
