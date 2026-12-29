## ADDED Requirements

### Requirement: Independent named wheels
An active staff superuser SHALL be able to create and edit a named wheel in website administration. The database MUST store a stable identity, a distinct display name, one supported design and one compatible collection for each wheel. Neither design count, collection count nor the number of possible pairs SHALL limit the number of wheels. Multiple wheels MUST be able to share the same exact pair.

#### Scenario: Exceed the number of possible combinations
- **GIVEN** nine designs, two collections and the nine standard wheels
- **WHEN** an administrator creates eleven more named wheels using Ink currents and `TeaWheel` for every one
- **THEN** a fresh session on another device lists twenty independently addressable wheels, twelve of them using that same pair
- **AND** the two collections and their frozen membership trees remain shared
- **AND** all new wheels are initially hidden, and the previous default, visibility, grants and relative order remain unchanged

#### Scenario: Edit by wheel identity
- **GIVEN** Morning ink and Evening ink have different identities and the same design and collection
- **WHEN** an administrator changes Morning ink to another compatible design, collection or name and saves it
- **THEN** only Morning ink receives a new publication under its original stable identity
- **AND** Evening ink retains its identity, name, publication, visibility and picker position
- **AND** opening an existing standard wheel by name offers the same editing operation, subject to the same eligibility and environment rules
- **AND** restarting, reloading or reseeding preserves the administrator's changes and all previous publications

#### Scenario: Separate name conflicts from shared assignments
- **WHEN** two administrators submit different names for the same compatible pair
- **THEN** both can succeed without consuming a design or collection slot
- **WHEN** a name is blank, longer than 100 characters or duplicates another current name after trimming, Unicode normalization and case folding
- **THEN** no conflicting wheel is created or overwritten, including on simultaneous submissions
- **AND** saving an unchanged assignment cannot mint another publication

### Requirement: Verified wheel assignments
Administration MUST offer only registered production designs and existing collections. A pairing MUST support the collection's complete structure, selection semantics and all three views. The server SHALL validate compatibility and access independently of the submitted form. It MUST preserve the one eligible free default and enforce production exclusions across aliases.

#### Scenario: Reuse a design on both collections
- **GIVEN** the original Ink currents uses `TeaWheel`
- **WHEN** an administrator saves a new Ink currents wheel using `TeaRoom`
- **THEN** the new publication supports the reference outer and inner rings across Full wheel, Taste profile and Taste evolution 3D
- **AND** the original wheel retains its 136 outer aromas and its publication
- **AND** either pairing remains available for more names

#### Scenario: Validate the pair and its access
- **WHEN** a caller supplies an unknown design, archived study, unsupported artwork, missing collection, unsupported ring structure or unauthorized tier override
- **THEN** the assignment fails with no partial changes to the wheel, composition, offers or publications
- **WHEN** a compatible premium design is reused under a different name
- **THEN** the premium restrictions follow that drawing and its publication regardless of name or previous access tier
- **AND** an edit that would make the active default ineligible is rejected until another enabled free default is chosen
- **AND** production cannot offer the excluded Tea Room wheel or a renamed copy of that restricted design

#### Scenario: Reassign an enabled wheel across tiers
- **WHEN** an administrator changes a non-default enabled wheel to a compatible design in a different access tier
- **THEN** the wheel remains enabled and moves once to the end of the new section with that design's access rules
- **AND** all other wheels keep their relative order, visibility and grants
- **AND** the earlier publication retains its original tier and historical rendering

#### Scenario: Publish a shared collection after reassignment
- **GIVEN** a wheel has moved from `TeaWheel` to a compatible `TeaRoom` pairing
- **WHEN** a validated reference edit is published
- **THEN** only wheels currently bound to `TeaRoom` advance together to the same new composition revision, including hidden ones
- **AND** a later `TeaWheel` publication leaves that wheel untouched
- **AND** a failure to render the new structure for any bound design rolls back the entire affected publication

#### Scenario: Authorize and serialize a save
- **WHEN** a guest, ordinary user, inactive account, staff-only account or non-staff superuser requests management data or attempts a write
- **THEN** no protected data or mutation is available, and a missing or invalid CSRF proof also prevents a write
- **WHEN** the wheel, chosen collection or compatibility information has changed since review
- **THEN** the stale save is rejected and the newer values remain authoritative
- **WHEN** the last write fails or a response is lost
- **THEN** the result is either one complete change or no change, and reconciliation cannot create an extra wheel or publication

## MODIFIED Requirements

### Requirement: Two shared compositions
The catalog SHALL store exactly two active compositions named `TeaWheel` and `TeaRoom`. Each MUST own a single ordered membership. All publications using the same composition revision MUST reference one shared frozen tree. Wheel-specific artwork and captions MUST NOT duplicate or override membership or order.

#### Scenario: Initialize the standard catalog
- **WHEN** a new installation finishes initialization
- **THEN** `TeaWheel` contains 16 families, 44 subgroups and 136 distinct outer aromas in the verified Glazed Cup order, with no inner rings
- **AND** `TeaRoom` contains the reference 120 outer aromas, 10 taste and texture choices and 12 character choices
- **AND** an aroma used by both retains one identity even when its label or placement differs

#### Scenario: Enforce the assignment in both directions
- **WHEN** the standard wheels are first seeded
- **THEN** the Tea Room wheel with key `room` uses `TeaRoom` and the other eight standard wheels use `TeaWheel`
- **AND** Glazed Cup, Cloudy Mountains, Citrus, Shino and Lotus folio have independent wheel identities and use the same current `TeaWheel` revision
- **AND** Ink currents, Ripple pools and Mountain fan start with that same shared revision
- **WHEN** an administrator assigns a supported design and collection to a new or existing wheel
- **THEN** the selected collection determines its single composition binding, independently of its key, title or another wheel using the design
- **WHEN** a write would assign an incompatible collection, omit a binding, or introduce a duplicate active composition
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

### Requirement: Immediate publication
Each successful reference edit SHALL atomically publish a new `TeaRoom` revision for every wheel currently bound to it, including hidden wheels. Only explicit publication of `TeaWheel` SHALL advance its shared membership for the wheels bound to it. Every named node MUST have frozen English, Ukrainian and Czech labels that pass the same checks.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator edits the reference catalog and adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions using a wheel on `TeaRoom` and existing nodes retain their identities
- **AND** all `TeaWheel` publications, including the unmodified stock Lotus folio, keep their versions, choices, captions and colors, even for an aroma used by both compositions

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
- **THEN** the edit and new version both roll back and every affected wheel retains its prior version

### Requirement: Reusable catalogs and free default
Administrators SHALL manage ordered families and aromas at the composition level and designate one published free wheel as the default. Each wheel publication MUST pin its composition revision, display labels, colors, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** Shino becomes the enabled default on initialization and on the one-time tier upgrade. Cloudy Mountains and Citrus remain free, as does Tea Room where permitted. Glazed Cup and Lotus folio become premium editions
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new Glazed Cup tastings use the 136-aroma Glazed Cup publication in the same slot
- **AND** the initial Tea Room wheel uses `TeaRoom` and all other stock wheels including Lotus folio start on `TeaWheel`
- **AND** the upgrade preserves earlier wheel versions for drafts and saved results. Subsequent publication respects the administrator’s visibility settings and default
- **AND** repeated initialization preserves edited pairings, custom wheels, chosen default and existing identities without restoring stock assignments over newer versions
- **WHEN** an administrator associates an existing aroma with a family in the other composition
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the enabled alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default

### Requirement: Publish the illustrated premium wheels
The standard catalog SHALL initially publish Ink currents, Ripple pools and Mountain fan as separate premium wheel editions. Each initial publication MUST use the same current `TeaWheel` composition revision as Glazed Cup and have its own wheel identity, version and supported artwork. Each enabled wheel MUST occupy one offer slot even when other named wheels reuse its design or its precise pairing.

#### Scenario: Initialize the complete stock catalog
- **WHEN** a clean installation finishes its first initialization with all stock wheels present
- **THEN** it has nine wheel identities, including one each for Ink currents, Ripple pools and Mountain fan
- **AND** eight share the current `TeaWheel` revision with 16 families, 44 subgroups and 136 selectable outer aromas, and one uses `TeaRoom`
- **AND** the additional publications create no new composition, family placements, aroma memberships or copies of the shared frozen tree
- **AND** each remains premium and ineligible for the free default, even when the publication is hidden or the picker is off

#### Scenario: Identify a publication independently of its tree
- **WHEN** two designs share every aroma and position
- **THEN** a private client can identify each publication and its exact artwork
- **AND** a public reader can distinguish the three new drawings through their supported revisions without receiving a private edition, version ID, account, grant or picker metadata
- **AND** a missing, unsupported or conflicting publication fails safely without substituting Tea Room or another design
