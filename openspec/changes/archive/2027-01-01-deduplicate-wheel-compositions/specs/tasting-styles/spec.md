## ADDED Requirements

### Requirement: Composition-correct edition previews
A current wheel preview SHALL use a deterministic sample of the composition assigned to that edition. The full wheel and both projected views MUST agree on the sample's selectable identities and artwork. Preview data MUST stay independent of personal tasting data, access and picker order.

#### Scenario: Compare current wheel examples
- **WHEN** a person views the full wheel, miniature or animated example of a current edition in the picker or administration
- **THEN** only Tea Room can use a `TeaRoom` sample and all other current editions, including Lotus folio, use a `TeaWheel` sample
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
- **THEN** its edition preview follows `TeaWheel` and cannot inherit the reference composition from an open draft
