## ADDED Requirements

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
- **AND** the locked wheel, profile and 3D images agree on Yunnan Dian Hong for current TeaWheel editions or the original example for historical editions, with the same stone treatment and water colors in both projections

### Requirement: Static previews
Every locked style sample SHALL open an image viewer explicitly identifying its fixed example. The viewer MUST use only fixed sample images. It MUST remain independent of current, pending, saved, shared and previously viewed tastings.

#### Scenario: Identify the example
- **WHEN** a viewer opens a current TeaWheel sample in English, Ukrainian or Czech
- **THEN** the localized caption identifies Yunnan Dian Hong and eight sample infusions in each view
- **AND** any separately supported earlier sample retains its own matching caption and artwork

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

### Requirement: Hover previews
The gallery SHALL animate only the hovered wheel illustration on wide screens using the standard Yunnan Dian Hong example for current TeaWheel editions and the original fixed example for other compositions. Clicking a locked premium entry SHALL still open the static sample viewer.

#### Scenario: Preview a wheel
- **WHEN** a pointing device hovers over any wide-screen wheel with motion allowed
- **THEN** it shows the wheel, taste profile, 3D evolution and return to the wheel while the pointer remains there
- **AND** leaving the illustration stops playback and immediately restores the stationary wheel
- **AND** no selection, local edit or tasting request occurs

#### Scenario: Static interaction
- **WHEN** the gallery is idle, on a phone, receiving a tap or keyboard focus, or reduced motion is requested
- **THEN** the wheel preview stays still and selection and sample controls remain available
