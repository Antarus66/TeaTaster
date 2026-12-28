# Flowing hues artwork

## ADDED Requirements

### Requirement: Glazed overview
The Flowing hues Full wheel SHALL show the complete published hierarchy around a continuous glazed cup. It SHALL preserve the approved botanical colors and distinguish families, subgroups, inspected groups and recorded aromas at rest and during interaction.

#### Scenario: All families
- **WHEN** a taster opens the standard Flowing hues wheel or closes the active group, with or without recorded picks
- **THEN** Floral is centered at twelve o’clock, the 16 muted colored family headers follow the outer arc and all 44 subgroup names remain visible inside the wheel
- **AND** the pigments converge into a still, luminous swirl of jade, ivory, amber and copper in the center
- **AND** recorded marks stay visible while the center is clear of captions, logos and controls

#### Scenario: Family separation
- **WHEN** the viewer follows each of the 16 family boundaries from the rim toward the center
- **THEN** a fine warm-white line with clear space on each side curves into the shared swirl at the lighter circular reflection around the cup base
- **AND** no white dividing line occurs between subgroups or between aromas of the same family

#### Scenario: Flowing hues within a family
- **WHEN** a viewer compares adjacent subgroups, including the five in Fresh fruit
- **THEN** each of the 28 internal boundaries joins related tints along one softly feathered, gently irregular curve without a gap or rigid radial seam
- **AND** the tint continues into the corresponding aroma band on wide wheels
- **AND** letters, focus outlines, selection marks and activation areas stay crisp and stationary when the language or active infusion changes

### Requirement: Inspection and selection on Flowing hues
Flowing hues SHALL distinguish navigation from recording. Inspection SHALL be reversible without changing the wheel size, infusion, selections or strengths. Every aroma MUST remain reachable by keyboard, touch and pointer, with visible focus and localized accessible names and states.

#### Scenario: Open and close a group
- **WHEN** the taster opens Floral and then Sweet blossoms
- **THEN** the active family and subgroup receive distinct emphasis and the center shows the inspected group without creating a pick
- **WHEN** the taster activates the same header or subgroup again, chooses All families or presses Escape while inspecting
- **THEN** the full swirl returns and focus stays on or returns to an available control

#### Scenario: Pick and remove
- **WHEN** a taster activates Orchid from the wide wheel or the companion choices
- **THEN** Sweet blossoms opens and Orchid toggles once for the current infusion, with matching selection feedback on the wheel, in the list and in Selections
- **AND** a selected aroma on a wide wheel has a deep fill and bold light label, the family has a dot and the rim keeps its shape
- **AND** hover, keyboard focus and the intensity gesture do not cause an extra toggle
- **WHEN** the taster removes the last visible pick for that family
- **THEN** its recorded marker clears independently of the inspected group and other infusions

#### Scenario: Consistent measurements
- **WHEN** a taster changes language, crosses the compact layout threshold or switches among Full wheel, Taste profile and Taste evolution 3D
- **THEN** the same selected identities, canonical outer angles, intensity levels and infusion assignments feed both projections
- **AND** compact label spacing and decorative curves never change measured positions

#### Scenario: Review and historical isolation
- **WHEN** a viewer opens a saved or shared Flowing hues result after a catalog or visibility change
- **THEN** the original artwork, order, localized hierarchy, colors and recorded selections remain available for inspection and filtering without editing controls
- **AND** anonymous inspection needs only the public result and reveals no private edition, version ID, draft or selection options for other wheels
- **WHEN** an earlier result or a result with an unsupported wheel is opened
- **THEN** earlier supported artwork keeps its established rendering and an unsupported wheel shows the established recovery state without silently substituting today's wheel

## MODIFIED Requirements

### Requirement: Concentric wheel labels
On legacy artwork, live, saved and shared wheels SHALL center each family, subgroup and taste or texture label on a circular arc concentric with its band. Letters SHALL follow the local tangent. Labels centered in the lower semicircle SHALL read upright from left to right. Family and subgroup names SHALL use weight 400 and retain uppercase lettering and existing sizes, with larger family names. Choices SHALL retain their sizes and use the shared choice weights and spacing.

#### Scenario: Reading around the wheel
- **WHEN** a viewer compares captions at the top, sides and bottom
- **THEN** the letters follow the curvature throughout each word and the bottom words read upright
- **AND** captions centered exactly at three or nine o’clock retain the clockwise direction

#### Scenario: Language and available space
- **WHEN** a viewer switches among English, Ukrainian and Czech at 1440 × 900 or 390 × 844
- **THEN** even long captions and narrow subgroups show their complete words inside their sectors without clipping or overlap
- **AND** the circle, dividers and selection positions stay fixed at each viewport size

#### Scenario: Selecting a curved taste word
- **WHEN** a taster hovers, focuses, selects and clears a taste by pointer, touch or keyboard as applicable
- **THEN** the existing emphasis and keyboard focus remain visible in their respective states and the text stays on its arc
- **AND** pressing the word activates the same choice as pressing its sector

#### Scenario: Review after catalog edits
- **WHEN** a viewer opens a saved or shared tasting after the current catalog changes
- **THEN** the curved words fit the saved hierarchy and original localized names with their original colors, order and highlights
- **AND** interacting with the wheel cannot change the tasting

#### Scenario: Matching category weights
- **WHEN** a viewer opens a live, saved or shared wheel containing Sweets and its subgroups
- **THEN** Sweets, Bread, Cocoa, Lactic and Saccharine all render at weight 400, as do the other families and subgroups
- **AND** the existing fitted lengths, positions, colors and selection emphasis remain unchanged

#### Scenario: Room for radial aromas
- **WHEN** the same outer aroma is shown at rest, on hover and selected
- **THEN** its fitted length stays fixed at 0.68 times 22 wheel units per localized character up to 247 wheel units
- **AND** the complete label stays within its sector while neighboring words, dividers and hit targets remain stationary

#### Scenario: Consistent choice emphasis
- **WHEN** a viewer compares taste, character and aroma choices
- **THEN** each uses 0.035em letter spacing and weight 450 at rest, 525 during unselected pointer preview and 700 when selected

#### Scenario: Czech sector fit
- **WHEN** a taster views long Czech labels with diacritics on the guest, live, private and shared wheels at desktop and phone sizes
- **THEN** the text stays legible at rest, on focus or hover and when selected with no clipped accents or overlapping neighbors
- **AND** the same node IDs keep their angles, hit areas, version colors and emphasis and the two profile views keep their underlying points

### Requirement: Deep paper grain on the tasting wheel
On legacy artwork, live, saved and publicly shared tasting wheels SHALL show the same paper fibres as the page at the stronger Deep grain intensity approved in revision 1. The treatment SHALL cover only the colored category and outer aroma bands and the pink half of the inner character ring, preserve each wheel version’s segment colors and opacity, and leave the underlying wheel usable when the texture is unavailable.

#### Scenario: Consistent grain at both sizes
- **WHEN** a viewer opens a wheel on desktop or phone in English or Ukrainian
- **THEN** the grain continues across segment boundaries at the page fibre scale with the stronger appearance shown in the approved design
- **AND** the center, taste ring, uncolored half of the character ring, outer margin and surrounding page retain their existing appearance
- **AND** the wheel fits in the same space with unchanged labels and dividers

#### Scenario: Inner character grain
- **WHEN** a wheel includes the pink character band containing Refined, Fresh, Full and Distinctive
- **THEN** the same Deep grain covers the entire pink semicircle at the same scale and alignment as the outer bands
- **AND** the pink fill, its opacity and all character hit targets stay unchanged

#### Scenario: Interactive wheel
- **WHEN** a taster previews, focuses, selects or deselects a choice by pointer, touch or keyboard
- **THEN** the same choice responds and the applicable focus, preview and selection indicators remain legible above the grain

#### Scenario: Historical palette
- **WHEN** a viewer filters a saved or shared tasting by infusion after catalog colors have changed
- **THEN** the wheel retains the recorded version’s colors and fill opacity, shows the corresponding highlights with the same grain and stays read-only

#### Scenario: Missing paper asset
- **WHEN** the paper tile cannot load
- **THEN** the wheel retains its original segment fills, labels, size and interaction behavior without an opaque covering

### Requirement: Continuous selected outer segments
On legacy artwork with a dashed rim, the wheel SHALL extend each selected outer aroma by the radial distance between the normal color edge and the dashed ring. The segment SHALL retain its versioned fill, selection highlight and perimeter stroke continuously through the extension, with no stroke across the former edge.

#### Scenario: Selection at any wheel size
- **WHEN** a user selects one or more adjacent outer aromas on desktop or phone
- **THEN** each selected segment reaches radius 995 in the existing wheel coordinates, with the ordinary edge at 980 and the dashed ring at 965
- **AND** labels, dividers, unselected neighbors, inner rings and the fitted wheel stay in place

#### Scenario: Selection changes
- **WHEN** a pick leaves the active selection through removal, tapping its extended tip or switching infusions
- **THEN** its full sector immediately returns to the ordinary radius
- **AND** hover or focus alone does not extend an unselected sector

#### Scenario: Read-only review
- **WHEN** a saved or shared wheel displays selected aromas for the visible infusion filter
- **THEN** only those selected outer aromas extend and inspecting them does not edit the tasting
