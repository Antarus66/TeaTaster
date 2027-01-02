# aroma-tasting-layout Specification

## Purpose

Keep aroma selection and chosen aromas accessible together on a viewport-sized tasting screen.

## Requirements

### Requirement: Viewport-sized tasting screen
The tasting screen SHALL fit the visible viewport without document scrolling and adapt when the viewport changes size.

#### Scenario: Opening or resizing the tasting screen
- **WHEN** the user opens or resizes the tasting screen
- **THEN** the page fits the viewport without document scrolling and the aroma wheel remains within its available area

### Requirement: Persistent selected aromas
In Full wheel, Selections SHALL stay reachable beside the wheel on wide screens and below it on narrow portrait screens. Each choice SHALL have a localized removable chip per visible occurrence. On legacy wheels, selected labels SHALL remain heavier with the hover border across all three rings in the fitted overview.

#### Scenario: Preview and selection
- **WHEN** a pointer hovers over an unselected choice on legacy artwork
- **THEN** the choice shows a weight 525 label, gold tint and thin brown border without changing picks
- **AND** moving away clears the preview and restores weight 450
- **WHEN** the choice is selected
- **THEN** its label uses weight 700 without a letter outline and the border keeps the hover thickness even after the pointer moves away

#### Scenario: Wheel focus
- **WHEN** a taster clicks or taps a choice
- **THEN** no blue focus rectangle or tap highlight appears
- **AND** keyboard navigation retains a visible focus indicator

#### Scenario: Selecting an aroma
- **WHEN** the user selects an aroma on the wheel
- **THEN** its chip appears in the selection area and can be removed

#### Scenario: Full-height wheel and infusion controls
- **WHEN** three columns fit
- **THEN** the left panel contains tracking above brewing and Save for members, or tracking and sign-in guidance for guests. The right panel contains Selections with localized groups, chips and empty guidance. A detailed wheel leaves the full selection area available for those groups and guidance
- **AND** the circle uses the smaller available dimension of the center area without clipping its outer labels

#### Scenario: Selections without a family selector
- **WHEN** a viewer opens any wheel, changes artwork, inspects a category or adds or removes an aroma
- **THEN** the Aroma family label and dropdown, All families option and equivalent family switching controls outside the wheel are absent in every language, including from the keyboard order and accessibility tree
- **AND** detailed wheels leave no extra family list, duplicate aroma controls or reserved gap in Selections
- **AND** empty guidance refers only to actions available on the displayed wheel

#### Scenario: Compact choices without the dropdown
- **WHEN** a compact wheel omits individual aromas from the face, has no on-wheel list and the viewer opens a category
- **THEN** its localized aroma choices are reachable in a bounded list alongside the selections, below the wheel in portrait
- **AND** the viewer can switch or dismiss the inspected group using the wheel and return to the selections without losing picks
- **AND** a compact list does not appear on wheels that already provide all their choices directly or in a separate on-wheel view

#### Scenario: Stable centered wheel
- **WHEN** a taster adds or removes choices, switches infusion, edits fields or triggers validation at a fixed desktop viewport
- **THEN** the wheel keeps its center and diameter within the area below the header
- **AND** the right panel keeps wrapping rows aligned at the top below its heading, independent of pick count

#### Scenario: Selection exceeds available space
- **WHEN** selected chips exceed the space available for the selection area
- **THEN** the selection area stays in position and all chips remain reachable through scrolling within that area without scrolling the page

#### Scenario: Picking across rings
- **WHEN** a taster clicks or taps Лимон, Солодкий and Свіжий and picks Лимон again
- **THEN** Лимон returns to normal and its chip disappears while Солодкий and Свіжий remain bold with one chip each

#### Scenario: Changing language and size
- **WHEN** the taster switches between Ukrainian and English and resizes the window
- **THEN** visible selected labels stay bold and chips show the same choices in the active language without clipping or overlap on the wheel

#### Scenario: Removing a choice
- **WHEN** the taster removes a chip from any ring
- **THEN** the highlight immediately reflects the remaining active selections, including a retained active occurrence if another group's chip was removed

#### Scenario: Selection takes precedence
- **WHEN** a pointer moves over an already selected choice on any legacy ring
- **THEN** it retains weight 700 and the same sector highlight
- **AND** clearing the selection restores the hover weight while hovered and the normal weight after leaving

### Requirement: Printed wheel overview
For the original Tea Room artwork the tasting screen SHALL reproduce the face of the card in `examples/tea-room-aroma-wheel-uk.jpg` as a true circle with the same clockwise order, muted sector colors, hairline dividers, uppercase lettering with radial outer aromas and character words, curved family, subgroup and taste or texture labels, narrow family band, two inner descriptor rings, blush left semicircle and central framed Tea Room teapot.

#### Scenario: Ukrainian overview
- **WHEN** a taster opens the Ukrainian wheel
- **THEN** berries begin at twelve o’clock, flowers end at six, sweets finish at twelve, and all 120 aromas appear once in the outer band of 14 families
- **AND** the inner rings show all 10 taste and texture words and 12 character words in the positions shown on the card

#### Scenario: Nested and direct choices
- **WHEN** the overview shows sweets
- **THEN** caramel, coffee and dark chocolate are directly selectable at the same radial depth and the sugar and cocoa subgroup captions span their respective leaves

#### Scenario: Family hierarchy
- **WHEN** a taster views the wheel in English or Ukrainian
- **THEN** top-level family names use regular weight and appear larger than subgroup and taste labels while remaining centered inside the existing family band
- **AND** each subgroup follows its own band above its leaves and the radial words retain their existing orientation and size

### Requirement: Wheel navigation
The flat guest preview and the Full wheel view in current, saved and public tastings SHALL fit the complete circle to their region without application zoom, pan, reset or family magnification. Native browser zoom SHALL remain available. Taste profile and 3D SHALL confine camera controls to the projected scene.

#### Scenario: Narrow screen
- **WHEN** a taster taps the fruit family on a phone and then selects lemon
- **THEN** the family neither moves the wheel nor changes picks, lemon becomes selected and the header and selection chips remain usable without page scrolling

#### Scenario: Fixed wheel interaction
- **WHEN** a user navigates Full wheel in a live, saved or public tasting by keyboard, drags the wheel or uses a scroll gesture
- **THEN** no application transform occurs and no zoom or reset actions are reachable
- **AND** live leaf selection and visible keyboard focus remain available

#### Scenario: Scroll over the guest artwork
- **WHEN** a guest scrolls or swipes vertically over a sample wheel
- **THEN** the page advances the shared demonstration without capturing the gesture for individual pan, drag, zoom or family selection
- **AND** flat wheels accept deliberate aroma activation, native browser zoom remains available, and only a fully lifted 3D sample accepts independent rotation

### Requirement: Tasting workspace regions
In Full wheel the tasting screen SHALL reserve space for a compact header that is borderless when the view tabs are present and arrange Tasting details, the original interactive circle and Selections on warm paper with a subtle fiber texture. The live workspace SHALL balance two shared Celadon silk scrolls around the wheel when three columns fit and simplify the treatment as space narrows.

#### Scenario: Desktop reference
- **WHEN** the workspace opens at 1440 × 900 CSS pixels
- **THEN** below the 48 px header, two 270 px wide panels flank an 840 × 840 px wheel centered at (720, 474)
- **AND** 14 px outer side margins, 16 px column gaps and 6 px above and below the three regions keep the panels and wheel aligned
- **AND** the wheel retains its printed face, selection and keyboard controls
- **AND** the page fits the viewport without document scrolling

#### Scenario: Paired hanging scrolls
- **WHEN** a guest or member opens the live workspace in the three-column layout
- **THEN** the header and area around the wheel share a faint, stationary paper grain
- **AND** both Tasting details and Selections use the same flat, lightly textured paper, fine vertical rules and stationary muted green silk rolls with slim brass rings at the top and bottom
- **AND** each panel keeps its centered serif title above a leaf divider, without woven bands, shaded edges or a sheet shadow
- **AND** the left panel presents sign-in guidance or lightly filled tasting fields, and tracking sits in the left panel above member brewing fields or beside guest guidance, and the right presents Selections with its existing guidance and badges
- **AND** the rollers stop short of the wheel and the decoration leaves all labels, focus indicators, pointer and touch targets unobstructed

#### Scenario: Reading and changing an infusion
- **WHEN** a taster switches between numbered infusions in English or Ukrainian
- **THEN** fine horizontal rules separate the groups and each centered heading sits above its centered, wrapping choices
- **AND** the current label and celadon emphasis follow the active infusion, including its empty guidance when it has no choices
- **AND** the wheel and chips retain their versioned colors and all choices remain selectable and removable in their existing contexts

#### Scenario: Ink landscapes yield to content
- **WHEN** the two scrolls have spare space
- **THEN** a faint mountain wash with a muted sun appears above the member Save area and a second valley with birds appears below the picks
- **WHEN** the form expands, an error appears or selections fill the available space
- **THEN** each landscape shrinks or disappears independently without covering content, adding scroll distance or displacing actions

#### Scenario: Long form and long selection list
- **WHEN** the inline tea form, errors and several infusion groups exceed the available height
- **THEN** details and the picks list scroll independently with every field, the Save area and the last chip reachable
- **AND** scrolling either leaves the wheel and header in place. Tracking scrolls with the left panel independently of the picks

#### Scenario: Narrow portrait workspace
- **WHEN** a taster uses a 320 × 568 or 390 × 844 phone
- **THEN** a collapsed Details summary above the wheel shows the chosen tea or a localized selection prompt, with tracking controls and scrollable picks below the wheel
- **AND** expanding Details in place exposes a scrollable form for members or sign-in guidance for guests without a Save overlay or document scrolling
- **AND** returning to picks preserves form edits, wheel view, current infusion and selections
- **AND** slim muted green side edges frame the paper summary and horizontal green rules frame the active content without rollers, woven bands or landscapes

#### Scenario: Tablet and intermediate widths
- **WHEN** a taster opens a draft at 768 × 1024 or 1024 × 768
- **THEN** the wheel remains circular and centered in its own region with the controls below it in portrait or beside it in landscape
- **AND** where three readable columns do not fit, one control region switches between selections and inline Details without covering the wheel
- **AND** only the visible control region carries the Celadon silk frame, with its ornament confined to that region in both orientations
- **AND** switching regions or rotating preserves the current infusion, pending state, edits and picks

#### Scenario: Short landscape and resizing
- **WHEN** a taster rotates to 740 × 360 or resizes across layouts
- **THEN** at 740 × 360 the wheel and a vertically scrollable control region sit side by side below the header
- **AND** throughout resizing the wheel fits its region and the user can reach Details, tracking and every pick without overlapping controls, document scrolling or lost edits

#### Scenario: Phone reference
- **WHEN** a signed-in taster opens a tracked session at 390 × 844 with Details collapsed at default browser zoom
- **THEN** a 48 px header, 16 px side insets, 44 px Details control and 358 px square wheel precede the infusion shortcuts, grouped picks and bottom Save area
- **AND** English and Ukrainian labels fit or wrap without obscuring choices or actions

#### Scenario: Reduced usable height
- **WHEN** the available height shrinks for a keyboard, long labels or a 320 × 568 phone
- **THEN** the wheel can shrink and the active content region can scroll to expose the focused field, error and footer
- **AND** the final chip remains operable after closing Details without overlapping the footer

#### Scenario: Live view tabs and panel boundaries
- **WHEN** a guest or member opens a current tasting
- **THEN** Full wheel is selected in the top view tabs and keeps the existing tracking, Details, selection groups, empty guidance and live badges
- **AND** selecting or removing a choice updates the correct occurrence and any explicit intensity indicator, with no tracing table or trace selector
- **WHEN** a user leaves Full wheel during an unfinished intensity gesture
- **THEN** the tentative value is cancelled and the projection uses only committed picks and scores
- **WHEN** the user inspects Taste profile or 3D
- **THEN** the Details scroll yields its space to the plot and the right scroll expands for tracing, below the plot on a narrow portrait screen
- **AND** the editing wheel, its shortcuts and its badge actions cannot receive focus or pointer events while covered
- **WHEN** the user returns with the last infusion selected
- **THEN** after the side panel narrows and its badges wrap, the active group is in view and pending, guest and member permissions remain unchanged

#### Scenario: Consistent finish across live states
- **WHEN** a guest or member opens an empty draft, adds choices, expands New tea where available, encounters validation or sees a pending save in Full wheel above 570 CSS pixels wide
- **THEN** each visible panel retains Celadon silk and its own fixed rolls without changing the wheel center, diameter, colors or labels at the same viewport and layout
- **AND** the panel finish leaves tracking, removal, sign-in, save and pending restrictions unchanged

#### Scenario: Cross the phone width
- **WHEN** a taster narrows the live workspace from 571 to 570 CSS pixels wide with either panel active
- **THEN** the phone summary and green rules replace the scroll ornament without a second panel, rollers or landscapes
- **WHEN** the taster widens the workspace again
- **THEN** Celadon silk returns on each visible live panel with the same edits, infusion, selections and strengths

#### Scenario: Keep the finish local to live Full wheel
- **WHEN** a taster leaves live Full wheel for Taste profile or 3D, or opens a saved or shared tasting
- **THEN** tracing and review panels retain their existing woven presentation wherever full scrolls are shown
- **WHEN** the taster returns to live Full wheel in the three-column layout
- **THEN** both Celadon silk panels return with the current draft and the active infusion in view

### Requirement: Compact live tasting details
The live member form SHALL group tea, rating and notes above the wide layout's infusion controls and present each brewing measurement as an editable value beside its localized label and unit. Compact sizing SHALL retain visible focus, errors and usable touch targets.

#### Scenario: Desktop entry
- **WHEN** a member uses a fine pointer at 1440 × 900
- **THEN** New tea shares the Tea label row, the full-width select and numeric fields have 28 px faces with 12 px text, rating stars sit beside their label and resizable Notes starts at 48 px
- **AND** 8 px form gaps separate fields
- **AND** a rule separates Notes from tracking and a second rule separates tracking from Brewing
- **AND** the brewing heading reflects the current infusion when tracked
- **AND** temperature, water, tea weight and duration appear in that order with right-aligned underlined values, 6 px row gaps and a reachable Save footer

#### Scenario: Touch and translation
- **WHEN** the user opens Details on a phone or operates a touch screen in English or Ukrainian
- **THEN** brewing values retain their aligned column with outlined inputs and interactive targets of at least 44 × 44 CSS pixels remain separate
- **AND** the user can scroll to the final field, see errors, return to selections and retain edits

#### Scenario: Inline creation and validation
- **WHEN** a taster expands New tea, cancels it or tries to save without a required tea
- **THEN** the inline fields, cancellation action and relevant validation messages remain reachable without obscuring the tea choice or displacing the wheel

#### Scenario: Balanced divider in wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 781 CSS pixels high
- **THEN** the Notes rule has 18 CSS pixels of space above and below it, measured between Notes and the Track strength row
- **AND** the Save tasting footer has no top divider, retains its button and draft guidance, and stays anchored when the content fits

#### Scenario: Short wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 491 through 780 CSS pixels high
- **THEN** the Save tasting footer has no top divider and the tracking row keeps its compact 6 CSS pixels of padding below the Notes rule
- **AND** the member can reach all measurements and Save without moving the wheel

### Requirement: Optional intensity on the live aroma wheel

Editable Full wheel SHALL show a localized Track strength checkbox above Track infusions for guests and members. The checkbox SHALL control how eligible aromas open the intensity slider. Each pick SHALL support an optional intensity for its current infusion or untracked session. The tea rating SHALL remain independent.

#### Scenario: Default and placement
- **WHEN** a guest or member opens an editable draft
- **THEN** Track strength starts checked
- **AND** the same control appears above Track infusions on desktop and before the infusion shortcuts on phone
- **AND** the checkbox has a localized accessible name and visible focus
- **WHEN** a member uses the wide Details layout
- **THEN** Track strength appears directly above Track infusions between the Notes and Brewing rules
- **WHEN** the taster opens the full infusion controls on phone
- **THEN** Track strength remains above Track infusions

#### Scenario: Switch activation mode
- **WHEN** the taster switches Track strength
- **THEN** the app closes any open slider
- **AND** the current group, picks, strengths and Track infusions state keep their values
- **AND** the setting stays in effect across views, wheel editions and infusions in the open draft
- **WHEN** the taster reloads the app or opens another draft
- **THEN** Track strength starts checked again

#### Scenario: Ordinary selection stays fast
- **GIVEN** Track strength has a check mark
- **WHEN** a taster clicks, taps, presses Enter or presses Space on an eligible aroma in Full wheel
- **THEN** the aroma joins the current selection immediately if absent
- **AND** one slider opens near that aroma and receives focus
- **AND** an unset intensity previews level 4 while the chip stays plain
- **AND** Selections omits the hold instruction

#### Scenario: Reopen a pick
- **GIVEN** Track strength has a check mark
- **WHEN** a taster activates an aroma that is already selected in the current group
- **THEN** the slider opens with its recorded intensity or the preview at level 4
- **AND** the pick stays selected
- **WHEN** the taster activates another eligible aroma while the slider is open
- **THEN** the same activation selects that aroma if absent and moves the editor to it

#### Scenario: Choose in a single gesture
- **WHEN** the taster taps a level from 1 through 5 or drags the slider thumb to it and releases
- **THEN** that level appears in the chip of the active occurrence and the slider closes

#### Scenario: Choose after releasing the hold
- **GIVEN** Track strength has a check mark
- **WHEN** the taster holds the primary pointer on an eligible aroma and releases in place
- **THEN** the release activates that aroma once and the slider opens
- **AND** the slider uses the same value as for an ordinary tap

#### Scenario: Toggle picks with Track strength clear
- **GIVEN** the taster clears Track strength
- **WHEN** the taster clicks, taps, presses Enter or presses Space on an eligible aroma
- **THEN** the aroma toggles in the active group and the slider stays closed
- **AND** Selections shows a localized hold hint above the list of picks
- **AND** scrolling the list keeps the hint visible
- **WHEN** the taster checks Track strength again
- **THEN** the hold hint disappears and one activation opens the slider again

#### Scenario: Open on a long press with Track strength clear
- **GIVEN** Track strength is clear
- **WHEN** the taster holds the primary pointer on an eligible aroma for 350 milliseconds
- **THEN** one slider opens near that aroma and receives focus
- **AND** the slider shows the recorded intensity or previews level 4
- **AND** the current pick stays as it was until the taster commits a level
- **WHEN** the taster releases the pointer on the aroma without choosing a level
- **THEN** the slider stays open and the release does not toggle the pick
- **WHEN** the taster selects a level from 1 through 5
- **THEN** the app selects the aroma if necessary and records the level for the active group

#### Scenario: Reset using zero
- **WHEN** the taster selects level 0
- **THEN** that occurrence stays selected and its chip shows no intensity
- **AND** strengths in other infusions retain their values

#### Scenario: Remove a pick
- **WHEN** the taster activates the removal control on the aroma chip
- **THEN** the pick and its intensity leave only that chip's group

#### Scenario: Keyboard entry
- **WHEN** an editable aroma has focus and the taster presses an unmodified digit from 1 through 5
- **THEN** the wheel selects the aroma at that level and holding the key does not repeat the action
- **WHEN** the taster presses 0 on that aroma
- **THEN** its current intensity clears and its selection stays as it was
- **WHEN** the taster types digits in another field
- **THEN** the wheel keeps its current selection and intensities

#### Scenario: Cancel safely
- **WHEN** the taster presses Escape, presses outside the slider or cancels a slider drag
- **THEN** the slider closes and the picks retain their last committed intensities
- **AND** a pick just added with Track strength checked stays selected
- **AND** canceling a long press editor with Track strength clear leaves the pick as it was
- **AND** Escape returns focus to the aroma
- **WHEN** the taster switches infusion, draft or view, or the pending state or viewport differs with the slider open
- **THEN** the slider closes and each occurrence keeps its last committed intensity

#### Scenario: Scope and layout
- **WHEN** a taster activates a category or an ineligible taste, texture or character
- **THEN** the existing action runs with the intensity editor closed
- **WHEN** a viewer uses the guest home wheel, a wheel locked for pending save or a saved or public wheel
- **THEN** the editor stays unavailable
- **WHEN** the editor opens near an edge at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** the editor fits the viewport in English, Ukrainian and Czech
- **AND** the wheel stays in place and supports native zoom without document scrolling

### Requirement: Guest tasting Details sign-in footer
The editable guest tasting Details panel SHALL show one local-draft note in its body and a separate, labeled provider action row at its bottom. The footer SHALL follow the provider order and direct behavior defined in account access.

#### Scenario: Wide tasting workspace
- **WHEN** a guest with an active draft opens the editable tasting Details on a wide viewport
- **THEN** the local-draft note is separate from the provider buttons
- **AND** the sign-in footer sits at the bottom of Details, below any decorative wash and reachable when the panel scrolls

#### Scenario: Phone Details disclosure
- **WHEN** a guest with an active draft expands Details at 320 × 568 or 390 × 844
- **THEN** the note and provider row are reachable inside the bounded tasting layout without overlaying the wheel or selections
- **AND** returning to Selections hides these Details actions and preserves the tasting state

#### Scenario: Guest becomes a member
- **WHEN** the current tasting is available to the signed-in member
- **THEN** the existing member editing and Save actions take the place of guest sign-in guidance
- **AND** signing in has created no saved tasting by itself

### Requirement: Responsive Flowing hues hierarchy
The Flowing hues wheel SHALL fit its available space as a complete circle. The center SHALL show inspected aromas on a wide wheel. Only compact wheels SHALL use a separate aroma list in the existing selections region. The product SHALL retain the existing header, details, infusion, intensity, review and save behavior.

#### Scenario: Wide wheel
- **WHEN** the wheel has more than 580 CSS pixels of available width
- **THEN** the standard artwork shows all 128 radial aroma names outside the 32 radial subgroup names and inside the 16 curved family headers
- **AND** opening a subgroup shows its aromas in the center in published order without duplicating them in Selections
- **AND** in an editable tasting each rim aroma remains reachable once by Tab while its center copy is visible

#### Scenario: Compact wheel
- **WHEN** the wheel has at most 580 CSS pixels of available width
- **THEN** all family headers and subgroup names remain on the full circle, with recorded aroma dots at the outside of their subgroup
- **AND** opening a subgroup shows its name and family in the center and makes every aroma in the family reachable in the compact list
- **AND** the taster can choose, rate and remove an aroma without hitting a narrow sector or zooming

#### Scenario: Reflow and translation
- **WHEN** the viewer switches among English, Ukrainian and Czech, resizes the wheel across 580 pixels or changes phone orientation while inspecting a family
- **THEN** the same group, selected occurrences and intensities remain visible or reachable, with no duplicate focus targets, clipped accents or overlapping labels
- **AND** long lists scroll inside their own region, keeping the wheel, Selections and the applicable save or review controls reachable without page scrolling

### Requirement: Responsive Cloudy Mountains hierarchy
Cloudy Mountains SHALL fit its entire circle to the available wheel region. The detailed wheel SHALL expose localized choices on the rim. Only the compact wheel SHALL open a keyboard-accessible list in Selections, below the wheel in narrow portrait layouts. The workspace MUST retain its current header, details, Selections and save or review controls.

#### Scenario: Detailed face
- **WHEN** the standard wheel has more than 620 CSS pixels of available square width
- **THEN** it shows all 16 family headings, 32 subgroups and 128 individual aroma labels
- **AND** the radial aroma band sits between the subgroups and the curved family headings
- **AND** families and subgroups have hover feedback only, with no companion list or family selector

#### Scenario: Compact face
- **WHEN** the standard wheel has at most 620 CSS pixels of available square width
- **THEN** all family and subgroup names remain on the face, with a small dot toward the well for each subgroup containing a visible pick
- **AND** the painted center grows proportionally while the subgroup labels remain legible on paper
- **AND** tight two-word headings such as Dried fruit wrap onto two readable arcs and retain one accessible name with both words
- **AND** individual aroma labels and narrow leaf targets leave the face
- **AND** activating a family or subgroup opens its choices in publication order without a family selector or zooming
- **AND** live users can select, rate and remove choices while saved and shared viewers can only inspect them

#### Scenario: Resize while inspecting
- **WHEN** the viewer crosses between 620 and 621 CSS pixels, rotates a phone or switches among English, Ukrainian and Czech while inspecting Citrus
- **THEN** the current infusion, selections and strengths stay intact
- **AND** inspection persists while the wheel stays compact. Returning to the detailed rim clears inspection and moves displaced focus to the matching aroma or the wheel
- **AND** visible labels fit their regions, focus remains reachable and there are no hidden leaf targets in the tab order
- **AND** long lists scroll within the existing panel without moving the entire document or obscuring required controls
- **AND** other wheels keep their own layout thresholds

### Requirement: Responsive Citrus overview
The Citrus wheel SHALL fit the available space as a complete circle in the existing tasting and review workspaces. Only the compact wheel SHALL show an aroma list alongside the current selections, with an independent scroll area where necessary. The current header, details, infusion controls and save or review actions MUST remain available.

#### Scenario: Wide Citrus wheel
- **WHEN** a viewer has more than 620 CSS pixels of available wheel diameter
- **THEN** the inner band contains radial subgroup names, a narrow middle band carries curved family names and the outer band shows every localized aroma exactly once
- **AND** families and subgroups remain passive, and selecting a rim aroma leaves the wheel size and Selections layout unchanged

#### Scenario: Compact Citrus wheel
- **WHEN** the available diameter is 620 CSS pixels or less, including on a 390 by 844 phone
- **THEN** the outer family captions surround all subgroup names and the fruit remains visible
- **AND** every aroma is reachable from the localized family or subgroup list below the wheel in portrait, with complete names and visible selection states
- **AND** the viewer can close the list and return to its wheel label by touch or keyboard without losing the current infusion or highlights

#### Scenario: Change language or size
- **WHEN** a taster switches between English, Ukrainian and Czech, rotates a phone or crosses the width threshold
- **THEN** the same selected identities, recorded strengths and active infusion remain visible or reachable
- **AND** long names and accents fit without overlapping neighboring labels, obscuring actions or introducing horizontal page scroll
- **AND** compact reflow leaves the underlying full-size angle for every aroma unchanged in both projections
- **AND** growing beyond the compact threshold clears the compact list and its active category, with focus restored to a visible target if necessary
