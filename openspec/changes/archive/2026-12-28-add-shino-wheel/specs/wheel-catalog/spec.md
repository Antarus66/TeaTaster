# Spec Delta

## MODIFIED Requirements

### Requirement: Reusable catalogs and free default
Administrators SHALL be able to compose wheels from independently stored families and aromas through ordered relations and designate one published free wheel as the default. Each publication MUST fix its tree, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** the stock catalog retains four free wheel identities, Glazed Cup, Tea Room, Lotus folio and Shino, with Glazed Cup as the initial default
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new stock tastings use the 136-aroma Glazed Cup publication in the same slot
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
- **WHEN** a local installation offers Tea Room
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

### Requirement: Independent Shino publication
The catalog SHALL publish Shino as a free edition with key and style `shino`, artwork version 1 and its own ordered families and subgroups. Adding Shino MUST preserve the chosen default and existing publications.

#### Scenario: Initialize the stock edition
- **WHEN** the eligible stock catalog is seeded
- **THEN** Shino contains 16 families, 44 subgroups and 136 distinct aromas, including 12 in Fresh fruit
- **AND** those aromas reuse the stock Glazed Cup aroma identities while Shino retains its own hierarchy, localized labels and colors
- **AND** repeating the seed preserves the publication identity and administrator choices

#### Scenario: Respect local retirements
- **WHEN** an installation lacks an eligible aroma required for the initial Shino publication
- **THEN** initialization skips Shino without reactivating the aroma or publishing a partial wheel
