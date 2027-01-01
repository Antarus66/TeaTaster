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
- **THEN** enabled Glazed Cup, Lotus folio, Ink currents, Ripple pools and Mountain fan editions appear once each in the configured Premium wheels order
- **AND** applying any of the five requires the current account grant and an affirmative `premium_wheels` release decision
- **AND** a locked edition opens its existing static preview without changing the draft, with the established Spring Mist sample views for Ink currents, Ripple pools and Mountain fan
- **WHEN** a new tasting uses a premium publication
- **THEN** the server checks both conditions before saving the selected wheel and its composition
- **AND** earlier free publications, existing results and exact save retries remain usable

#### Scenario: Granted choices
- **WHEN** a member with a `premium_styles` grant explicitly chooses an enabled premium edition with both `tasting_styles` and `premium_wheels` enabled
- **THEN** the application obtains and validates the exact publication and pins it to the editable draft through the ordinary wheel switch
- **AND** Ink currents, Ripple pools and Mountain fan use `TeaWheel` in all three views and retain that publication on reload, save and review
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
- **WHEN** a taster sees the Ripple pools design in any position in a picker, sample or wheel label
- **THEN** its localized name is Ripple pools alone and its Full wheel has an engraved lake inside a printed aroma rim
- **AND** all versioned measurements, labels, hierarchy, selections and wheel controls remain available
- **AND** the locked sample shows matching Spring Mist images for the wheel, profile and 3D view, with the same stone treatment and water colors in both projections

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
