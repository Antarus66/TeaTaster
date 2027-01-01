# wheel-catalog Specification

## Purpose

Bilingual wheel administration, immediate publication and historical snapshots.

## Requirements

### Requirement: Initial catalog
The initial published wheel SHALL reproduce the supplied tree, sibling order, colors and English, Ukrainian and Czech names with durable node identities.

#### Scenario: Seed twice
- **WHEN** the administrator repeats initialization on an already seeded database
- **THEN** the initial version and node identities remain unique and unchanged

#### Scenario: Standard editions
- **WHEN** initialization publishes the original and expanded editions
- **THEN** the original 146 named nodes and the expanded 170 named nodes each have complete labels in all three languages for their edition
- **AND** the expanded wheel still has 120 outer, 10 taste and texture, and 12 character choices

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

### Requirement: Retirement and restoration
Administrators SHALL be able to retire and restore individual aromas or categories while preserving historical membership.

#### Scenario: Retire a branch
- **WHEN** an administrator retires a category
- **THEN** new sessions omit its subtree and older versions still expose its original structure

#### Scenario: Restore a branch
- **WHEN** the administrator restores a category under an active parent
- **THEN** the category returns with the same identity and independently retired leaves remain hidden

### Requirement: Pinned catalog lookup
The wheel service SHALL supply the current version and complete prior versions by identifier.

#### Scenario: Resume after rename
- **WHEN** a tasting references the wheel from before a rename, move or retirement
- **THEN** the returned version includes its original English and Ukrainian labels, the Czech labels reviewed for that exact version, colors, hierarchy, order and all then-available choices

#### Scenario: Read a version with an older client
- **WHEN** a client requests the current or a specific published wheel after Czech activation
- **THEN** every named node has an additive nonempty `cs` alongside unchanged `en` and `ua` fields
- **AND** version identifiers, schema revisions, publication times, node identities and root structure retain their original meaning

### Requirement: Czech sensory meaning
Czech labels SHALL express the sensory meaning of each category and choice on its own wheel version. Review SHALL consider its ring, parent path, neighboring terms and both source labels. Equal English strings alone MUST NOT determine the Czech wording.

#### Scenario: Same English name in different branches
- **WHEN** a taster compares the two choices called “Lime” in English
- **THEN** the Czech fruit label denotes citrus and the earthy label denotes mineral lime, even as standalone chips without their parent headings
- **AND** each remains attached to its own ID across the wheel, assignments, history and shared review

#### Scenario: Sensory distinctions
- **WHEN** a reviewer compares the fruit categories “Sweet” and “Sour” with the taste choices of the same names
- **THEN** the Czech wording suits the category or the taste of the infusion respectively
- **AND** the taster can distinguish astringency from bitterness and an aroma resembling butter from a buttery mouthfeel

#### Scenario: Context changes
- **WHEN** an entry changes branch, meaning or source wording, or the two sources suggest different senses
- **THEN** the affected Czech term receives a fresh contextual review before approval and the earlier version keeps its reviewed meaning

### Requirement: Reviewed historical Czech translations
Each previously bilingual wheel SHALL have a separate reviewed Czech translation for every named category and leaf before Czech is offered. A supplemental translation MUST be scoped to one version and one missing language. It MUST never replace a name already published. The translation MUST preserve the source version and reflect its historical meaning even when a node has since been renamed, moved or retired.

#### Scenario: Same identity with two meanings
- **WHEN** a leaf named “Lemon” on version 7 was renamed “Lemon peel” on version 8 and retired on version 9
- **THEN** looking up that ID on versions 7 and 8 gives “Citron” and “Citronová kůra” respectively and version 9 excludes the retired leaf
- **AND** each version contains only its own labels, including those for unselected and administrator-created nodes

#### Scenario: Review fails or becomes stale
- **WHEN** a mapping is unreviewed, stale, for another version, missing a node, includes an extra or duplicate ID or has a blank label
- **THEN** import identifies the affected version and invalid entries, makes no partial translation visible and prevents Czech activation
- **AND** original snapshots remain readable in their original languages

#### Scenario: Repeat an approved import
- **WHEN** the same reviewed translations are supplied twice on a populated installation
- **THEN** there is one effective mapping per missing language and version, with no change to stored wheel snapshots, publication head, version count, saved tastings, grants or catalog edits
- **AND** conflicting replacements cannot silently overwrite a reviewed mapping

### Requirement: Reusable catalogs and free default
Administrators SHALL manage ordered families and aromas at the composition level and designate one published free wheel as the default. Each wheel publication MUST pin its composition revision, display labels, colors, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** Shino becomes the enabled default on initialization and on the one-time tier upgrade. Cloudy Mountains and Citrus remain free, as does Tea Room where permitted. Glazed Cup and Lotus folio become premium editions
- **AND** Glazed Cup uses the current 128-aroma TeaWheel publication; the separately specified migration removes obsolete stock publications and their test tastings
- **AND** the initial Tea Room wheel uses `TeaRoom` and all other stock wheels including Lotus folio start on `TeaWheel`
- **AND** ordinary publication preserves earlier wheel versions for drafts and saved results. Subsequent publication respects the administrator’s visibility settings and default
- **AND** repeated initialization preserves edited pairings, custom wheels, chosen default and existing identities without restoring stock assignments over newer versions
- **WHEN** an administrator associates an existing aroma with a family in the other composition
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the enabled alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default

### Requirement: Administrator wheel availability
Only an active staff superuser SHALL be able to inspect or change the availability controls. The administrator SHALL be able to turn each published wheel permitted in that environment or built-in premium example on and off independently. An availability change MUST persist immediately without republishing the wheel.

#### Scenario: Wheel names on existing installations
- **WHEN** a stock edition or saved draft has the former reference name or the former name of either stock artwork version under the minimal key
- **THEN** the app shows Tea Room or Glazed Cup respectively, without rewriting the saved publication
- **AND** custom names remain unchanged

#### Scenario: Tea Room availability
- **WHEN** a local installation offers Tea Room
- **THEN** the picker labels the reference wheel Tea Room, including when a draft carries its original abbreviated label
- **AND** choosing it leaves the installation default unchanged
- **WHEN** production starts or an administrator tries to offer Tea Room there
- **THEN** the server excludes it from new offers and default selection while retaining pinned drafts and results
- **AND** an installation that previously defaulted to Tea Room uses the enabled Shino or another enabled free wheel on upgrade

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

### Requirement: Glazed Cup publication
The standard catalog SHALL publish Glazed Cup directly from TeaWheel. The publication SHALL contain 16 ordered families, 32 ordered subgroups and 128 distinct outer aromas with their approved English, Ukrainian and Czech labels and colors.

#### Scenario: Standard catalog
- **WHEN** the stock wheels are installed or upgraded
- **THEN** Glazed Cup contains, in order, Greens, Herbs, Flowers, Bright fruit, Ripe fruit, Dried fruit & preserves, Spices, Honey & sugar, Dairy & baking, Grains, Nuts & seeds, Roast & smoke, Wood & resin, Cellar, Forest floor and Stone & sea
- **AND** each aroma belongs to exactly one subgroup within one family, each subgroup has choices and the family, subgroup and aroma labels are complete in all three languages
- **AND** the prior wheel identities, the administrator's default, availability and any premium restrictions remain intact

#### Scenario: Balanced aroma families
- **WHEN** the seed command initializes TeaWheel or migration 0032 replaces the former stock collection
- **THEN** each of the 16 families has two subgroups of four aromas in seed order
- **AND** Bright fruit starts with Bergamot, Mandarin, Lemon and Lime in Citrus, followed by Gooseberry, Apple, Pear and Muscat grape in Garden fruit
- **AND** the eight stock TeaWheel designs use the same source, while the TeaRoom publication and its two inner rings remain unchanged

#### Scenario: Stable choices across editions
- **WHEN** a retained aroma is displayed, selected, saved, filtered or matched across wheels
- **THEN** it keeps its existing identity even if its parent or its localized display label differs
- **AND** only the 128 aromas are eligible for recording and intensity in this publication

### Requirement: Replace obsolete TeaWheel data
The one-time migration SHALL remove obsolete TeaWheel publications and their test tastings atomically. Repeated seeding SHALL preserve the current publications and later administrator edits.

#### Scenario: Upgrade a stock catalog
- **WHEN** the migration finishes on a stock installation
- **THEN** the eight TeaWheel designs share the single approved collection
- **AND** obsolete publications, the Minimalist archive and unused stock choices are absent
- **AND** TeaRoom publications, selections and translations are unchanged

#### Scenario: Initialize an empty catalog
- **WHEN** the seed runs twice
- **THEN** it creates only one publication per TeaWheel design and no superseded TeaWheel versions

### Requirement: Independent Cloudy Mountains publication
The catalog SHALL publish Cloudy Mountains as a separate enabled free wheel with its own immutable publication and drawing. The stock edition SHALL reuse the same ordered families, subgroups, aromas, localized labels and underlying colors as stock Glazed Cup. Installing the wheel MUST preserve valid administrator decisions.

#### Scenario: Publish the standard edition
- **WHEN** a standard installation publishes Cloudy Mountains for the first time
- **THEN** it has its own identity and publication ID, distinct from Glazed Cup
- **AND** all 16 families, 32 subgroups and 128 aromas have the same stable identities and English, Ukrainian and Czech labels across the two stock drawings
- **AND** only individual aromas can carry picks and intensity, including the eight aromas in Bright fruit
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

### Requirement: Independent Shino publication
The catalog SHALL publish Shino as a free edition with key and style `shino`, artwork version 1 and its own ordered families and subgroups. After the tier upgrade, reseeding MUST preserve the chosen free default and existing publications.

#### Scenario: Initialize the stock edition
- **WHEN** the eligible stock catalog is seeded
- **THEN** Shino contains 16 families, 32 subgroups and 128 distinct aromas, including eight in Bright fruit
- **AND** those aromas reuse the stock Glazed Cup aroma identities and share its hierarchy, localized labels and colors
- **AND** repeating the seed preserves the publication identity and administrator choices

#### Scenario: Respect local retirements
- **WHEN** an installation lacks an eligible aroma required for the initial Shino publication
- **THEN** initialization skips Shino without reactivating the aroma or publishing a partial wheel

### Requirement: Independent Citrus publication
The catalog SHALL support a distinct Citrus edition with its own immutable artwork and ordered hierarchy. Its first publication MUST contain the approved 16 families, 32 subgroups and 128 distinct aroma identities. The first publication SHALL be free and enabled. Existing wheel publications, visibility choices, grants and the administrator's default MUST remain unchanged.

#### Scenario: Initialize Citrus alongside existing wheels
- **WHEN** an installation prepares the first Citrus publication
- **THEN** its labels, order, relationships, family pigments and subgroup tints match the approved reference in English, Ukrainian and Czech
- **AND** Bright fruit contains eight choices and shared aromas retain their existing identities
- **AND** Citrus is available as a free choice when wheel picking is enabled and the existing default stays selected

#### Scenario: Repeat publication safely
- **WHEN** initialization runs again after an administrator edits a family or changes a default or visibility setting
- **THEN** it preserves those edits and decisions, without duplicating Citrus or silently updating an existing publication
- **WHEN** an identity cannot be resolved uniquely or the prepared hierarchy is incomplete
- **THEN** publication fails without exposing a partial wheel or changing any existing wheel

### Requirement: Pinned Citrus readings
A draft and each tasting recorded with Citrus SHALL retain its original wheel, localized labels, order, colors and artwork. Publication or availability changes MUST NOT rewrite earlier choices.

#### Scenario: Read a historical Citrus tasting
- **WHEN** a later publication replaces the current Citrus wheel or an administrator hides it
- **THEN** a previously pinned draft, the owner's result and an authorized public result still render the original Citrus edition and recorded strengths
- **AND** public reads reveal no new private fields, edition offers or account details

#### Scenario: Preserve other editions
- **WHEN** a saved Minimalist, Lotus folio, T room or legacy tasting is read after Citrus is introduced
- **THEN** it keeps its original artwork even if its aroma identities or counts match Citrus
- **AND** unsupported versions use the established unavailable state without silently substituting another wheel

### Requirement: Inline wheel ordering
The wheel availability page SHALL let an active staff superuser reorder rows within each of Free wheels and Premium wheels. A valid move SHALL save immediately for the installation. Each row SHALL have a leading drag handle showing its visible position in that section or a dash when disabled. The other row controls MUST remain independent.

#### Scenario: Move a wheel to the first position
- **GIVEN** Shino is the default and the free section shows Shino, Tea Room, Cloudy Mountains and Citrus
- **WHEN** an administrator drags the Citrus handle onto the first row and releases
- **THEN** the page shows Citrus, Shino, Tea Room and Cloudy Mountains numbered 1 through 4 without a separate save step
- **AND** reloading the page keeps that order, the same visibility count and Shino as the enabled default

#### Scenario: Move down and cancel a move
- **WHEN** an administrator drags a handle down within its section
- **THEN** the moving row and insertion point are visible and dropping moves it to the indicated position, shifting intervening rows by one
- **WHEN** an administrator cancels with Escape, loses the gesture, drops in another section or releases without changing position
- **THEN** no order, default or visibility change is submitted

#### Scenario: Operate the handles without dragging
- **WHEN** an administrator focuses a handle and uses an arrow key to move one position or taps a handle and then another handle in the same section
- **THEN** the same order is saved as for the equivalent drag, focus follows the moved wheel and the result is announced
- **AND** a move beyond either end of the section has no effect
- **AND** controls and feedback remain usable in English, Ukrainian and Czech on desktop and phone, including with reduced motion

#### Scenario: Hidden rows retain their place
- **WHEN** an administrator disables Ripple pools in fourth place among five premium wheels
- **THEN** the rows show 1, 2, 3, a dash and 4, and Ripple pools stays absent from the picker
- **WHEN** the administrator moves the disabled wheel to the top and enables it again
- **THEN** it appears first, the other premium wheels retain their relative order and the free section stays unchanged

### Requirement: Durable and protected picker order
The catalog SHALL preserve an administrator's order through reseeding, republication and changes of default or visibility. Reordering MUST write only the requested section's order, atomically, under the same access and CSRF protections as availability. It MUST NOT publish a version, change entitlements or modify any tasting.

#### Scenario: Upgrade and publish
- **WHEN** an installation has no saved order
- **THEN** it offers the same sequence as before the upgrade
- **WHEN** setup runs again, an ordered wheel receives a new publication or a new eligible wheel is added
- **THEN** existing wheels retain their relative positions and new entries follow the ordered entries of their section
- **AND** excluded and unpublished choices remain unavailable, including Tea Room in production

#### Scenario: Unauthorized or malformed order
- **WHEN** a guest, member, inactive account or user without both staff and superuser status attempts to read or change the management order
- **THEN** no management data is disclosed and no order changes
- **WHEN** a submission lacks valid CSRF protection or includes a missing, repeated, unknown, excluded, unpublished or wrong-section entry
- **THEN** the whole submission fails and the last saved catalog remains intact

#### Scenario: Concurrent edits and recovery
- **GIVEN** two administrators reviewed the same section
- **WHEN** the first saves a different order and the second submits a move based on the old sequence
- **THEN** the second sees a conflict and the current saved order, and the first change remains intact
- **AND** a concurrent change to another section, availability or the default cannot be lost through a reorder
- **WHEN** a save fails or its result cannot be confirmed
- **THEN** the page reports the problem and lets the administrator recover the saved order without silently retrying or claiming success

### Requirement: Preserve selections during descriptor reconciliation
A reviewed merge SHALL unify editable descriptor references across collections while preserving the original identity presented by each existing occurrence. Publication MUST preserve the correct local wording, placement, order, colors, rings and design overrides. Historical publications, drafts, saved observations and receipts MUST remain unchanged.

#### Scenario: Equivalent meanings with different captions
- **WHEN** two descriptors in different collections are confirmed equivalent and their memberships are reconciled
- **THEN** each existing occurrence retains its selection UUID and rendered labels in all three languages, even on an otherwise unchanged republication
- **AND** a genuinely new membership uses the survivor identity and cannot introduce another occurrence of that canonical meaning in the same published collection
- **AND** applying the decision itself issues no new wheel or collection revision

#### Scenario: Protect historical observations
- **WHEN** a draft or result references an earlier identity after its descriptor becomes an alias
- **THEN** eligibility and intensity still depend on that exact ID in the pinned publication, including after a rename, retirement or wheel reassignment
- **AND** matching replay, conflict handling, filtering, portable export and private and public reads preserve original IDs, measurements, labels and access boundaries
- **AND** a canonical ID absent from the pinned publication cannot substitute for a submitted choice

#### Scenario: Detect incompatible combinations
- **WHEN** a proposed merge would duplicate a meaning in a placement, editable collection or restorable branch, or collapse distinct selections in a historical publication or tasting
- **THEN** the affected decision set is blocked and the operator receives a conflict report without private tasting data
- **AND** no member, observation, label or intensity is silently discarded, combined or counted twice

#### Scenario: Preserve switch and access rules
- **WHEN** a taster changes wheels between publications with different selections
- **THEN** the existing exact-ID intersection and strength eligibility rules still apply
- **AND** no alias grants access to an unavailable publication or reveals private vocabulary metadata in a public result

### Requirement: Collection-specific family placement
Each collection SHALL own its hierarchy. A family MAY occur in both collections but MUST occupy at most one placement in each. Parent, sibling position, ring and family color SHALL belong to the placement. Each ordered membership MUST connect a placement with a descriptor and preserve any local display values.

#### Scenario: Reuse the same family
- **WHEN** a family appears under different parents in TeaWheel and TeaRoom with different order, colors, labels or descriptor sets
- **THEN** each collection resolves its own structure and reuses the same family identity
- **AND** moving a member in one placement leaves the other placement and its order unchanged

#### Scenario: Validate a tree
- **WHEN** an edit introduces a foreign parent, a cycle, a repeated family, duplicate membership or conflicting sibling positions including at the root
- **THEN** the invalid structure cannot be committed
- **AND** publication also rejects unreachable entries, empty published branches, repeated selectable identities anywhere in the tree and shapes unsupported by a bound design

#### Scenario: Replace a member
- **WHEN** an editor substitutes a different descriptor in a placement
- **THEN** display overrides bound to the previous descriptor cannot transfer to its replacement
- **AND** an earlier publication still displays the original descriptor and overrides

### Requirement: Isolated edits and publication
A collection edit SHALL change only the targeted editable structure. Reference edits MUST publish TeaRoom atomically to its current consumers. TeaWheel membership changes MUST take effect only on explicit publication. Existing administration permissions, revision checks, design compatibility and historical lookup SHALL remain in force.

#### Scenario: Edit the reference structure
- **WHEN** a reference branch containing a shared descriptor is moved, retired or restored
- **THEN** TeaRoom reflects the edit for all bound wheels including hidden ones, with independently retired members still hidden
- **AND** TeaWheel keeps its own links and current revision and the reference editor continues to work even with no bound wheel

#### Scenario: Publish an edited collection
- **WHEN** an authorized administrator explicitly publishes valid TeaWheel changes
- **THEN** all bound wheels share the same new collection revision, preserving their own artwork and captions
- **AND** an additional named wheel using the same collection creates no additional placements or memberships

#### Scenario: Protect competing edits
- **WHEN** the requested target is ambiguous, its revision is stale or publication would fail for a bound wheel
- **THEN** the operation fails without changing another placement, advancing a publication or losing the last committed edit

### Requirement: Preserve placed and unplaced sources
The conversion SHALL reconcile all active, unpublished, retired and unplaced source records. Historical-only material MUST stay recoverable with original identity, order, provenance and labels during conversion, subject to the separately specified obsolete TeaWheel replacement. It MUST NOT enter an active collection by inference. The system MUST retain legitimate unplaced editorial work independently of historical records.

#### Scenario: Convert the reference fixture
- **WHEN** the original source at the 0030 conversion contains 422 family links across 104 families with 88 placements
- **THEN** the conversion retains 60 TeaWheel placements and 136 outer choices at that checkpoint and TeaRoom retains 28 placements with 120 outer, 10 taste and texture and 12 character choices
- **AND** all 144 remaining links on the 16 unplaced Minimalist families are preserved separately without creating a third active collection
- **AND** the 230 distinct active descriptor IDs, original publications, overrides and reviewed translations remain unchanged

#### Scenario: Preserve work outside a published tree
- **WHEN** a custom installation contains a hidden reference branch, unpublished edits or a reusable unplaced draft with its own sequence
- **THEN** that work remains available to the same authorized editor and can be restored or placed with the same members and display data
- **AND** repeated initialization neither duplicates that work nor replaces it with the latest published tree

#### Scenario: Unresolved source ownership
- **WHEN** the conversion cannot determine whether a source is an edited draft, legacy publication source or collection member
- **THEN** it reports the unresolved source and stops before discarding, reassigning or publishing any of it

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
- **AND** the original wheel retains its 128 outer aromas and its publication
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


### Requirement: Two shared compositions
The catalog SHALL store exactly two active compositions named `TeaWheel` and `TeaRoom`. Each MUST own a single ordered membership. All publications using the same composition revision MUST reference one shared frozen tree. Wheel-specific artwork and captions MUST NOT duplicate or override membership or order.

#### Scenario: Initialize the standard catalog
- **WHEN** a new installation finishes initialization
- **THEN** `TeaWheel` contains 16 families, 32 subgroups and 128 distinct outer aromas in the verified Glazed Cup order, with no inner rings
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
- **THEN** the single `TeaWheel` hierarchy still has exactly 48 ordered category placements and 128 ordered aroma memberships
- **AND** the additional design creates no family, subgroup, aroma membership or frozen tree copy
- **AND** a different Shino caption or Citrus pigment cannot change another design's display or the selectable IDs

#### Scenario: Publish shared changes together
- **WHEN** an authorized administrator explicitly publishes a validated change to `TeaWheel`
- **THEN** one immutable composition revision becomes current for every bound wheel in one transaction, including hidden wheels
- **AND** each wheel keeps its own edition metadata, tier, visibility and picker position, and `TeaRoom` is unchanged
- **WHEN** the source revision is stale, a required label is missing or any bound wheel cannot use the change
- **THEN** no publication advances and the administrator receives a conflict or validation error

### Requirement: Safe composition consolidation
The upgrade SHALL consolidate equivalent active memberships, publish Lotus folio on `TeaWheel` and preserve previous wheel versions during that conversion, subject to the later specified removal of obsolete TeaWheel test data. It MUST preserve local work, identities and access decisions across failure, retry and reseeding.

#### Scenario: Upgrade a populated installation
- **GIVEN** separate Citrus and Shino family sets, a shared Glazed Cup and Cloudy Mountains set, and Lotus folio on the reference tree
- **WHEN** the original consolidation upgrade verifies the ordered aroma identities, parent groups, ring membership and approved display differences
- **THEN** it retains one active `TeaWheel` structure and one active `TeaRoom` structure, with no redundant editable memberships or orphan copies of the old stock group sets
- **AND** at that consolidation checkpoint new Lotus folio selections receive a distinct publication with all 136 then-current outer aromas and no reference inner rings
- **AND** the upgrade retains each existing wheel key, default, hidden choice, order, tier and grant
- **AND** repeating initialization or the upgrade creates no additional composition, membership, revision or wheel publication

#### Scenario: Ambiguous local data
- **WHEN** the upgrade finds divergent membership, a retired required aroma, an unrecognized local edit, a missing source or a concurrent change
- **THEN** it reports the affected wheel and discrepancy and leaves the previous catalog, unpublished work and historical data usable without a partial conversion
- **AND** it never substitutes `TeaRoom` for missing `TeaWheel` data or matches by translated name or count alone

#### Scenario: Retain pinned records
- **WHEN** a client loads a retained earlier publication by its original ID after consolidation
- **THEN** the original tree, labels, colors, eligible choices, artwork and translation additions remain available
- **AND** existing drafts, permitted saves, exact retries, owner history, authorized shares and revoked-share behavior keep their existing semantics
- **AND** historical snapshots do not become active compositions or extra picker entries

### Requirement: Publish the illustrated premium wheels
The standard catalog SHALL initially publish Ink currents, Ripple pools and Mountain fan as separate premium wheel editions. Each initial publication MUST use the same current `TeaWheel` composition revision as Glazed Cup and have its own wheel identity, version and supported artwork. Each enabled wheel MUST occupy one offer slot even when other named wheels reuse its design or its precise pairing.

#### Scenario: Initialize the complete stock catalog
- **WHEN** a clean installation finishes its first initialization with all stock wheels present
- **THEN** it has nine wheel identities, including one each for Ink currents, Ripple pools and Mountain fan
- **AND** eight share the current `TeaWheel` revision with 16 families, 32 subgroups and 128 selectable outer aromas, and one uses `TeaRoom`
- **AND** the additional publications create no new composition, family placements, aroma memberships or copies of the shared frozen tree
- **AND** each remains premium and ineligible for the free default, even when the publication is hidden or the picker is off

#### Scenario: Identify a publication independently of its tree
- **WHEN** two designs share every aroma and position
- **THEN** a private client can identify each publication and its exact artwork
- **AND** a public reader can distinguish the three new drawings through their supported revisions without receiving a private edition, version ID, account, grant or picker metadata
- **AND** a missing, unsupported or conflicting publication fails safely without substituting Tea Room or another design

### Requirement: Migrate premium offers once
The catalog SHALL replace the three temporary offer identities atomically. The upgrade MUST preserve the administrator's effective free and premium order, hidden choices, default wheel, grants and prior publications. A refresh MUST report current selectable editions and indicate that the former temporary entries are absent.

#### Scenario: Preserve disabled positions
- **GIVEN** Ripple pools is first in the premium order, Mountain fan is hidden and Lotus folio precedes Ink currents
- **WHEN** the administrator upgrades and reloads the catalog
- **THEN** the three editions occupy those same slots with the same enabled states
- **AND** re-enabling Mountain fan restores its prior position exactly once
- **AND** a previously unconfigured installation retains the original default sequence and the production exclusion of Tea Room

#### Scenario: Refresh a legacy menu
- **WHEN** a compatible client opens the picker with an old menu cached on a draft
- **THEN** the refreshed alternatives contain exactly one entry per enabled wheel, `previews` is explicitly empty and any `premium_order` references the enabled published keys in order
- **AND** disabled entries do not reappear as sample-only offers
- **AND** refresh alone leaves the pinned wheel and all observations unchanged
- **WHEN** the menu cannot refresh or a stale administrative reorder arrives after migration
- **THEN** the operation cannot select or publish a stale offer or overwrite the newer order

#### Scenario: Repeat or abort the upgrade
- **WHEN** an upgrade encounters a conflicting key or revision, an ambiguous old offer, a missing shared composition or a concurrent edit
- **THEN** it reports the conflict and preserves the existing catalog without partial publication, overwrites or lost settings
- **WHEN** setup succeeds and runs again
- **THEN** it preserves all identities, version counts, edits and settings without adding duplicate choices
