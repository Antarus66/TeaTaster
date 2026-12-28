# Flowing hues publication

## ADDED Requirements

### Requirement: Successor to the original Minimalist publication
After initialization of the original 144-aroma Minimalist, the standard catalog SHALL publish Flowing hues as the next immutable artwork and composition of the same free wheel. The publication SHALL contain 16 ordered families, 44 ordered subgroups and 136 distinct outer aromas with their approved English, Ukrainian and Czech labels and colors.

#### Scenario: Standard catalog
- **WHEN** a new installation finishes publishing the standard wheels or an unchanged original Minimalist receives the update
- **THEN** the current Minimalist contains, in order, Greens, Herbs, Floral, Fresh fruit, Dried fruit, Honey, Cream, Nuts, Grain, Spices, Wood, Forest, Mineral, Marine, Roast and Aged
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
- **WHEN** the update runs twice and an earlier T room or Lotus folio result is opened
- **THEN** both earlier wheels keep their hierarchy, order, colors, artwork and selections, and the second update creates no extra versions or choices

## MODIFIED Requirements

### Requirement: Reusable catalogs and free default
Administrators SHALL be able to compose wheels from independently stored families and aromas through ordered relations and designate one published free wheel as the default. Each publication MUST fix its tree, name, renderer identity and artwork version.

#### Scenario: Initialize and extend
- **WHEN** an installation initializes or upgrades
- **THEN** the stock catalog retains three free wheel identities, Minimalist, T room and Lotus folio, with Minimalist as the initial default
- **AND** the original 144-aroma Minimalist remains available to pinned drafts and results, while new stock tastings use the 136-aroma Flowing hues publication in the same Minimalist slot
- **AND** T room preserves the established catalog and Lotus folio shares its aroma identities
- **AND** publication respects administrator visibility settings and an existing choice of default
- **AND** repeated initialization preserves edits, chosen default and existing identities
- **WHEN** an administrator associates an existing aroma with a family on another wheel
- **THEN** the aroma retains its identity and earlier publications remain unchanged

#### Scenario: Choose a default
- **WHEN** an authorized administrator selects another published free wheel
- **THEN** future starts receive its current version with the free alternatives and can retrieve each complete published tree by version
- **AND** users without administrative permission cannot change the default
- **AND** premium, missing or unpublished defaults are rejected without losing the previous default
