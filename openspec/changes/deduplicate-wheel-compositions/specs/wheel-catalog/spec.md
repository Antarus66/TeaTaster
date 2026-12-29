## ADDED Requirements

### Requirement: Two shared compositions
The catalog SHALL store exactly two active compositions named `TeaWheel` and `TeaRoom`. Each MUST own a single ordered membership. All publications using the same composition revision MUST reference one shared frozen tree. Wheel-specific artwork and captions MUST NOT duplicate or override membership or order.

#### Scenario: Initialize the standard catalog
- **WHEN** a new installation finishes initialization
- **THEN** `TeaWheel` contains 16 families, 44 subgroups and 136 distinct outer aromas in the verified Glazed Cup order, with no inner rings
- **AND** `TeaRoom` contains the reference 120 outer aromas, 10 taste and texture choices and 12 character choices
- **AND** an aroma used by both retains one identity even when its label or placement differs

#### Scenario: Enforce the assignment in both directions
- **WHEN** a wheel is created, edited, seeded, restored or published
- **THEN** the Tea Room wheel with key `room` uses `TeaRoom` and every other wheel uses `TeaWheel`, regardless of its title, access tier, visibility, default status or environment
- **AND** Glazed Cup, Cloudy Mountains, Citrus, Shino and Lotus folio have independent wheel identities and use the same current `TeaWheel` revision
- **AND** any future Ink currents, Ripple pools or Mountain fan edition follows that same rule
- **WHEN** a write would assign the wrong composition, omit a binding, or introduce a duplicate active composition
- **THEN** the catalog rejects the write without exposing a partial result

#### Scenario: Share one membership across designs
- **WHEN** the administrator inspects storage after adding another design to the standard catalog
- **THEN** the single `TeaWheel` hierarchy still has exactly 60 ordered category placements and 136 ordered aroma memberships
- **AND** the additional design creates no family, subgroup, aroma membership or frozen tree copy
- **AND** a different Shino caption or Citrus pigment cannot change another design's display or the selectable IDs

#### Scenario: Publish shared changes together
- **WHEN** an authorized administrator explicitly publishes a validated change to `TeaWheel`
- **THEN** one immutable composition revision becomes current for every bound wheel in one transaction, including hidden wheels
- **AND** each wheel keeps its own edition metadata, tier, visibility and picker position, and `TeaRoom` is unchanged
- **WHEN** the source revision is stale, a required label is missing or any bound wheel cannot use the change
- **THEN** no publication advances and the administrator receives a conflict or validation error

### Requirement: Safe composition consolidation
The upgrade SHALL consolidate equivalent active memberships, publish Lotus folio on `TeaWheel` and preserve all previous wheel versions. It MUST preserve local work, identities and access decisions across failure, retry and reseeding.

#### Scenario: Upgrade a populated installation
- **GIVEN** separate Citrus and Shino family sets, a shared Glazed Cup and Cloudy Mountains set, and Lotus folio on the reference tree
- **WHEN** the upgrade verifies the ordered aroma identities, parent groups, ring membership and approved display differences
- **THEN** it retains one active `TeaWheel` structure and one active `TeaRoom` structure, with no redundant editable memberships or orphan copies of the old stock group sets
- **AND** new Lotus folio selections receive a distinct publication with all 136 outer aromas and no reference inner rings
- **AND** the upgrade retains each existing wheel key, default, hidden choice, order, tier and grant
- **AND** repeating initialization or the upgrade creates no additional composition, membership, revision or wheel publication

#### Scenario: Ambiguous local data
- **WHEN** the upgrade finds divergent membership, a retired required aroma, an unrecognized local edit, a missing source or a concurrent change
- **THEN** it reports the affected wheel and discrepancy and leaves the previous catalog, unpublished work and historical data usable without a partial conversion
- **AND** it never substitutes `TeaRoom` for missing `TeaWheel` data or matches by translated name or count alone

#### Scenario: Retain pinned records
- **WHEN** a client loads any earlier publication by its original ID, including an old Lotus folio or 144-aroma Minimalist
- **THEN** the original tree, labels, colors, eligible choices, artwork and translation additions remain available
- **AND** existing drafts, permitted saves, exact retries, owner history, authorized shares and revoked-share behavior keep their existing semantics
- **AND** historical snapshots do not become active compositions or extra picker entries

## MODIFIED Requirements

### Requirement: Immediate publication
Each successful reference edit SHALL atomically publish a new `TeaRoom` revision for Tea Room alone. Only explicit publication of `TeaWheel` SHALL advance its shared membership for the wheels bound to it. Every named node MUST have frozen English, Ukrainian and Czech labels that pass the same checks.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator edits the reference catalog and adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions using Tea Room and existing nodes retain their identities
- **AND** Lotus folio and the other `TeaWheel` publications keep their versions, choices, captions and colors, even for an aroma used by both compositions

#### Scenario: Invalid structure
- **WHEN** an edit would create a cycle or omit a required translation
- **THEN** the edit fails and the published version remains intact

#### Scenario: Concurrent editors
- **WHEN** an administrator submits an edit based on an outdated version
- **THEN** the server reports a conflict and preserves the newer changes

#### Scenario: Publish all labels together
- **WHEN** an administrator edits a label in any one language, moves a branch or restores a retired node
- **THEN** new sessions using the updated reference wheel see one complete new version with the same IDs for existing nodes
- **AND** earlier versions retain all their labels
- **WHEN** a required name is missing or publication fails
- **THEN** the edit and new version both roll back and the current version stays unchanged

### Requirement: Reusable catalogs and free default
Administrators SHALL manage ordered families and aromas at the composition level and designate one published free wheel as the default. Each wheel publication MUST pin its composition revision, display labels, colors, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** Shino becomes the enabled default on initialization and on the one-time tier upgrade. Cloudy Mountains and Citrus remain free, as does Tea Room where permitted. Glazed Cup and Lotus folio become premium editions
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new Glazed Cup tastings use the 136-aroma Glazed Cup publication in the same slot
- **AND** Tea Room alone preserves the established `TeaRoom` catalog and all other current wheels including Lotus folio use `TeaWheel`
- **AND** the upgrade preserves earlier wheel versions for drafts and saved results. Subsequent publication respects the administrator’s visibility settings and default
- **AND** repeated initialization preserves edits, chosen default and existing identities
- **WHEN** an administrator associates an existing aroma with a family in the other composition
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the enabled alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default

### Requirement: Independent Cloudy Mountains publication
The catalog SHALL publish Cloudy Mountains as a separate enabled free wheel with its own immutable publication and drawing. The stock edition SHALL reuse the same ordered families, subgroups, aromas, localized labels and underlying colors as stock Glazed Cup. Installing the wheel MUST preserve valid administrator decisions.

#### Scenario: Publish the standard edition
- **WHEN** a standard installation publishes Cloudy Mountains for the first time
- **THEN** it has its own identity and publication ID, distinct from Glazed Cup
- **AND** all 16 families, 44 subgroups and 136 aromas have the same stable identities and English, Ukrainian and Czech labels across the two stock drawings
- **AND** only individual aromas can carry picks and intensity, including the 12 aromas in Fresh fruit
- **AND** the existing default, hidden offers and premium restrictions remain in effect

#### Scenario: Administer the two publications separately
- **WHEN** an authorized administrator changes one wheel’s availability or publishes an artwork-only change for that wheel
- **THEN** the other wheel keeps its publication and availability, and both continue to reference the same `TeaWheel` revision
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

### Requirement: Independent Shino publication
The catalog SHALL publish Shino as a free edition with key and style `shino`, artwork version 1 and the shared `TeaWheel` families and subgroups. After the tier upgrade, reseeding MUST preserve the chosen free default and existing publications.

#### Scenario: Initialize the stock edition
- **WHEN** the eligible stock catalog is seeded
- **THEN** Shino contains 16 families, 44 subgroups and 136 distinct aromas, including 12 in Fresh fruit
- **AND** Shino uses the same membership and order as Glazed Cup, retaining the approved Shino-specific localized captions and colors without a second hierarchy
- **AND** repeating the seed preserves the publication identity and administrator choices

#### Scenario: Respect local retirements
- **WHEN** an installation lacks an eligible aroma required for the initial Shino publication
- **THEN** initialization skips Shino without reactivating the aroma or publishing a partial wheel

### Requirement: Independent Citrus publication
The catalog SHALL support a distinct Citrus edition with its own immutable artwork and the ordered `TeaWheel` hierarchy. Its first publication MUST contain the approved 16 families, 44 subgroups and 136 distinct aroma identities. The first publication SHALL be free and enabled. Existing wheel publications, visibility choices, grants and the administrator's default MUST remain unchanged.

#### Scenario: Initialize Citrus alongside existing wheels
- **WHEN** an installation prepares the first Citrus publication
- **THEN** its labels, order, relationships, family pigments and subgroup tints match the approved reference in English, Ukrainian and Czech
- **AND** Fresh fruit contains 12 choices and the composition, family, subgroup and aroma identities are shared with the current Glazed Cup publication
- **AND** Citrus is available as a free choice when wheel picking is enabled and the existing default stays selected

#### Scenario: Repeat publication safely
- **WHEN** initialization runs again after an administrator edits a family or changes a default or visibility setting
- **THEN** it preserves those edits and decisions, without duplicating Citrus or silently updating an existing publication
- **WHEN** an identity cannot be resolved uniquely or the prepared hierarchy is incomplete
- **THEN** publication fails without exposing a partial wheel or changing any existing wheel
