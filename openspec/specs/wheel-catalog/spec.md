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
Each successful reference catalog edit SHALL publish immutable Tea Room and Lotus folio versions in one transaction. Other wheel compositions SHALL publish an immutable snapshot when an administrator explicitly publishes the wheel. Every named node MUST store all configured languages together in that version. English, Ukrainian and Czech labels MUST satisfy the same publication checks.

#### Scenario: Reorganize the wheel
- **WHEN** an administrator edits the reference catalog and adds a nested category, moves a leaf, changes order or color, or renames a node
- **THEN** each completed edit is immediately visible to new sessions using those wheels and existing nodes retain their identities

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
Administrators SHALL be able to compose wheels from independently stored families and aromas through ordered relations and designate one published free wheel as the default. Each publication MUST fix its tree, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** Shino becomes the enabled default on initialization and on the one-time tier upgrade. Cloudy Mountains and Citrus remain free, as does Tea Room where permitted. Glazed Cup and Lotus folio become premium editions
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new Glazed Cup tastings use the 136-aroma Glazed Cup publication in the same slot
- **AND** Tea Room preserves the established catalog and Lotus folio shares its aroma identities
- **AND** the upgrade preserves earlier wheel versions for drafts and saved results. Subsequent publication respects the administrator’s visibility settings and default
- **AND** repeated initialization preserves edits, chosen default and existing identities
- **WHEN** an administrator associates an existing aroma with a family on another wheel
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
- **AND** the original 144-aroma publication is kept for historical records only and custom names remain unchanged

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

### Requirement: Successor to the original Minimalist publication
After initialization of the original 144-aroma Minimalist, the standard catalog SHALL publish the Flowing hues design as Glazed Cup, the next immutable artwork and composition of the same wheel. The publication SHALL contain 16 ordered families, 44 ordered subgroups and 136 distinct outer aromas with their approved English, Ukrainian and Czech labels and colors.

#### Scenario: Standard catalog
- **WHEN** a new installation finishes publishing the standard wheels or an unchanged original Minimalist receives the update
- **THEN** Glazed Cup contains, in order, Greens, Herbs, Floral, Fresh fruit, Dried fruit, Honey, Cream, Nuts, Grain, Spices, Wood, Forest, Mineral, Marine, Roast and Aged
- **AND** each aroma belongs to exactly one subgroup within one family, each subgroup has choices and the family, subgroup and aroma labels are complete in all three languages
- **AND** the prior wheel identities, the administrator's default, availability and any premium restrictions remain intact

#### Scenario: Fresh fruit
- **WHEN** a taster explores Fresh fruit in the new publication
- **THEN** Citrus contains Bergamot, Lemon and Mandarin, Orchard fruit contains Apple and Pear, and Stone fruit contains Apricot, Cherry and Peach in those orders
- **AND** Berries contains Raspberry and Strawberry, followed by Tropical fruit with Mango and Pineapple
- **AND** the other 15 families keep all 124 of their original aromas in order

#### Scenario: Stable choices across editions
- **WHEN** a retained aroma is displayed, selected, saved, filtered or matched across wheels
- **THEN** it keeps its existing identity even if its parent or its localized display label differs
- **AND** only the 136 aromas are eligible for recording and intensity in this publication
- **AND** Grapefruit, fruit Lime, Plum, Blackcurrant, Muscat grape, Honeydew melon, Longan and Lychee remain available in the original Minimalist and keep their identities wherever else present

### Requirement: Safe Minimalist publication and replay
The catalog SHALL expose a complete publication atomically, preserve local customizations and retain every historical wheel, draft and saved selection. Repeating the same update MUST preserve version counts, identities and subsequent administrator edits.

#### Scenario: Customized catalog or failed update
- **WHEN** the installed Minimalist composition or artwork has local changes, including unpublished membership edits
- **THEN** the automatic update leaves them intact and reports the skipped publication
- **WHEN** publication fails, encounters invalid membership or loses a race with an editor
- **THEN** no partial update or stale overwrite is visible, and the previous version remains usable

#### Scenario: Old drafts and reviews
- **WHEN** a guest resumes a pinned 144-aroma draft containing Lychee after publication, saves it as a member and retries that save
- **THEN** the original version remains valid and the retry returns the same saved result
- **AND** a subsequent private review still shows the original artwork, all 144 aromas, recorded infusions and strengths
- **AND** a new Flowing hues tasting rejects a Lychee pick, a family ID or a subgroup ID

#### Scenario: Independent wheels
- **WHEN** the update runs twice and an earlier Tea Room or Lotus folio result is opened
- **THEN** both earlier wheels keep their hierarchy, order, colors, artwork and selections, and the second update creates no extra versions or choices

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

### Requirement: Independent Shino publication
The catalog SHALL publish Shino as a free edition with key and style `shino`, artwork version 1 and its own ordered families and subgroups. After the tier upgrade, reseeding MUST preserve the chosen free default and existing publications.

#### Scenario: Initialize the stock edition
- **WHEN** the eligible stock catalog is seeded
- **THEN** Shino contains 16 families, 44 subgroups and 136 distinct aromas, including 12 in Fresh fruit
- **AND** those aromas reuse the stock Glazed Cup aroma identities while Shino retains its own hierarchy, localized labels and colors
- **AND** repeating the seed preserves the publication identity and administrator choices

#### Scenario: Respect local retirements
- **WHEN** an installation lacks an eligible aroma required for the initial Shino publication
- **THEN** initialization skips Shino without reactivating the aroma or publishing a partial wheel

### Requirement: Independent Citrus publication
The catalog SHALL support a distinct Citrus edition with its own immutable artwork and ordered hierarchy. Its first publication MUST contain the approved 16 families, 44 subgroups and 136 distinct aroma identities. The first publication SHALL be free and enabled. Existing wheel publications, visibility choices, grants and the administrator's default MUST remain unchanged.

#### Scenario: Initialize Citrus alongside existing wheels
- **WHEN** an installation prepares the first Citrus publication
- **THEN** its labels, order, relationships, family pigments and subgroup tints match the approved reference in English, Ukrainian and Czech
- **AND** Fresh fruit contains 12 choices and shared aromas retain their existing identities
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
