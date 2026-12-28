## MODIFIED Requirements

### Requirement: Reusable catalogs and free default
Administrators SHALL be able to compose wheels from independently stored families and aromas through ordered relations and designate one published free wheel as the default. Each publication MUST fix its tree, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades from a standard catalog
- **THEN** the stock catalog offers four free wheel identities for local use, Glazed Cup, Tea Room, Lotus folio and Cloudy Mountains, with Glazed Cup as the initial default
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new tastings on that wheel use the 136-aroma Glazed Cup publication in the same slot
- **AND** Tea Room preserves the established catalog and Lotus folio shares its aroma identities
- **AND** publication respects administrator visibility settings and an existing choice of default
- **AND** repeated initialization preserves edits, chosen default and existing identities
- **WHEN** an administrator associates an existing aroma with a family on another wheel
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the free alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default

### Requirement: Administrator wheel availability
Only an active staff superuser SHALL be able to inspect or change the availability controls. The administrator SHALL be able to turn each published free wheel permitted in that environment or built-in premium example on and off independently. An availability change MUST persist immediately without republishing the wheel.

#### Scenario: Wheel names on existing installations
- **WHEN** a stock edition or saved draft has the former reference name or the former name of either stock artwork version under the minimal key
- **THEN** the app shows Tea Room or Glazed Cup respectively, without rewriting the saved publication
- **AND** the original 144-aroma publication is kept for historical records only and custom names remain unchanged

#### Scenario: Tea Room availability
- **WHEN** a local installation offers all four stock free wheels
- **THEN** the picker labels the reference wheel Tea Room, including when a draft carries its original abbreviated label
- **AND** choosing it leaves the installation default unchanged
- **WHEN** production starts or an administrator tries to offer Tea Room there
- **THEN** the server excludes it from new offers and default selection while retaining pinned drafts and results
- **AND** an installation that previously defaulted to Tea Room uses the enabled Glazed Cup or another enabled free wheel on upgrade

#### Scenario: Authorization
- **WHEN** a guest, member, inactive account or staff user without superuser access requests the management page or submits its form
- **THEN** the request cannot expose administration data or change the catalog
- **AND** an administrator write without valid CSRF protection also fails

#### Scenario: Immediate change
- **WHEN** an administrator turns a nondefault wheel off and reloads the administration page
- **THEN** the switch stays off, the visible count reflects the change and repeated initialization or republication preserves the decision
- **WHEN** the administrator turns the wheel back on
- **THEN** the current publication becomes available again without changing any saved edition

#### Scenario: Preserve the default
- **WHEN** an administrator tries to disable the default or choose a disabled, premium or unpublished default
- **THEN** the change fails and a single enabled published free wheel remains the default
- **WHEN** a different enabled free default is selected
- **THEN** the previous default may be disabled even under competing updates

## ADDED Requirements

### Requirement: Independent Cloudy Mountains publication
The catalog SHALL publish Cloudy Mountains as a separate enabled free wheel with its own immutable publication and drawing. The stock edition SHALL reuse the same ordered families, subgroups, aromas, localized labels and underlying colors as stock Glazed Cup. Installing the wheel MUST preserve valid administrator decisions.

#### Scenario: Publish the standard edition
- **WHEN** a standard installation publishes Cloudy Mountains for the first time
- **THEN** it has its own identity and publication ID, distinct from Glazed Cup
- **AND** all 16 families, 44 subgroups and 136 aromas have the same stable identities and English, Ukrainian and Czech labels across the two stock drawings
- **AND** only individual aromas can carry picks and intensity, including the 12 aromas in Fresh fruit
- **AND** the existing default, hidden offers and premium restrictions remain in effect

#### Scenario: Administer the two publications separately
- **WHEN** an authorized administrator changes one wheel’s availability or publishes a later composition for that wheel
- **THEN** the other wheel keeps its publication and availability
- **AND** both earlier publications remain readable by their own IDs
- **WHEN** the administrator makes the enabled Cloudy Mountains publication the default
- **THEN** subsequent starts use it even with the picker off and no existing draft or result changes

#### Scenario: Reconcile without destroying local work
- **WHEN** setup runs again after an administrator edits or hides Cloudy Mountains
- **THEN** it preserves those edits and settings without duplicate identities, memberships or publications
- **WHEN** the first installation encounters a conflicting identity or incompatible local source memberships
- **THEN** it reports the conflict and leaves the existing catalog usable without a partial Cloudy Mountains offer
- **WHEN** publication fails partway through
- **THEN** no partially created wheel or membership is visible and a retry can safely publish once
