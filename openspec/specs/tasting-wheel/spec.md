# tasting-wheel Specification

## Purpose

Live highlights and read-only historical wheel exploration.

## Requirements

### Requirement: Live highlighting
The active wheel SHALL visually mark selected leaves for the current infusion or all selections when tracking is off.

#### Scenario: Pick and remove
- **WHEN** a leaf is selected and then removed through its chip
- **THEN** the corresponding highlight appears and disappears immediately

#### Scenario: Switch infusion
- **WHEN** a leaf was picked only in infusion 1 and the taster activates 2
- **THEN** the highlight clears until 1 is active again

### Requirement: Historical wheel
Saved sessions SHALL use their pinned artwork version with the complete original hierarchy, original English and Ukrainian names plus the Czech names reviewed for that exact version, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer resizes the window, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

#### Scenario: Consistent Czech names
- **WHEN** a viewer selects Čeština on a historical result whose categories, leaves and colors changed later
- **THEN** the wheel, chips, accessible descriptions, profile table, trace selector and 3D labels use the historical Czech names for the same IDs
- **AND** the viewer can inspect unselected and retired choices without editing the saved tasting or substituting the current catalog

#### Scenario: Access ends
- **WHEN** the owner reopens a saved premium tasting after losing access, a default changes or the gallery is disabled
- **THEN** the owner can still inspect the original wheel, profile and tower without reselecting it or gaining a new entitlement
- **AND** older records without a stored style keep their original tree using Tea Room

### Requirement: Historical filtering
Tracked history SHALL offer All infusions by default and a filter for each recorded number. Untracked history SHALL show all picks without numbered filters.

#### Scenario: Shared aroma
- **WHEN** Honey occurs in 1 and 3 and Rose only in 3
- **THEN** All shows both, choosing 1 shows only Honey as selected and choosing 3 highlights both while keeping the full wheel visible

### Requirement: Saved tasting workspace
Saved tasting review SHALL open on Full wheel and use the live tasting workspace’s paper, header proportions, wheel placement and responsive panels. Full wheel SHALL show read-only tea details, the complete historical wheel and recorded selections. Browsing SHALL fit the viewport with scrolling confined to the active panels.

#### Scenario: Wide review
- **WHEN** an owner follows a tea link from history or opens its saved result directly at 1440 × 900
- **THEN** a 48 px header sits above two 270 px independently scrollable panels flanking an 840 px square wheel centered at (720, 474)
- **AND** 14 px outer margins, 16 px column gaps and 6 px top and bottom insets align the hanging scrolls with the wheel
- **AND** the borderless header with its centred view tabs and workspace share a subtle paper grain, with woven green bands, fixed rollers, centered serif titles and leaf dividers on Tasting details and Selections
- **AND** the left panel shows name, available type, producer and year, localized start date in the viewer’s time zone and time through seconds, optional accessible rating, and multiline notes, with no Brewing section or related divider
- **AND** long text and many groups leave the complete wheel fitted and the review rows reachable

#### Scenario: Reading a saved tasting
- **WHEN** a viewer compares a saved tasting to live tasting with the same language, viewport, pinned wheel and highlighted IDs
- **THEN** the complete wheel retains its fitted size, position, sector colors, labels and emphasis
- **AND** the tea name heads its available facts and timestamp, the rating appears as labeled read-only stars and notes retain line breaks
- **AND** missing optional values leave no blank fields or unused separators
- **AND** there are no tea pickers, editable rating or brewing controls, tracking toggles, infusion steppers, assignment actions, removal crosses, Save tasting action or draft notices in the review
- **AND** pressing a wheel sector cannot change highlights, selections, the saved record or any draft

#### Scenario: Rollers and artwork
- **WHEN** the two scrolls have spare height
- **THEN** the hills appear below the details and above any owner footer, and the valley appears below the rows
- **WHEN** long notes or groups up to infusion 20 fill a scroll
- **THEN** its landscape shrinks or disappears independently without adding scroll distance or obscuring focus, the last row or actions
- **AND** scrolling one panel leaves its frame, the header, the wheel and the other panel in place

#### Scenario: Compact review
- **WHEN** the viewport narrows to 390 × 844 or 320 × 568
- **THEN** a paper Details switch with the tea name sits above the circular wheel, with a scrollable Selections pane below it and no document scrolling
- **AND** green edges frame the switch and horizontal rules frame the active pane without rollers, woven bands or artwork
- **AND** at 390 × 844 with Details collapsed, 16 px side insets, a 44 px switch and a 358 px square wheel match the live layout
- **WHEN** the viewer opens Details and returns to Selections
- **THEN** a single pane switches in place, the full tea name is available in Details, the wheel refits and focus stays on the switch
- **AND** rotation, panel expansion and language changes preserve the chosen filter and wheel view

#### Scenario: Intermediate and short screens
- **WHEN** a viewer rotates through 768 × 1024, 1024 × 768 and 740 × 360
- **THEN** one framed pane switches between Details and Selections below the wheel in portrait or beside it in landscape
- **AND** the wheel can shrink to fit, all content stays reachable and the chosen infusion survives the transition back to three columns

#### Scenario: Unavailable historical wheel
- **WHEN** the pinned wheel is missing or cannot be displayed
- **THEN** the viewer sees an accessible localized error with Retry while available tea details and measurements remain readable
- **AND** the review never substitutes the current wheel or changes a local draft

#### Scenario: Inspect saved profiles
- **WHEN** a viewer opens Taste profile or 3D from a saved tasting
- **THEN** the same view tabs, tracing panel and plot used during tasting display only the saved observations and original wheel
- **AND** repeated aromas use their own saved intensity in each infusion, with level 4 for each missing value, even after catalog edits or retirement
- **AND** navigating views, filtering, rotating and inspecting never change a saved observation, access a live draft for data or open the intensity editor
- **WHEN** the viewer returns to Full wheel
- **THEN** the usual read-only details, applicable owner actions and selectable review rows are available, with no simulation of resuming a saved record
- **WHEN** the historical wheel cannot be loaded
- **THEN** no projection substitutes a current wheel and the same accessible recovery, available readings and details remain usable

### Requirement: Linked review summaries
In Full wheel a tracked review SHALL keep All infusions and each recorded infusion visible as compact selectable rows without selection totals. Numbered rows SHALL follow All infusions in ascending order with centered serif titles, centered wrapping read-only chips and optional readings beneath those chips. Selection SHALL drive the wheel highlights.

#### Scenario: Combined view
- **WHEN** Lemon and Rose occurred in 1 and Lemon and Fresh in 3
- **THEN** All infusions starts selected as a label-only reset row without a repeated chip list, repeat note or count
- **AND** each numbered row shows its two chips, including Lemon in each, with no row for 2
- **AND** the full wheel highlights all three choices

#### Scenario: Individual view
- **WHEN** the viewer activates the infusion 3 row by click, touch, Enter or Space
- **THEN** only that row has the pressed state and celadon emphasis and only Lemon and Fresh are highlighted
- **AND** all rows retain their read-only chips and any recorded readings and the record and local drafts stay unchanged
- **AND** the row remains a single target at least 44 px high with visible keyboard focus and no separate tab stops on its chips
- **AND** activating the label, a chip, a reading or padding within the row selects that same infusion without moving, hiding or duplicating any row
- **WHEN** the viewer returns to All infusions
- **THEN** the combined highlights return without moving or duplicating readings

#### Scenario: Partial or missing measurements
- **WHEN** one group contains only temperature and duration and another contains no readings
- **THEN** the first row shows a single muted line below its chips such as “90 °C · 30 s” and the second retains its chips without a measurement line, gap or placeholder
- **AND** only saved values appear in temperature, volume, weight and duration order with localized units and middle dots between values

#### Scenario: No measurements anywhere
- **WHEN** a tracked or untracked result has no readings
- **THEN** selections remain visible without any brewing heading, measurement placeholder, empty wrapper or spare divider

#### Scenario: Choice identity and untracked results
- **WHEN** an untracked result includes different IDs with the same translated name
- **THEN** the viewer sees one unnumbered set, separate chips for both IDs and any recorded session measurements once below the chips with the same formatting and no numbered filters
- **AND** all three rings use their saved labels and colors, with no removal controls

#### Scenario: Language, identity and ordering
- **WHEN** the viewer switches among English, Ukrainian and Czech with a numbered row selected
- **THEN** each group orders its choices by localized label with stable ID ordering for ties, keeping distinct choices with identical labels
- **AND** the groups retain their numbers, colors and occurrences, the same row stays pressed and the wheel highlights the same IDs
- **AND** user-entered names and notes keep their original text

#### Scenario: Carry a review selection through both projections
- **WHEN** a viewer selects infusion 3 in Full wheel and opens Taste profile
- **THEN** the projected contour and panel both select 3
- **WHEN** the viewer switches to 3D, selects 6 and returns to Full wheel
- **THEN** the read-only row for 6 is visible and pressed with its original badges and measurements, and the wheel highlights its choices
- **WHEN** the viewer selects All in a projection and returns
- **THEN** the combined row and highlights are restored, with no remaining trace or projection controls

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

### Requirement: Read-only strength in saved results
Saved review SHALL display the recorded optional intensity at the upper right of each corresponding aroma chip using its original label and color for the selected language. Intensity SHALL remain specific to the occurrence, independent of which infusion is highlighted.

#### Scenario: Review repeated aromas
- **WHEN** a result opens with Lemon at 4 in infusion 1, Lemon at 2 in infusion 2, Jasmine at 5 and Light honey unrated
- **THEN** the numbered rows show those exact digits and Light honey stays plain
- **AND** All infusions remains a label-only reset with the union of highlights and no aggregate intensity
- **WHEN** a viewer selects a numbered row, including its chip area, changes language or switches between Details and Selections on a phone
- **THEN** values stay attached to their original IDs and numbers, and selecting a row controls only the wheel filter
- **AND** each row remains a single accessible target with no chip controls or strength editor

#### Scenario: Unnumbered result and older records
- **WHEN** the viewer opens an untracked result
- **THEN** recorded session strengths appear once on the corresponding chips, with no infusion filters or hidden numbered values
- **WHEN** a result contains no recorded strengths
- **THEN** the original chip layout remains intact without empty markers or a slider

#### Scenario: Different levels of detail
- **WHEN** a user opens a tasting from a timeline card with a repeated aroma
- **THEN** the card keeps one plain chip per distinct ID and detail reveals each original occurrence and its optional strength
- **AND** intensity changes no historical sector color, typography or highlight weight

### Requirement: Style-independent catalog
Wheel selection SHALL support distinct compositions. A drawing for a given edition MUST preserve its complete stable identities, hierarchy, ring membership, order, localized names, measured angles and versioned colors.

#### Scenario: Preserve the reference wheel
- **WHEN** a taster resumes a draft or opens a result pinned to the original expanded Tea Room or Lotus folio publication
- **THEN** all 120 outer aromas, 10 taste and texture choices, 12 character choices and their recorded strengths and assignments remain available under the same identities
- **AND** the two meanings of Lime remain distinct
- **AND** refreshing the menu, restoring a session or changing a default never upgrades the pinned publication

#### Scenario: Choose current Lotus folio
- **WHEN** an eligible taster explicitly chooses the standard Lotus folio edition assigned to `TeaWheel`
- **THEN** its full wheel, 2D profile and 3D evolution use the same 128 outer aromas from `TeaWheel` with the Lotus artwork
- **AND** taste and texture or character choices exclusive to `TeaRoom` cannot be submitted on that publication
- **AND** after saving, the owner and an authorized public viewer see the correct artwork and recorded choices without an additional private field in the public wheel

#### Scenario: Switch between designs using TeaWheel
- **WHEN** an eligible taster switches from Shino to Citrus and then to current Lotus folio on the same composition revision
- **THEN** every selected ID, tracked or untracked strength and infusion assignment survives, without a removal notice
- **AND** the artwork and localized design captions follow the selected wheel while its shared membership and order stay the same

#### Scenario: Cross a composition boundary deliberately
- **GIVEN** a draft on Tea Room or historical Lotus folio has a shared aroma in two infusions, a reference-only choice and an inner ring choice
- **WHEN** the taster explicitly switches to a current `TeaWheel` edition
- **THEN** matching IDs keep their assignments and strengths, the existing notice lists only the lost choices and affected infusions, and immediate undo restores the exact source publication and observations
- **AND** a switch back to Tea Room where available uses the same identity and undo rules
- **AND** failed requests, stale responses and pending retries leave the pinned draft intact

#### Scenario: Preserve catalog edits and archived wheels
- **WHEN** new families or choices are published
- **THEN** their new edition reflects those changes while earlier versions retain all of their content
- **AND** each drawing fits the actual family sizes

#### Scenario: Preserve input and read-only review
- **WHEN** a taster changes an editable draft after selecting choices with different strengths per infusion
- **THEN** all surviving choices retain their identities, assignments, highlights and strengths
- **AND** the draft advances without submitting a tasting
- **WHEN** the owner inspects an older result
- **THEN** the original wheel remains read-only with its recorded labels, colors and filtering

#### Scenario: Selection follows the artwork
- **WHEN** a taster selects or removes a choice
- **THEN** Lotus highlights its petal row, Ink traces its curved lane and Mountain marks its fold and list entry with visible emphasis independent of color
- **AND** a family can be inspected on the fan without changing a selection and the same actions remain available to keyboard and touch users

#### Scenario: Switch names without changing the drawing
- **GIVEN** two different named wheels have identical designs, artwork versions and composition revisions
- **WHEN** an eligible taster chooses the second wheel
- **THEN** the draft advances to that exact publication, shows its own name and keeps all picks, intensities and assignments without a removal notice
- **AND** matching artwork or choice IDs alone cannot satisfy the switch if the server returns another publication

#### Scenario: Keep a draft across an administrative edit
- **GIVEN** a draft is pinned to a named wheel and an administrator changes its design or collection
- **WHEN** the taster resumes the draft, refreshes the menu or switches views
- **THEN** the draft keeps its original publication, rendering and measurements
- **WHEN** the taster explicitly chooses a newly published version of the same wheel
- **THEN** the selected version supplies the drawing and collection in all three views
- **AND** a collection change reconciles stable choice IDs and retains the removal notice and immediate undo for lost choices, even if the drawing is unchanged
- **AND** undo restores the exact former version and observations, including any earlier inner-ring choices
- **AND** an unavailable or mismatched publication cannot replace a draft or its pending request

### Requirement: Continuous selected outer segments
On legacy artwork with a dashed rim, the wheel SHALL extend each selected outer aroma by the radial distance between the normal color edge and the dashed ring. The segment SHALL retain its versioned fill, selection highlight and perimeter stroke continuously through the extension, with no stroke across the former edge.

#### Scenario: Selection at any wheel size
- **WHEN** a user selects one or more adjacent outer aromas on desktop or phone
- **THEN** each selected segment reaches radius 995 in the existing wheel coordinates, with the ordinary edge at 980 and the dashed ring at 965
- **AND** labels, dividers, unselected neighbors, inner rings and the fitted wheel stay in place

#### Scenario: Selection changes
- **WHEN** a pick leaves the active selection through chip removal or switching infusions
- **THEN** its full sector immediately returns to the ordinary radius
- **AND** hover or focus alone leaves the unselected sector at the ordinary radius
- **WHEN** a taster activates the extended tip of an editable aroma
- **THEN** the tip accepts the same Track strength gestures as the rest of the aroma
- **AND** the slider can open while the tip stays extended

#### Scenario: Read-only review
- **WHEN** a saved or shared wheel displays selected aromas for the visible infusion filter
- **THEN** only those selected outer aromas extend and inspecting them does not edit the tasting

### Requirement: Glazed overview
The Flowing hues Full wheel SHALL show the complete published hierarchy around a continuous glazed cup. It SHALL preserve the approved botanical colors and distinguish families, subgroups, inspected groups and recorded aromas at rest and during interaction.

#### Scenario: All families
- **WHEN** a taster opens the standard Flowing hues wheel or closes the active group, with or without recorded picks
- **THEN** Flowers is centered at twelve o’clock, the 16 muted colored family headers follow the outer arc and all 32 subgroup names remain visible inside the wheel
- **AND** the pigments converge into a still, luminous swirl of jade, ivory, amber and copper in the center
- **AND** recorded marks stay visible while the center is clear of captions, logos and controls

#### Scenario: Family separation
- **WHEN** the viewer follows each of the 16 family boundaries from the rim toward the center
- **THEN** a fine warm-white line with clear space on each side curves into the shared swirl at the lighter circular reflection around the cup base
- **AND** no white dividing line occurs between subgroups or between aromas of the same family

#### Scenario: Flowing hues within a family
- **WHEN** a viewer compares adjacent subgroups, including the two in Bright fruit
- **THEN** each of the 16 internal boundaries joins related tints along one softly feathered, gently irregular curve without a gap or rigid radial seam
- **AND** the tint continues into the corresponding aroma band on wide wheels
- **AND** letters, focus outlines, selection marks and activation areas stay crisp and stationary when the language or active infusion changes

### Requirement: Inspection and selection on Flowing hues
Flowing hues SHALL distinguish navigation from recording. Inspection SHALL be reversible without changing the wheel size, infusion, selections or strengths. Every aroma MUST remain reachable by keyboard, touch and pointer, with visible focus and localized accessible names and states.

#### Scenario: Open and close a group
- **WHEN** the taster opens Flowers and then Sweet blossoms
- **THEN** the active family and subgroup receive distinct emphasis and the center shows the inspected group without creating a pick
- **WHEN** the taster activates the same header or subgroup again or presses Escape while inspecting
- **THEN** the full swirl returns and focus stays on or returns to an available control

#### Scenario: Pick and remove
- **WHEN** a taster activates Orchid from the wide rim, the center or the compact list
- **THEN** Garden flowers opens and the slider edits Orchid in the current group
- **AND** Orchid joins that group if absent. Its selection appears in Selections and wherever Orchid is visible
- **AND** a selected aroma on a wide wheel has a deep fill and bold light label, the family has a dot and the rim keeps its shape
- **AND** hover, focus and slider actions preserve that selection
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

### Requirement: Cloudy Mountains paper wheel
Cloudy Mountains SHALL combine the family and subgroup palette of A · Quiet with the center painting size, soft mask and lettering of B · Morning mist. One ink landscape of misty hills, trees and water SHALL remain visible at the center during inspection, recording and review. Its soft edges SHALL fade into warm paper while family colors grow clearer toward the rim. The landscape MUST be decorative and leave all actions and focus targets unobstructed.

#### Scenario: Read the complete wheel
- **WHEN** a taster opens the standard Cloudy Mountains wheel
- **THEN** Flowers is centered at noon, family captions curve around the outside in published order and subgroup names read radially
- **AND** narrow paper gaps separate families and fine internal lines distinguish adjacent subgroups on the detailed wheel
- **AND** the painted edges meet the inner color washes without a hard frame, repeated landscape, dark wash across the aroma labels, glaze swirl or mechanical markings

#### Scenario: Preserve readability if the painting is unavailable
- **WHEN** the center illustration fails to load
- **THEN** the paper, family colors, labels and selection markers remain visible
- **AND** browsing, recording where permitted and review keep their existing controls and focus order

#### Scenario: Select from the detailed rim
- **WHEN** more than 620 CSS pixels are available for the wheel
- **THEN** the rim exposes individual aromas and a family or subgroup highlights only its own band on hover
- **AND** category labels have no activation, persistent highlight or keyboard stop and Selections contains no companion choices

#### Scenario: Inspect without recording
- **WHEN** the wheel measures at most 620 CSS pixels and the taster opens Bright fruit and inspects Citrus by pointer, touch or keyboard
- **THEN** the family has a dark cap with light lettering, the subgroup has a stronger wash and bold label, and the compact list shows Lemon
- **AND** the painting remains in place and the wheel size, active infusion, observations and strengths remain unchanged
- **WHEN** the taster activates the same header or subgroup again or presses Escape while inspecting
- **THEN** the list closes, focus returns to the opener and the same choices remain recorded

#### Scenario: Record and remove one occurrence
- **WHEN** the taster activates Lemon on the detailed wheel or from the compact list
- **THEN** the slider edits Lemon in the current group
- **AND** Lemon joins that group if absent. The wheel, any open list and Selections show it as selected
- **AND** a selected detailed label has a tinted sector, bold dark lettering and an outer dot
- **AND** focus, hover, committing an intensity and dismissing the slider preserve that selection
- **WHEN** the last visible pick in Citrus is removed
- **THEN** its recorded marker clears without closing inspection or changing another infusion

### Requirement: Cloudy Mountains history and privacy
A Cloudy Mountains tasting SHALL retain its pinned publication, artwork, localized hierarchy, recorded occurrences and strengths across reload, submission, retry and read-only review. Anonymous review MUST use only the permitted public result.

#### Scenario: Restore after availability changes
- **WHEN** the administrator disables Cloudy Mountains or changes the default after a taster saves a local draft
- **THEN** that draft resumes with its original wheel, including from its locally stored tree
- **AND** the taster can finish it and retry the same submission without changing publication or creating a duplicate result
- **AND** the owner can inspect the complete saved wheel after later catalog changes without controls to change the wheel or observations

#### Scenario: Inspect an anonymous result
- **WHEN** a visitor opens a valid share of a Cloudy Mountains result
- **THEN** the wheel revision and original tree identify the paper drawing even if another wheel uses an identical tree
- **AND** family inspection and infusion filtering change only the visible highlights
- **AND** the visitor receives no private wheel ID, edition metadata, owner controls, offers or draft data and needs no catalog lookup
- **WHEN** the grant is revoked
- **THEN** a subsequent request cannot retrieve the result

#### Scenario: Isolate editions
- **WHEN** a reader encounters a private publication with inconsistent artwork and revision, an unsupported revision or a malformed hierarchy
- **THEN** the existing recovery path preserves stored data and prevents recording against a different wheel
- **WHEN** earlier Minimalist, Glazed Cup, Tea Room or Lotus folio results are opened
- **THEN** each keeps its original drawing, composition, colors and recorded selections

### Requirement: Shino full wheel and aroma list
The Shino Full wheel SHALL keep the bridge in iron brushwork beneath a crackled glaze, with Flowers centered at the top of the stock wheel. The detailed and compact presentations MUST expose the same published aroma choices.

#### Scenario: Inspect the detailed wheel
- **WHEN** the taster opens the detailed Shino wheel
- **THEN** the rim shows localized aromas within their subgroups and families
- **AND** the taster can select an aroma directly and record its strength
- **AND** family and subgroup labels only highlight on hover and cannot open a list

#### Scenario: Inspect a compact wheel
- **WHEN** the available width calls for the compact Shino wheel
- **THEN** the wheel shows the family and subgroup index with equal space for each subgroup and opens the corresponding aroma list when the viewer activates a family or subgroup
- **AND** closing the list returns keyboard focus to its opener when opened by keyboard
- **AND** the saved owner review allows inspection without changing selections or strengths

### Requirement: Citrus print
Citrus Full wheel SHALL match the selected Painted 05 reference in live and historical use. Its warm paper, transparent family washes, hairline divisions, curved uppercase serif family captions and radial subgroup labels MUST remain legible. The peeled orange, trailing peel, green leaf and two dried persimmons MUST occupy the center. The image is decorative.

#### Scenario: See the approved illustration
- **WHEN** a taster opens a complete Citrus wheel
- **THEN** the fruit appears in the clear central space surrounded by the entire hierarchy, with Flowers centered at the top in the initial publication
- **AND** grain and illustrations leave controls and labels unobstructed
- **WHEN** the local image cannot load
- **THEN** the wheel retains its paper, colors, positions, accessible names and controls without requesting external artwork

#### Scenario: Read a selected sector
- **WHEN** a taster hovers, focuses, selects or removes an individual Citrus aroma
- **THEN** its emphasis changes without moving its label, neighbors, dividers or hit area
- **AND** a selection is identifiable by both weight and a visible mark even without relying on color
- **AND** keyboard focus remains distinct from selection

### Requirement: Inspect Citrus without recording a category
Citrus SHALL allow family and subgroup navigation only on the compact wheel. Opening or closing a group there SHALL change only the inspected range. Editable Citrus tastings MUST support individual aroma selection, removal, infusion assignment and optional intensity through the existing controls.

#### Scenario: Pick on the detailed print
- **WHEN** a taster clicks Bright fruit or Citrus and then picks Lemon on the detailed rim
- **THEN** Lemon joins the active group
- **AND** the slider follows the current Track strength mode
- **AND** the detailed wheel shows the fruit in the center with the inspection closed
- **AND** the taster can reach the same aroma again by keyboard without opening a list

#### Scenario: Inspect then record
- **WHEN** the taster opens Bright fruit and Citrus within it on a compact wheel
- **THEN** the compact list exposes Bergamot, Mandarin, Lemon and Lime without recording any of them
- **WHEN** the taster selects Lemon, sets a strength and browses a different group
- **THEN** only Lemon is added for that action and its strength and infusion assignment remain unchanged
- **AND** clearing the strength retains the pick with its rating unset

#### Scenario: Inspect a result
- **WHEN** the owner or a public viewer inspects a Citrus group or filters a saved tasting by infusion
- **THEN** the wheel, Selections and any open compact list show the corresponding recorded aromas and scores, preserving unset scores
- **AND** inspection offers no way to change the recorded aromas, strengths or edition

### Requirement: Category interaction follows the visible wheel
In guest preview, live tasting and saved or public Full wheel views, a family or subgroup SHALL accept activation only when it reveals a separate presentation of individual choices. Categories MUST never count as picks. The rule SHALL follow the displayed artwork and available wheel diameter, including temporary styles.

#### Scenario: Hover a category or subcategory
- **WHEN** a pointer hovers over a family or subgroup label
- **THEN** only that label or its band receives temporary emphasis, with no change to related aromas, other sectors, inspection, current infusion or Selections
- **WHEN** the pointer leaves
- **THEN** the emphasis clears and existing selection and inspection marks remain intact

#### Scenario: No separate choices
- **WHEN** a viewer encounters a family or subgroup that reveals no separate aroma choices, including detailed Shino, Cloudy Mountains and Citrus
- **THEN** its localized label remains readable without button semantics, a pressed state, a pointer cursor or a keyboard stop
- **AND** click, tap, hold, Enter and Space on it do not select a nearby aroma, change focus to a panel, open details, start a draft, set strength or persist a highlight

#### Scenario: Navigate to choices
- **WHEN** a viewer activates a family or subgroup that exposes choices in the Glazed Cup center, a compact list or the Mountain fan list by keyboard, touch or pointer
- **THEN** those choices become available without changing any pick, strength, infusion or saved data
- **AND** only controls with a destination remain actionable, including the fan folds and excluding inert subgroup headings

#### Scenario: Preserve individual choices
- **WHEN** a taster activates an individual choice on an editable wheel
- **THEN** each eligible aroma follows the selection and slider rules for the current Track strength mode
- **AND** the chip removes its own occurrence
- **AND** each taste, texture and character toggles independently where present
- **WHEN** a viewer uses the corresponding saved or shared result
- **THEN** the same hierarchy remains readable without enabling edits

### Requirement: Flowing subcategory labels on Ink currents
The Ink currents Full wheel for grouped TeaWheel editions SHALL show each localized subcategory once, on a light curve following its own aromas. Labels SHALL remain readable without hover, zoom or activation. The wheel SHALL preserve its central drawing, family labels and published colors in preview, live tasting and saved or shared results.

#### Scenario: Read a detailed wheel
- **WHEN** the wheel diameter exceeds 620 CSS pixels
- **THEN** the subcategory names follow the inner currents and a fine line separates adjacent groups of aromas
- **AND** all individual aromas remain directly accessible outside those names
- **AND** the family and subcategory names are passive and hovering emphasizes only the indicated label or band

#### Scenario: Read the published hierarchy in each language
- **WHEN** the reference wheel displays English, Ukrainian or Czech at 840 or 358 CSS pixels in diameter
- **THEN** all 32 subcategory names appear in their published order, in readable case, without clipping, overlap, abbreviation or interference from the brush texture
- **AND** each name leads to the correct four of the 128 aromas under its family

#### Scenario: Preserve other compositions
- **WHEN** a viewer changes to an edition with inner taste or character rings, an ungrouped tree, another drawing, a miniature or a profile
- **THEN** that view retains its own labels, selections, controls and availability rules
- **AND** switching views preserves the recorded edition and its published aroma identities

### Requirement: Compact Ink currents aroma choices
At a diameter of 620 CSS pixels or less, the grouped TeaWheel Ink currents Full wheel SHALL extend subcategory bands to the rim and offer the individual aromas through a named dialog. Each band SHALL indicate whether it contains a visible selection. Family names SHALL remain passive.

#### Scenario: Open and dismiss a group
- **WHEN** a viewer taps, clicks or uses Enter or Space on a subcategory
- **THEN** focus moves inside a dialog with its localized name, a close control and exactly its aromas in published order, in two columns on the reference phone
- **AND** the hidden individual wheel targets cannot receive focus or activation
- **WHEN** the viewer uses Escape or Close
- **THEN** focus returns to the originating band and opening or dismissing the dialog alone makes no change to the tasting

#### Scenario: Record and remove aromas
- **WHEN** a taster activates or holds an aroma in the dialog
- **THEN** the aroma follows the same Track strength rules as the wheel
- **AND** the slider opens inside the dialog when the action calls for it
- **WHEN** a taster presses Escape with the slider open
- **THEN** the dialog stays open and focus returns to that aroma
- **AND** the pressed indication, group mark and Selections reflect the committed pick
- **WHEN** the last visible pick in that group is removed or filtered out
- **THEN** the group mark clears without altering any other infusion

#### Scenario: Inspect a result
- **WHEN** a viewer opens a group on a private or public result
- **THEN** its names, recorded picks and strengths, including unset strengths, match the active infusion filter
- **AND** the viewer can inspect and dismiss the group without access to editing controls

#### Scenario: Keep continuity across layout changes
- **WHEN** the diameter increases past 620 CSS pixels with the dialog open
- **THEN** the dialog closes and focus moves to the corresponding visible aroma or the wheel if the aroma cannot receive focus
- **WHEN** a focused individual aroma becomes part of a compact group
- **THEN** focus moves to its subcategory and the layout change leaves picks, strengths, infusion and inspection unchanged
