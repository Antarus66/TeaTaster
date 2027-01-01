# tasting-profiles Specification

## Purpose

Show how one tea develops from infusion to infusion using a consistent, inspectable spatial representation of its recorded aromas.

## Requirements

### Requirement: Three synchronized tasting views
Live, owner and public tastings with views available SHALL offer Full wheel, Taste profile and Taste evolution 3D in order. Ukrainian labels SHALL be Повне коло, Профіль смаку and Розвиток смаку 3D. Full wheel SHALL open first. Entering either projection from Full wheel SHALL show all infusions without changing the working infusion or review filter. Switching projections SHALL retain the tasting, selected infusion, aroma trace and panel tab.

#### Scenario: Move from tasting to inspection and back
- **WHEN** a taster opens Taste profile from infusion 3, selects infusion 5 and switches to Taste evolution 3D
- **THEN** the plan initially shows all infusions and the tower highlights 5 with the corresponding control visible
- **WHEN** the taster returns to Full wheel
- **THEN** the live wheel and visible selection group correspond to the last explicitly chosen infusion, 5
- **AND** the trace and projection controls disappear and no pick, strength, assignment or brewing field changes

#### Scenario: Preserve the working infusion
- **WHEN** a live taster starts on infusion 3, explores All or traces an aroma across infusions without manually selecting another number
- **THEN** returning to Full wheel restores infusion 3
- **AND** changing tabs alone neither creates a draft edit nor submits a form

#### Scenario: Consistent header across tasting and review
- **WHEN** a taster or reviewer opens a view and changes the interface language
- **THEN** the three visible tab names and their accessible names follow the selected language and the active panel is labelled by its tab
- **AND** the current view, selections, focus within the tasting data and available actions remain consistent with the user's access
- **AND** public review retains the language control and exposes no private controls

#### Scenario: Preserve the drawing area
- **WHEN** the three views are available on a 1440 × 900 desktop
- **THEN** the switcher is centred in the existing 48 px borderless header and Full wheel retains its fitted 840 px diameter
- **WHEN** the header wraps on a 390 × 844 phone
- **THEN** the tabs occupy the existing second row with no additional toolbar and the fitted Full wheel retains its 358 px diameter
- **AND** all three icons and complete labels remain visible at 320 px without overlap, horizontal page scrolling or obstruction of header actions

#### Scenario: No available view group
- **WHEN** a guest sees the home preview or a public tasting is loading or unavailable
- **THEN** the header retains its normal navigation and border without an empty row or inactive view tabs

### Requirement: Stable wheel coordinates
Each projected occurrence SHALL have its original outer sector midpoint as its angle, its effective intensity as its radial coordinate and its actual infusion number as its vertical coordinate. Taste profile SHALL show those points directly from above with no perspective, tilt or artificial offsets. Classic retains the same contours in both views. Styled artwork SHALL preserve the positions of every measured point.

#### Scenario: Original wheel and equal distances
- **WHEN** the pinned wheel contains 120 outer aromas and only three occur in a selected infusion
- **THEN** both projections retain all 120 positions, labels and order, with the three selected sectors at their original colours and the rest dimmed
- **AND** changing the number of selected aromas, language, filter, viewport or viewing angle leaves their underlying angles and distances unchanged
- **WHEN** a different pinned version has another outer count or order
- **THEN** the positions follow that complete version, including unselected and retired leaves

#### Scenario: Gaps and repeated identities
- **WHEN** the same aroma occurs in 1, 3 and 5, with a different aroma in 2
- **THEN** its three occurrences share an angle and the vertical separation from 3 to 5 is twice that from 1 to 2
- **AND** there is no invented infusion 4, compressed gap, averaged point or connecting wash across the gap
- **AND** 2D All retains every occurrence, including coincident points individually accessible in the table

#### Scenario: First infusion shares the wheel plane
- **WHEN** a tracked tasting is viewed in 3D
- **THEN** the aroma points and any measured contour of infusion 1 lie on the wheel plane at height zero, including when it is the only infusion
- **AND** in Classic the wash toward infusion 2 starts on that contour when both groups have points
- **AND** each recorded number n occupies height (n − 1) times a common positive step, independent of filters or tracing
- **AND** the first measured layer remains visible, selectable and aligned with its inspection targets through rotation, zoom and view transitions

#### Scenario: Missing first infusion
- **WHEN** only infusions 3 and 5 are recorded
- **THEN** their heights are two and four steps above the wheel and neither a substitute base layer nor an extra numbered control appears
- **AND** viewing either infusion from above preserves its original angle and intensity radius

### Requirement: Five intensity levels and the level 4 fallback
Each selected outer aroma SHALL plot at its own recorded level from 1 to 5 or at level 4 when unset. The linear radii SHALL equal 20%, 40%, 60%, 80% and 100% of one common maximum radius. Unset SHALL remain distinct from an explicit 4 in stored data, badges and accessible descriptions.

#### Scenario: Mixed strengths in one infusion
- **WHEN** five picked aromas have strengths 1 through 5 and a sixth has no recorded value
- **THEN** the sixth point and the explicit 4 share the 80% radius in both views and level 5 is the farthest out
- **AND** the sixth hint identifies the unset value and the level 4 display default, while the rated point reports its recorded 4
- **AND** an unpicked sector has no point or intensity

#### Scenario: Unequal strengths over time
- **WHEN** Lemon is 5 in infusion 1, unset in 2 and 1 in 3
- **THEN** its successive radii are 100%, 80% and 20% on one scale, including when inspecting just one infusion or tracing only Lemon
- **AND** saving and reopening produces the same positions and only 1 and 3 have a recorded Lemon score

#### Scenario: Clear a value or open an older record
- **WHEN** the user clears a rating through position 0 on the editable wheel
- **THEN** the retained pick returns to the level 4 radius, loses its score badge and leaves other occurrences unchanged
- **WHEN** every score is absent, including in an older tasting
- **THEN** all picked outer aromas lie at the level 4 radius and browsing writes no default values
- **AND** the tea rating, brewing measurements, inactive assignments and tentative slider positions never supply strength

### Requirement: Mist Study contours
The two Classic projections SHALL use the same deterministic Shallow folds outline for each infusion. The outline SHALL pass through the exact observations in circular order. Colour, folded faces and translucent wash SHALL remain on without configuration controls. Height SHALL encode infusion number alone.

#### Scenario: One rounded valley
- **WHEN** two angular neighbours in Classic are separated by less than half a turn, including Light honey and Osmanthus in the third reference infusion
- **THEN** the line turns smoothly at each measured peak and makes one rounded inward dip between them without a secondary bump, overshoot or crossing the centre
- **AND** unequal intensities retain their individual peak positions with no extra peak representing a nonexistent observation

#### Scenario: Sparse return
- **WHEN** a Classic contour gap spans at least half a turn, including a single aroma returning to itself, opposite points or the Dark honey to Moss return in infusion 6
- **THEN** the contour rounds the unoccupied side with positive centre clearance and an unmarked inner turn
- **AND** only actual picks provide selectable points, labels and coloured folds

#### Scenario: Colour over time
- **WHEN** adjacent numbered infusions in Classic both have aroma profiles
- **THEN** the wash follows their outlines, retaining the original tint of repeated aromas and fading one-sided occurrences
- **AND** folds and intermediate shading introduce no extra scores, infusion numbers or trace targets

### Requirement: Projection panel scroll appearance
The right-hand tracing panel SHALL use the same Celadon silk scroll appearance as the tasting details and selections panels, scaled to the tracing panel width. Compact layouts SHALL retain their existing green rules without rollers.

#### Scenario: Switch between tasting views
- **WHEN** a viewer switches from Full wheel to Taste profile or Taste evolution 3D on a desktop
- **THEN** the right panel uses the same top and bottom Celadon silk artwork as the tasting panels, spanning the wider panel
- **AND** the panel content, controls and scrolling remain usable

### Requirement: Projection tracing panel
Only Taste profile and 3D SHALL display the wider scroll with Table and Infusions tabs, a localized aroma selector, selection summary and an All action when tracking applies. Both projections SHALL support manual inspection only, without Play, Pause or automatic infusion advancement. The scroll SHALL remain usable independently of the drawing.

#### Scenario: Trace a repeated aroma
- **WHEN** the viewer selects an aroma by its row, selector or plotted point
- **THEN** all its occurrences are emphasized with their actual infusion numbers and the two panel tabs reflect that trace
- **WHEN** the viewer selects a populated table cell
- **THEN** only that occurrence is targeted and its inspection text supplies the localized name, infusion and intensity status
- **AND** empty cells are inert and no control in this panel changes a pick or score

#### Scenario: Inspect one infusion
- **WHEN** the viewer activates a table column heading, an Infusions row or a tower number
- **THEN** that infusion is highlighted, competing aroma focus clears and the corresponding control scrolls into view
- **AND** the plan isolates that contour while the tower retains surrounding layers as subdued context
- **WHEN** the viewer activates the same number again or chooses All
- **THEN** the full progression returns without an active trace

#### Scenario: Read and play a long tasting
- **WHEN** the tasting contains recorded numbers 1, 3 and 20
- **THEN** those numbers appear in ascending order with no zero, padded numbers, placeholders for skipped groups or synthetic observations
- **AND** the last column and row remain reachable with their labels, recorded choices and any available brewing data
- **WHEN** the viewer selects 3 and waits or switches projections
- **THEN** infusion 3 remains selected until the viewer changes selection and All restores the full progression
- **AND** neither projection exposes a playback button, keyboard command or automatic timer

### Requirement: Incomplete and untracked tastings
Profiles SHALL use only visible observations. Inner taste and character choices SHALL remain in the full wheel and applicable infusion summaries without acquiring an outer angle or a default strength.

#### Scenario: Tracking disabled
- **WHEN** a tasting has one unnumbered set
- **THEN** both projections show a single unnumbered profile using only session picks and session strengths
- **AND** neither hidden assignments, a numbered filter, an invented first infusion, a zero label nor sequence playback appears

#### Scenario: No drawable aromas
- **WHEN** a draft is empty or the selected group contains only inner choices
- **THEN** a localized empty state leaves the wheel and other recorded groups reachable, with no fabricated profile, level 4 point or wash across the empty plane
- **AND** the current empty draft number is never added to the recorded sequence by inspection

### Requirement: Legible and operable projections
Taste profile SHALL always show names without a Names checkbox. All 3D styles SHALL start with Names enabled. Both projections SHALL start with Infusions enabled where applicable. The controls MUST remain independent. Both projections SHALL support accessible inspection and camera reset. All relevant observations SHALL remain available without precision pointing, colour discrimination or dragging.

#### Scenario: Read the tower
- **WHEN** the tower opens
- **THEN** visible leader labels use localized aroma names alone, with no list of infusion numbers beneath them, and separate clickable level numbers correspond to the recorded heights
- **WHEN** the viewer toggles either label set
- **THEN** only that set changes and the table remains usable even with both sets off

#### Scenario: Inspect small and overlapping targets
- **WHEN** the pointer comes within 22 CSS pixels of a plan point or 20 of a tower point, or a touch lands within 24
- **THEN** the nearest eligible point gives a bounded localized hint and a focused occurrence takes precedence for coincident hits
- **AND** keyboard and touch users can inspect each occurrence and its intensity through the panel, including points obscured by another layer

#### Scenario: Control the camera
- **WHEN** the user rotates 3D by dragging or using arrow keys, zooms a projection or resets its camera
- **THEN** markers, labels, levels and hit targets remain aligned with the same observations and reset restores framing without clearing the selection
- **AND** an orbit gesture never selects an aroma on release

#### Scenario: Inspect the glaze without text
- **WHEN** a viewer first opens Shino 3D for a tracked tasting
- **THEN** the freckled surface and available infusion numbers appear with Names on
- **WHEN** the viewer disables Names, changes the camera or traces an aroma
- **THEN** the chosen label visibility persists during inspection and the localized labels remain tied to the same observations

### Requirement: Continuous view transitions
View changes SHALL transform the existing wheel into the plan and lift that plan into the tower along a reversible sequence, respecting reduced motion.

#### Scenario: Direct and interrupted transitions
- **WHEN** the user switches from Full wheel to 3D directly
- **THEN** the inner rings recede, points move from their sectors to their measured radii, contours appear and the plan tilts as infusion layers rise
- **WHEN** a switch is reversed partway through
- **THEN** motion resumes from the visible pose, settles on the requested view and leaves only its controls operable

#### Scenario: Reduced motion or unavailable renderer
- **WHEN** reduced motion is requested
- **THEN** the same final views and controls appear immediately without a camera sweep or automatic playback
- **WHEN** a projection cannot render
- **THEN** an accessible explanation and the available selection data remain readable and Full wheel remains reachable without losing edits

### Requirement: Styled profile artwork
Lotus folio SHALL show Petals from above and Open blooms in 3D. Brush wakes and Ripple pools SHALL use distinct overhead artwork at the same measured positions. Ripple pools SHALL use small textured stones and the same blue water palette in both views. Mountain fan SHALL use Paper folds with its corresponding profile. Each design MUST preserve Classic measurements, versioned choice colors, trace and table semantics, and existing camera controls for authorized users.

#### Scenario: Lotus correspondence
- **WHEN** a Lotus infusion is viewed above and then in 3D
- **THEN** each observed aroma has a petal ending at the same measured point in the two projections, with the original bearing and strength radius
- **AND** a missing strength still plots at the existing level-four fallback and remains distinguishable from a recorded four
- **AND** changing a strength changes the corresponding tip in both views without moving other aromas or creating another observation

#### Scenario: Ink and fan correspondence
- **WHEN** an authorized taster switches between the three premium choices
- **THEN** each brush tip, ripple observation or fold tip remains anchored to the same aroma and infusion as in Classic
- **AND** the additional artwork has no separate measurement, selectable target or implied observation across an absent infusion

#### Scenario: Crowded and sparse data
- **WHEN** a projection shows All, a single note, untracked choices, coincident notes, empty groups or gaps
- **THEN** only actual outer observations are plotted and every recorded occurrence remains individually inspectable in the table
- **AND** taste, texture and character retain their existing wheel and infusion summary roles without receiving an artificial score, petal or angle
- **AND** artwork never obscures the only means of inspecting a measurement, even when labels or motion are turned off

#### Scenario: An infusion shapes its pool
- **WHEN** an aroma is added, removed or rescored in Ripple pools
- **THEN** the flat profile draws stones at the selected outer measurements and recomputes a smooth shore through them, with evenly spaced contours along each ray from the wheel center
- **AND** an empty infusion has no pool, a lone stone has a closed return and unscored notes have a distinct hatched stone
- **AND** the lake illustration is absent from the profile

#### Scenario: Compare infusions
- **WHEN** All is selected
- **THEN** nonempty infusions overlap at one center with their own shores and visible contour lines
- **AND** switching to 3D raises the surfaces above the same Ripple pools rim, retaining the level spacing, measurements, camera and inspection behavior
- **AND** the rim remains visible throughout the transition in both directions, including in the gallery preview

#### Scenario: Inspect a stone in either projection
- **WHEN** a taster points at a Ripple pools observation in Taste profile or Taste evolution 3D
- **THEN** the highlight follows the stone outline and leaves its texture or hatching visible without a circular marker inside the stone
- **AND** the same aroma, infusion and intensity remain inspectable at the original hit target
- **AND** leaving the stone restores the resting artwork

### Requirement: Cloudy Mountains projection correspondence
Taste profile and Taste evolution 3D SHALL use the complete pinned Cloudy Mountains drawing for their wheel reference and the detailed face’s aroma midpoints for measurements at every viewport size. Decorative marks MUST have no measurement or interactive meaning.

#### Scenario: Consistent location in both projections
- **WHEN** a taster records Lemon at different strengths in infusions 1 and 3 on a compact wheel and opens both projections
- **THEN** both measurements share the angle of Lemon on the detailed published wheel
- **AND** the recorded strengths determine the radii and the infusion numbers preserve the gap for infusion 2
- **AND** changing size, language, camera or visible infusion leaves the underlying measurements unchanged

#### Scenario: Return to the pinned wheel
- **WHEN** a live taster, owner or authorized public viewer moves among Full wheel, Taste profile and Taste evolution 3D
- **THEN** the same softly edged center painting and clear family colors appear wherever the wheel face is visible, and returning to Full wheel restores the same edition and applicable infusion filter
- **AND** only recorded observations appear in the existing tracing table and plotted measurements
- **AND** absent observations, reduced motion and unavailable 3D rendering retain the existing accessible alternatives

### Requirement: Shino Painted Petals
Shino SHALL use Painted Petals for Taste profile and Kiln freckles for Taste evolution 3D. Both views MUST preserve the detailed Shino rim angles, recorded strengths and infusion assignments. The 2D petals SHALL use a soft-edged Mineral wash derived from each aroma’s pinned color. Only the petal finish changes. The iron dots MUST retain their shape, size, color, position and inspection behavior.

#### Scenario: Move between the Shino wheel and Taste profile
- **WHEN** the user switches between Full wheel and Taste profile
- **THEN** the ceramic surface remains visible as the bridge and inner labels crossfade with the painted petals
- **AND** no white disc replaces the glaze during the transition

#### Scenario: Read a Shino profile
- **WHEN** a taster opens Taste profile on Shino
- **THEN** the profile shows translucent colored petals over a warm ceramic ground with fine crackle sampled from the Full wheel
- **AND** each measured point appears as an irregular iron-colored brush mark without a line joining the petal tips
- **AND** the marks and petals remain visible while the texture loads or if it cannot be decoded

#### Scenario: Read a single infusion on a phone or desktop
- **WHEN** a viewer isolates an infusion containing pale and dark aromas
- **THEN** the petals fade toward the center and deepen through the body so even pale petals stand out from the surrounding clay
- **AND** the fine cracks continue visibly through the translucent color, without a solid border or an opaque fill
- **AND** the same finish appears in Shino 2D history and gallery previews for their respective observations

#### Scenario: Compare overlapping washes
- **WHEN** a viewer shows All infusions with repeated aromas or traces one aroma
- **THEN** the visible petals layer translucently without forming an opaque patch that hides the measured marks
- **AND** every occurrence keeps its original bearing, intensity radius and table access, even if marks coincide
- **AND** clearing the trace restores the same wash without accumulating more pigment

#### Scenario: Inspect successive infusions
- **WHEN** the taster switches to Taste evolution 3D
- **THEN** one open ceramic cup on a shallow saucer joins the contours of the drawable infusions at their measured heights with a smooth, opaque wall
- **AND** rotating, zooming and selecting an infusion preserve the alignment of fired freckles, inspection targets and visible annotation lines

#### Scenario: Reopen a Shino tasting
- **WHEN** the owner saves a tasting on Shino and later reloads its review
- **THEN** both projections use the pinned Shino edition and the saved measurements even if the current default differs

### Requirement: Watercolor in Ink currents
Ink currents SHALL use translucent ribbons tinted by each aroma’s versioned color in Taste profile and in Brush wakes in Taste evolution 3D. Each ribbon MUST end at the existing measured point. The treatment SHALL leave Full wheel, Ripple pools and all other styles unchanged.

#### Scenario: Light and dark aromas in Taste profile
- **WHEN** a taster opens the 2D Ink currents profile with pale yellow, pink and green aromas
- **THEN** broad curved ribbons fade toward the paper at the center and deepen to their own colors at their measured tips
- **AND** fine highlights and tinted edges follow the curves without a common dark green wash, dark spine or green outline
- **AND** a genuinely green or dark aroma retains its own tip color

#### Scenario: Coincident observations in All
- **WHEN** the same aroma occurs at the same effective strength in multiple infusions
- **THEN** the flat profile shows one wash at that location without progressively darkening it for each repetition
- **AND** the table still exposes each occurrence, including the distinction between an unset strength and an explicit four
- **AND** the same aroma at a different radius keeps a separate tip and ribbon

#### Scenario: Lift and rotate Brush wakes
- **WHEN** a viewer moves from Taste profile to Brush wakes and rotates or zooms the scene
- **THEN** repeated observations separate into ribbons at their actual infusion heights with the same aroma colors and pale edges, even when a ribbon points away from the viewer
- **AND** missing infusion numbers leave gaps with no connecting wash or extra selection target
- **AND** markers, labels and hit targets remain aligned with the measured tips

#### Scenario: Inspect and reverse the transition
- **WHEN** a viewer selects one infusion and switches projections
- **THEN** the plan isolates that infusion and the tower subdues surrounding layers while keeping the selection
- **WHEN** the viewer traces an aroma and reverses the transition midway
- **THEN** the trace and panel tab persist and the ribbons keep their Watercolor appearance throughout the reversal
- **AND** reduced motion gives the same settled appearance and selection immediately

#### Scenario: Preview the selected artwork
- **WHEN** a viewer sees the Ink currents profile and Brush wakes in an eligible gallery hover or locked sample for a current TeaWheel edition
- **THEN** the two views show their corresponding Watercolor artwork using only the standard Yunnan Dian Hong example
- **AND** the locked sample remains a still image and the underlying tasting stays unchanged

### Requirement: Ground-level profiles in live Taste evolution 3D

In the current tasting, the untracked profile and tracked infusion 1 SHALL place all measured aroma points and contours on the wheel plane at height zero. Their inspection targets MUST stay aligned during view transitions, rotation and zoom.

#### Scenario: Tracking off with session aromas
- **WHEN** a taster opens 3D with tracking off and drawable session aromas
- **THEN** the single profile lies directly on the wheel at height zero with its original aroma angles and intensity radii
- **AND** no infusion number, numbered control or zero label appears

#### Scenario: Switching to the first tracked infusion
- **WHEN** the same aromas and strengths are assigned to infusion 1 and the taster returns to 3D
- **THEN** the points and measured contour remain at height zero and the layer is identified as infusion 1
- **AND** selecting an empty second infusion creates no additional measured layer

#### Scenario: Later infusions retain their recorded heights
- **WHEN** infusion 2 is recorded and the taster filters the view to that infusion alone
- **THEN** infusion 2 remains one step above the wheel
- **AND** clearing the filter shows infusion 1 on the wheel and infusion 2 at the same elevated height

### Requirement: Live Taste evolution 3D guidance

The current tasting SHALL show a centered, noninteractive localized caption above the 3D wheel according to tracking and the total number of distinct recorded infusions with choices. The caption MUST remain readable on phone and desktop without blocking wheel controls or changing the profile, camera, filter or focus.

#### Scenario: Tracking disabled
- **WHEN** a taster opens Taste evolution 3D with tracking off
- **THEN** the English caption reads “Track infusions to see taste evolution in 3D.”
- **AND** any drawable session profile remains unnumbered on the wheel plane

#### Scenario: One recorded infusion
- **WHEN** tracking is enabled and only infusion 1 has choices
- **THEN** the English caption reads “Add a second infusion to see taste evolution in 3D.”
- **AND** infusion 1 remains on the wheel plane even after an empty second infusion is selected

#### Scenario: Recorded count changes
- **WHEN** a second distinct infusion gains a choice
- **THEN** neither caption appears in 3D even when filtering or tracing shows only one infusion
- **AND** removing the second infusion’s last choice restores the single-infusion caption when viewing 3D

#### Scenario: Other contexts
- **WHEN** tracking is enabled with no recorded choices, the taster leaves 3D, or someone opens an owner or public review
- **THEN** neither caption appears and existing empty states and navigation remain available

#### Scenario: Translated captions
- **WHEN** either caption is visible and the language changes to Ukrainian or Czech
- **THEN** the equivalent localized instruction appears in the same position and wraps within the available width

### Requirement: Glazed Cup projection identity
The Flowing hues publication of Glazed Cup SHALL use Pearl trails for Taste profile and Glaze ribbons for Taste evolution 3D wherever those views are available. The artwork SHALL follow the tasting's pinned wheel and vocabulary, independently of the current wheel default, picker visibility and translated display name.

#### Scenario: Inspect a current or saved tasting
- **WHEN** a guest or member inspects a live Glazed Cup tasting or an owner reopens the same saved tasting after the default wheel changes
- **THEN** the two views use the selected artwork and the original 16 families, 128 aromas, sector positions and colors
- **AND** Full wheel and the tasting's picks, intensities and brewing information remain unchanged

#### Scenario: Open a public Glazed Cup result
- **WHEN** a reader opens a shared result identified by the public Flowing hues vocabulary revision alone
- **THEN** the same two views use the shared observations without requesting private wheel details or exposing editing controls

#### Scenario: Distinguish an earlier publication
- **WHEN** the tasting uses the earlier 144-aroma wheel with the same display name or any other supported wheel
- **THEN** it retains its own artwork, measurements and interactions in both views

### Requirement: Pearl trails in Taste profile
The Glazed Cup plan SHALL show the muted wheel rim around a softly lit ivory well. Pigment SHALL taper and curl into a common swirl without sharp radial folds. A highlighted pearl SHALL mark each observed aroma at its original angle and effective intensity radius. Pigment, reflections and texture SHALL add no measurements or interactive targets.

#### Scenario: Read multiple strengths from above
- **WHEN** All includes the same aroma at levels 1, 3 and 5
- **THEN** its trail extends to the strongest visible pearl and the three observations lie at 20%, 60% and 100% of the common radius on the same bearing
- **AND** selecting the infusion rated 3 isolates that observation and its shorter trail without changing the scale

#### Scenario: Distinguish coincident observations
- **WHEN** one occurrence has no intensity and another of the same aroma has an explicit 4
- **THEN** their pearls coincide at 80% without averaging or displacement
- **AND** each remains individually inspectable through its table cell with the correct recorded or defaulted status

### Requirement: Glaze ribbons in Taste evolution 3D
The Glazed Cup tower SHALL retain the tilted glazed wheel as its base and show each pearl at its measured radius, bearing and actual infusion height. Softly twisting bands of the aroma's pigment with a narrow reflective edge SHALL connect successive observations of the same aroma only when their infusion numbers are consecutive. Neither a band nor its edge SHALL count as an observation.

#### Scenario: Preserve discontinuities
- **WHEN** an aroma occurs in infusions 1, 2, 4 and 5 and infusion 3 is missing, empty or contains only other choices
- **THEN** there are separate ribbons from 1 to 2 and from 4 to 5 for this aroma
- **AND** the distance in height between 2 and 4 is twice a single interval, even when a trace is active
- **AND** no ribbon crosses the gap or joins a different aroma

#### Scenario: Inspect a sparse or untracked tasting
- **WHEN** the only observations of a tracked aroma are in infusions 1 and 20
- **THEN** the first pearl sits on the base and the last is nineteen intervals higher with no connecting ribbon
- **WHEN** tracking is disabled
- **THEN** the session pearls appear on a single unnumbered plane without ribbons or numbered controls

#### Scenario: Leave an empty group empty
- **WHEN** a selected group has no outer aromas
- **THEN** neither projection invents a pearl, trail or connection for it
- **AND** the localized empty message, recorded groups and Full wheel remain available

### Requirement: Glazed Cup inspection and recovery
The glazed views SHALL preserve the existing trace, panel, camera and reversible transition behavior across desktop and phone layouts. Taste profile SHALL work without 3D support. An unavailable or interrupted 3D view SHALL offer a localized, accessible explanation and retry while preserving the selection and access to the tasting.

#### Scenario: Move a trace between the glazed views
- **WHEN** a viewer selects an aroma by its point, row or selector and switches views
- **THEN** every occurrence of that aroma remains emphasized and the active panel tab is retained
- **AND** selecting one populated cell focuses only that occurrence, including by keyboard or touch
- **AND** selecting an infusion isolates it in the plan and keeps other heights subdued in the tower until All restores the progression

#### Scenario: Interrupt the lift
- **WHEN** a viewer reverses a switch to 3D before the lift settles
- **THEN** the transition returns from its current pose and only the active view responds to input
- **AND** with reduced motion the destination appears without a sweep or automatic playback

#### Scenario: Recover from a failed 3D view
- **WHEN** 3D cannot start or stops rendering during inspection
- **THEN** the table, current selection, Taste profile and Full wheel remain reachable with no lost edits or substituted wheel
- **AND** a successful retry restores the glazed view for the current tasting and selection

### Requirement: Orange peel Taste profile
A Citrus tasting SHALL show the Orange peel profile directly from above. Each visible outer aroma MUST use its midpoint on the pinned wide wheel and its effective strength on the existing five-step scale. Each translucent segment MUST use the same pinned aroma color as the legible point at its tip. The flat drawing MUST omit strokes on the segments, interior veins and any shared contour joining different aromas.

#### Scenario: Read the print from above
- **WHEN** a viewer opens Taste profile for a Citrus tasting with several recorded infusions
- **THEN** the stepped strength guides surround the small fruit illustration on warm paper and the printed aroma rim retains its family colors
- **AND** each leaf tapers to its measured point and retains its aroma color across infusions, with the illustration clear of the innermost strength
- **AND** resizing, translating or tracing a subset preserves every observation's angle and radius

#### Scenario: Compare a missing strength with a recorded four
- **WHEN** one occurrence has no recorded intensity and another has an explicit four
- **THEN** both appear at four fifths of the maximum radius in both projections
- **AND** inspection, the table and accessible descriptions distinguish the unset value from the recorded four without changing the tasting

### Requirement: Orange peel Taste evolution 3D
Citrus 3D SHALL lift observations to their recorded infusion heights and draw a closed contour through each layer’s measured tips. The connecting mesh MUST start hidden. When enabled, one translucent overview surface MUST join the tips of consecutive populated layers, including layers with different aromas. Aroma traces MUST join only consecutive occurrences. Decorative marks MUST have no selectable values.

#### Scenario: Match each 3D leaf to its aroma point
- **WHEN** a viewer opens Taste evolution 3D with several aromas in one infusion and a repeated aroma across infusions
- **THEN** each leaf's translucent fill and outline MUST use the pinned color of the aroma point at its tip, including when tracing an aroma or isolating an infusion
- **AND** the same aroma keeps its color across infusions while the layer contours retain their infusion colors
- **AND** switching between Taste profile and Taste evolution 3D preserves each leaf’s aroma color throughout the transition

#### Scenario: Join different aromas in the overview
- **WHEN** Mesh is enabled and each consecutive infusion contains leaves and no aroma repeats on adjacent layers
- **THEN** the overview joins the layers with one surface and preserves the visible filled leaves inside it
- **AND** the mesh adds no observed values, targets or individual aroma traces

#### Scenario: Follow consecutive infusions
- **WHEN** Mandarin is recorded at strengths five, four and two in infusions two, three and four
- **THEN** its trace follows a single bearing at 100%, 80% and 40% of the maximum radius on the three corresponding levels
- **AND** rotating the scene keeps the measured tips, labels, table entries and targets aligned

#### Scenario: Keep a break in the sequence
- **WHEN** infusions one and three contain visible aromas and infusion two is absent or has no drawable aromas
- **THEN** the two visible layers retain their numbered heights with no intermediate segment or connecting mesh
- **AND** when only one aroma is missing from an otherwise populated intermediate layer, the enabled common surface continues but the isolated mesh and trace for that aroma break at that layer

#### Scenario: Inspect untracked or empty data
- **WHEN** tracking is disabled
- **THEN** both projections show only the unnumbered session data without a sequence, numbered controls or connecting mesh
- **WHEN** no visible aroma can be plotted
- **THEN** the localized empty state leaves Full wheel reachable without drawing a sample observation

### Requirement: Inspect Citrus without editing
Citrus projections SHALL retain the existing synchronized selection and accessible inspection controls in live, owner and authorized public views. Every visible occurrence MUST remain inspectable without relying on color, dragging or precise pointing.

#### Scenario: Switch views with overlapping observations
- **WHEN** a viewer traces an aroma from the table or selector and switches between the two projections
- **THEN** the same trace and panel tab remain selected and each populated occurrence can be inspected separately by keyboard or touch
- **AND** clearing the trace restores the visible series without changing any score, pick or assignment

#### Scenario: Control the view on a phone or desktop
- **WHEN** a viewer toggles Names or Infusions in Citrus 3D
- **THEN** the other option remains unchanged and the observations remain accessible in the table
- **AND** zoom, keyboard rotation and camera reset preserve the current selection
- **AND** reduced motion gives the same final views without a camera sweep

#### Scenario: Toggle the mesh independently
- **WHEN** a viewer opens Citrus 3D in a fresh live, owner or authorized public workspace
- **THEN** the localized Mesh checkbox MUST be unchecked at the right edge of the bottom toolbar after Names and, when available, Infusions on desktop and phone
- **WHEN** the viewer checks Mesh using the label, touch or keyboard
- **THEN** eligible inter-infusion surfaces MUST appear immediately for the current overview or aroma selection
- **WHEN** the viewer clears Mesh
- **THEN** both the overview surface and any isolated segment mesh MUST be hidden while petals, layer contours, measured tips and any selected aroma trace remain visible according to the current selection
- **AND** toggling Mesh MUST preserve the camera, selected observation, Names, Infusions and tasting data

#### Scenario: Return to the same Citrus tasting
- **WHEN** the viewer enables Mesh, switches to the wheel or flat profile, then returns to Citrus 3D within the same workspace
- **THEN** the checkbox MUST be available only in Citrus 3D and retain its checked state
- **AND** opening a different tasting workspace MUST start with Mesh unchecked

### Requirement: Shino Kiln freckles

Shino 3D SHALL show one open cup of opaque clay with a warm crackle glaze. Each drawable infusion MUST shape the wall and have one fine fired edge through its measured points. Each plotted occurrence MUST have one distinct irregular iron-brown freckle with a warm halo at its true position. The wheel MUST form a three-dimensional saucer with matching glaze.

#### Scenario: Read the ceramic form
- **WHEN** a viewer rotates a Shino tasting with several measured infusions
- **THEN** the wall flows smoothly between measured edges without a repeated twist, stacked bulges or exposed layers
- **AND** hairline cracks, fine pores and warm variations stay fixed to the clay as the reflections change
- **AND** the wheel lettering follows the shallow well and rising sides, with a rounded lip, curved underside and small foot
- **AND** the saucer and body turn together with consistent depth and no second flat wheel

#### Scenario: Recognize the opening
- **WHEN** a viewer tilts the cup to look down into it
- **THEN** a slightly flared, rounded lip follows the last drawable contour above its measured edge and turns into a shaded inner wall
- **AND** the opening has visible depth and an opaque floor with no view through to the saucer
- **AND** the lip and interior add no infusion, score, freckle, label or inspection target

#### Scenario: Read a one-sided infusion
- **WHEN** an infusion has a gap of at least half a turn between successive tastes around the wheel
- **THEN** the wall turns back toward the center across the unoccupied sector with positive clearance around the center
- **AND** the contour extends toward the actual tastes, joining nearby tastes with soft shoulders through their measured strengths
- **WHEN** the same cluster moves to a different sector in a later infusion
- **THEN** the outline at the later height follows the new direction, even when the viewer cannot see the freckles

#### Scenario: Compare a narrow infusion with its neighbors
- **WHEN** a broad infusion narrows to tastes on one side and opens out again at the following infusion
- **THEN** the wall narrows at the middle edge and expands at the next without rounding all three levels into a common circle
- **AND** rotation, zoom, selection and locale changes preserve these contours and their orientation relative to the wheel

#### Scenario: Locate one taste
- **WHEN** the same outer aroma occurs at strengths 5, unset and 1 on infusions 1, 3 and 4
- **THEN** its three freckles lie on the published bearing at 100%, 80% and 20% of the common maximum radius and at the three recorded heights
- **AND** the body spans the empty interval without adding a fired edge, freckle, inspection target or trace observation for infusion 2
- **AND** the panel still distinguishes an unset intensity from an explicit 4

#### Scenario: Change the measurements
- **WHEN** the taster rescores, adds or removes an outer observation
- **THEN** the corresponding freckle moves, appears or disappears and the affected contour follows the revised measurements
- **AND** all other measured points retain their coordinates, including points close to that bearing
- **AND** decorative pores and cracks have no selectable targets or entries in the table

#### Scenario: Start or inspect sparse data
- **WHEN** there is only one drawable group
- **THEN** the saucer carries a low open vessel with its freckles at the actual group height, even for one or two points
- **AND** untracked picks remain unnumbered at the existing session height, and live untracked picks and tracked infusion 1 stay at ground level
- **WHEN** no drawable outer observation exists
- **THEN** the empty presentation and applicable live guidance remain available without a fabricated cup, edge or taste mark

#### Scenario: Inspect an obscured occurrence
- **WHEN** an occurrence is on the far side of the cup behind the wall or lip
- **THEN** its freckle is hidden by the clay, cannot be picked through the surface and never appears on the interior, and the viewer can still inspect it using the table or rotate it into view
- **WHEN** a viewer selects an infusion or traces an aroma from the panel
- **THEN** the selected occurrences are identified, the remaining shape provides subdued context and clearing the selection restores the same geometry
- **AND** every occurrence remains individually available to keyboard and touch users even if marks visually overlap

#### Scenario: Turn a hidden taste into view
- **WHEN** a viewer rotates a previously obscured occurrence into view and starts a trace from its freckle
- **THEN** the visible target and trace follow the same recorded occurrence as the panel
- **AND** the trace retains the existing rules for consecutive infusions and gaps as the viewer moves the camera

#### Scenario: Recover from unavailable artwork
- **WHEN** the 3D surface cannot be displayed or its rendering context is lost
- **THEN** a localized explanation, available tasting data and a route to Full wheel remain usable without losing picks or editing the tasting
- **AND** a later successful render restores the same measurements and inspection state

### Requirement: Beaded falls in Ripple pools

In Taste evolution 3D, Ripple pools SHALL keep the full lake, shoreline, contours, ripples and stones for each nonempty infusion visible when the viewer selects an aroma. This wheel's trace SHALL use one beaded fall per eligible consecutive pair in place of the default point-to-point line. Live, saved and authorized shared tastings SHALL use the same rendering and the tasting's pinned wheel.

#### Scenario: An aroma repeats at different strengths

- **WHEN** a tracked aroma occurs in consecutive numbered infusions at different radii
- **THEN** a tapered wash and three progressively smaller water droplets descend straight from the upper stone to the preceding infusion's height using the lake pigments
- **AND** the fall retains the upper stone's horizontal position as the camera rotates, zooms or resizes
- **AND** the lower stone remains at its measured position, with its existing inspection target

#### Scenario: Some lakes contain other aromas

- **WHEN** the viewer selects an aroma recorded in infusions 1, 2, 3, 5 and 6
- **THEN** all six nonempty lakes retain their complete outlines and ripples and the falls appear only between 1–2, 2–3 and 5–6
- **WHEN** the viewer switches to an aroma with only isolated occurrences
- **THEN** the complete lakes remain visible without any falls

#### Scenario: Leave or update a trace

- **WHEN** the viewer clears the aroma, selects a single cell or infusion, opens the overhead profile or inspects an untracked tasting
- **THEN** the scene shows no falls
- **WHEN** the viewer returns to a tracked 3D aroma selection or edits its observations
- **THEN** the current pairs determine the falls and the current measured points determine the lakes

### Requirement: Iron seam on a traced Shino cup

In Shino Taste evolution 3D, selecting one outer aroma in a tracked tasting SHALL draw exactly one fine, continuous, iron-brown seam along the glazed exterior between its freckles for each pair of consecutive infusion numbers. The slightly irregular stroke SHALL share the freckles’ warm halo and fired surface texture. Its endpoints MUST remain distinguishable as the original observations.

#### Scenario: Follow almond through a gap
- **WHEN** Almond is recorded in infusions 1, 2, 3, 4 and 6 and the viewer traces Almond
- **THEN** the cup shows seams for 1–2, 2–3 and 3–4 at Almond’s published bearing and measured positions
- **AND** the freckle at 6 stands alone, including when infusion 5 is absent from the tasting

#### Scenario: Turn the trace behind the wall
- **WHEN** a traced pair has different strengths and the viewer rotates, tilts, zooms or resizes the cup
- **THEN** the stroke conforms to the exterior between both measured heights, including where the contour narrows or bulges
- **AND** the opaque wall and lip hide each covered portion, and rotation brings it back into view at the same place
- **AND** the interior, saucer and space outside the silhouette show no copy of the connector

#### Scenario: Change or clear inspection
- **WHEN** a viewer selects a different aroma, a single occurrence, an infusion or All
- **THEN** the previous seam clears and only qualifying pairs for the newly traced aroma receive strokes
- **AND** an isolated observation, an untracked tasting and the wheel and 2D views show no iron seam
- **AND** keyboard, touch and panel inspection retain access to individual observations and the stroke adds no hit target or tasting entry

#### Scenario: Edit and reopen the same tasting
- **WHEN** a live edit removes the middle occurrence in a three-infusion run or changes its strength
- **THEN** removal breaks both adjacent strokes and rescoring moves the relevant endpoints with their freckles
- **WHEN** the saved tasting is reopened in owner or authorized shared review and the same aroma is traced
- **THEN** the seam follows the saved observations on the pinned Shino wheel, with the same gaps

### Requirement: Sea of mist in Taste profile
A Cloudy Mountains tasting SHALL show Sea of mist directly from above. Visible outer aromas MUST shape a blue-green bank with scalloped ink contours, curled crests and a translucent center over the mountain. Each aroma’s strongest visible reading SHALL set its crest’s reach. All its visible readings SHALL contribute to fullness. Only the original points in their versioned colors SHALL represent observations.

#### Scenario: Read a cloud from above
- **WHEN** a viewer opens All with multiple neighboring aromas
- **THEN** their crests merge into one bank above the painted wheel, with five strength guides and the landscape visible through the center
- **AND** each point retains its detailed wheel bearing and effective radius, with no extra point, label or target on a decorative curl
- **WHEN** the viewer isolates a single aroma
- **THEN** the cloud follows that aroma alone and the empty bearings acquire no extra crests

#### Scenario: Change a weaker observation
- **GIVEN** Jasmine is recorded at 3 in infusion 1 and 5 in infusion 3
- **WHEN** the taster lowers the first score to 2 on Full wheel and returns to All
- **THEN** the first point moves from 60% to 40% of the maximum radius and the Jasmine crest becomes less full
- **AND** the strongest point and reach stay at 100%, and other aromas retain their coordinates
- **AND** in 3D the first bank changes shape while the third bank retains its geometry

#### Scenario: Add and remove an aroma
- **WHEN** a taster adds a previously absent outer aroma to one infusion
- **THEN** the plan gains a crest on its bearing and that infusion’s volume grows around the new point
- **WHEN** the taster removes that pick
- **THEN** both views return to the same shapes and observations as before the addition

#### Scenario: Distinguish unset and repeated scores
- **WHEN** two readings of one aroma have an unset strength and an explicit four
- **THEN** both points lie at 80% without averaging or displacement
- **AND** each remains separately inspectable in the table with the correct strength status, and viewing the cloud records no score

### Requirement: Sea of mist in Taste evolution 3D
Cloudy Mountains SHALL show one solid cloud for each infusion with drawable observations. The picks, bearings and effective strengths MUST shape its rounded, scalloped silhouette. Each cloud MUST stay filled without holes, loops or thin strands throughout orbit. Side thickness and changing occlusion MUST come from volume within the level. Flat cards, camera-facing cutouts and extruded copies of a single outline cannot substitute for these volumes.

#### Scenario: Inspect one infusion
- **WHEN** an infusion contains observations on widely separated bearings and the viewer orbits it
- **THEN** its lobes merge into one filled body with no visible openings, hollow rings or connecting lines of mist
- **AND** changing one observation reshapes the body while the remaining measured points stay in place

#### Scenario: Orbit clouds above the wheel
- **WHEN** a viewer rotates a multi-infusion tasting from the front to the side and tilts toward overhead
- **THEN** billows pass in front of one another, reveal previously hidden surfaces and retain rounded thickness from the side
- **AND** the same measured points, leaders, level controls and inspection targets stay aligned above the tilted Cloudy Mountains wheel
- **AND** an orbit does not activate a point on release

#### Scenario: Recognize the overhead illustration in the tower
- **WHEN** a viewer turns and tilts a populated infusion
- **THEN** the painted scallops, pale highlights and blue-green ink curls follow the rounded surface and disappear behind nearer billows
- **AND** the painted detail leaves the silhouette filled and keeps measured points visible at their original locations

#### Scenario: Preserve discontinuities
- **WHEN** the same aroma occurs in infusions 1, 3 and 20 with no other observations
- **THEN** its points sit on the wheel, two intervals above it and nineteen intervals above it at one bearing
- **AND** the clouds leave open gaps across missing infusions, with no connecting wash, substitute bank or extra numbered control
- **WHEN** an intervening group contains only inner choices
- **THEN** it contributes no cloud or measured point

#### Scenario: Inspect a session or an empty group
- **WHEN** tracking is off
- **THEN** both views use only the unnumbered session picks at their existing placement, with no hidden assignments or numbered controls
- **WHEN** the visible selection has no drawable occurrences
- **THEN** its localized empty state leaves the other groups and Full wheel reachable without a synthetic cloud or sample point

### Requirement: Sea of mist inspection and continuity
Sea of mist SHALL follow the resolved Cloudy Mountains drawing in live, owner and authorized public views across phone and desktop layouts. Both views MUST keep the shared read-only tracing panel, accessible inspection, reversible transitions, camera controls and recovery behavior. Taste profile MUST remain usable independently of the 3D renderer.

#### Scenario: Inspect through a change of view
- **WHEN** a viewer chooses an infusion
- **THEN** only its cloud shapes the plan and the tower subdues other populated levels at their original heights
- **WHEN** the viewer traces an aroma, switches between views and focuses a populated table cell
- **THEN** the trace and panel tab survive the switch, and cell focus identifies exactly that occurrence even behind a billow
- **AND** keyboard and touch inspection, independent Names and Infusions toggles, zoom, reset and All leave tasting data unchanged

#### Scenario: Reopen a pinned result
- **WHEN** an owner or authorized visitor reopens a Cloudy Mountains result after a change of default, picker availability or language
- **THEN** the clouds use the permitted result’s pinned wheel, observations and colors with localized labels
- **AND** public review exposes no private controls or draft data
- **AND** another drawing with the same aroma collection retains its own artwork

#### Scenario: Reverse motion or recover from a rendering failure
- **WHEN** the viewer reverses a lift before it settles
- **THEN** the same mountain and measured points follow the visible pose back to the requested view without an intervening generic folded profile
- **AND** reduced motion presents the settled result immediately
- **WHEN** 3D fails during loading or inspection
- **THEN** localized recovery and retry preserve the selection and access to the panel, Taste profile and Full wheel
- **AND** a successful retry displays the current tasting without stale clouds or lost edits

### Requirement: Independent Taste profile display settings
Live, owner and authorized public Taste profile views SHALL always show localized names and omit the Names checkbox. The Infusions checkbox SHALL appear at the right end of the 2D camera bar when tracking is enabled. Infusions SHALL start on when tracking is enabled. Each projection MUST remember its own choices only for the open tasting.

#### Scenario: First entry from Full wheel
- **WHEN** a viewer opens Taste profile from infusion 3 of a tracked tasting
- **THEN** the drawing shows its printed aroma and family names, the infusion column and all infusions
- **AND** the panel, accessible inspection text and point hints still identify aromas in the current language

#### Scenario: Keep views independent within one tasting
- **WHEN** the viewer disables Infusions in Taste profile and first opens Taste evolution 3D
- **THEN** the tower starts with both controls enabled and retains the shared selection and panel tab
- **WHEN** the viewer changes the tower controls and revisits Taste profile via Full wheel
- **THEN** the 2D view still shows names with Infusions off
- **AND** changing the language, resetting the camera or revisiting 3D preserves each projection's choices
- **WHEN** the viewer reloads, closes and reopens the tasting or opens a different tasting
- **THEN** each view starts with its own defaults, without reading or writing persistent label preferences

#### Scenario: Hide only the shortcuts
- **WHEN** the viewer disables Infusions while inspecting a single infusion or tracing an aroma
- **THEN** the numbered column and its All button disappear together and cannot receive focus
- **AND** the current inspection, printed names, camera zoom and panel controls remain available
- **WHEN** the viewer selects another infusion in the panel and enables Infusions again
- **THEN** the column reflects the new selection

### Requirement: Taste profile infusion side column
When Infusions is on and tracked choices exist, Taste profile SHALL show a vertical column to the right of the drawing with All above the ascending recorded numbers. The column MUST use the same inspection as the tracing panel and 3D view. Display controls and inspection MUST leave the tasting's observations and brewing data unchanged.

#### Scenario: Isolate one infusion and restore all
- **WHEN** a viewer chooses 5 in the column while tracing an aroma
- **THEN** only infusion 5 is shown in the plan, the trace clears, and the number, table and Infusions tab agree
- **WHEN** the viewer chooses that active group again or activates All in the column or panel
- **THEN** all recorded occurrences return, including coincident points, with no active group, cell or trace
- **AND** the column's All button is disabled while the full unfiltered profile is visible
- **WHEN** a viewer selects a single cell or aroma
- **THEN** the corresponding number or contributing numbers are indicated and All can clear the inspection

#### Scenario: Return to editing or review
- **WHEN** a live taster starts on 3, explicitly selects 5 in the column, chooses All and returns to Full wheel
- **THEN** the eligible editor resumes on 5 under the existing manual selection rule
- **AND** choosing All without choosing another number preserves the starting working infusion
- **WHEN** a reviewer returns to Full wheel after choosing All
- **THEN** the review shows all infusions without changing the saved tasting or access rights

#### Scenario: Omit unavailable numbers
- **WHEN** recorded infusions are 1, 3 and 20 and the live working number 4 is empty
- **THEN** the column offers only All, 1, 3 and 20, and 4 gains no artificial point or button
- **WHEN** a tracked tasting has no choices
- **THEN** the empty profile has no column and retains access to Full wheel
- **WHEN** tracking is off
- **THEN** neither checkbox is offered and no numbered column or All action appears

#### Scenario: Use a short or narrow screen
- **WHEN** the viewer inspects a tasting with 20 infusions on desktop or a phone as narrow as 320 CSS pixels
- **THEN** keyboard and touch users can reach All and every number in the right column, scrolling it vertically as needed
- **AND** the column, zoom controls and localized checkboxes do not overlap one another or require horizontal page scrolling
- **AND** controls have visible focus, accessible names and discernible checked, selected and disabled states

### Requirement: Sharp Ink rim rotation for Cloudy Mountains

Cloudy Mountains Taste evolution 3D SHALL retain its resting detail throughout orbit, tilt, zoom and lift. Each populated cloud SHALL have rounded volume, a continuous dark ink outline and blue-green shading. The illustration MUST follow only upward-facing upper surfaces and fade toward the horizon. Side walls and undersides MUST remain free of illustration from every viewpoint.

#### Scenario: Hold and release a rotation
- **WHEN** a viewer drags a populated tower by mouse or touch through several angles and pauses before releasing
- **THEN** the orientation follows the gesture with sharp contours and stable surface detail throughout the drag
- **AND** at the same pose and zoom, release produces no resolution change, sharpening pass or accidental point selection

#### Scenario: Tilt past the painted tops
- **WHEN** a viewer tilts from above toward a grazing angle
- **THEN** the crest stays attached to its cloud, is occluded by nearer lobes and fades smoothly near the horizon
- **AND** visible side walls and lower surfaces show only shading and the contour, even while part of the top is visible
- **AND** a view directly from the side or below shows no picture

#### Scenario: Inspect a pinned tasting
- **WHEN** a live taster, owner or authorized visitor rotates by keyboard, zooms, resets or changes selection
- **THEN** the same measured points, gaps, traces, labels, leaders and inspection targets remain aligned with the pinned drawing and level heights
- **AND** access, stored observations, the full wheel and the 2D plan remain unchanged

#### Scenario: Recover after 3D drawing fails
- **WHEN** drawing fails during orbit
- **THEN** the localized retry action, table and independent 2D view remain available
- **AND** successful retry restores the current tasting with the same sharpness and placement rules

### Requirement: Fine lines for one aroma across consecutive infusions

Taste evolution 3D SHALL show fine trace lines only with infusion tracking enabled, all infusions in scope and one outer aroma traced. It SHALL draw exactly one straight line between that selection's marks at infusion numbers n and n + 1 and leave a gap if either mark is absent. Live, saved and authorized shared views SHALL use the tasting's pinned wheel for selection identity, placement and colors.

#### Scenario: Start or replace a trace
- **WHEN** a tracked tasting opens in 3D with all infusions visible and no aroma selected
- **THEN** no fine trace lines appear, including on hover
- **WHEN** the viewer selects Jasmine by its row, aroma selector or plotted point and it occurs in infusions 1 through 6
- **THEN** five fine lines follow Jasmine alone, even if other aromas also occur in all six infusions
- **WHEN** the viewer switches to Moss, recorded in 1, 2, 3, 5 and 6
- **THEN** the Jasmine lines disappear and only the Moss connections 1–2, 2–3 and 5–6 appear

#### Scenario: Keep one or more missing infusions visible as a break
- **WHEN** the traced aroma occurs in 1, 2, 5 and 6
- **THEN** the only connections are 1–2 and 5–6 with no bridge across 3 and 4
- **AND** the same break applies whether those infusions are unrecorded, empty, contain only inner choices or contain other aromas, even ones of the same family or color
- **WHEN** the only occurrences are in 1, 3 and 6
- **THEN** each occurrence remains inspectable with no line

#### Scenario: Trace the same design on different collections
- **WHEN** two named wheels use Lotus folio with different compatible collections
- **THEN** each trace follows the marks and colors of its own tasting, including when the same aroma has a different position in the other collection
- **AND** a different selection with the same translated name or a related meaning cannot fill a gap

#### Scenario: Reopen a historical tasting after the wheel changes
- **WHEN** a named wheel is renamed, reassigned or retired after a tasting is saved
- **THEN** the owner and an authorized viewer of the shared result see the original trace endpoints, gaps and artwork when they select that aroma
- **AND** an older Minimalist tasting retains its original marks while a Glazed Cup tasting retains its pearls and ribbons

#### Scenario: Leave the whole-aroma trace
- **WHEN** the viewer inspects a single infusion or a populated cell, clears the trace or chooses All
- **THEN** all fine trace lines disappear even if the surrounding infusions remain visible
- **WHEN** the viewer selects an aroma across all infusions again
- **THEN** the connections return for that aroma alone
- **AND** hiding or showing infusion labels does not change the trace

#### Scenario: Keep the trace specific to tracked 3D data
- **WHEN** the viewer moves an active trace to Taste profile and then back to Taste evolution 3D
- **THEN** the 2D view retains the aroma selection without the fine lines and the 3D view restores its valid connections
- **AND** Full wheel, untracked data and groups without drawable aromas never acquire fine trace lines

#### Scenario: Keep the marks and the wheel readable
- **WHEN** the viewer rotates, zooms or resizes a traced 3D scene
- **THEN** the fine line stays aligned with both measured marks at their actual infusion heights and displayed strengths, including equal strengths and the existing unscored fallback
- **AND** the wheel retains its underlying artwork, including any Glazed Cup ribbons or Citrus surface, without a second trace line for the same pair
- **AND** the line adds no selectable value, hides no endpoint and leaves the table, labels and inspection controls usable

#### Scenario: Update the trace with live observations
- **WHEN** an edit removes the middle occurrence of an aroma traced through 1, 2 and 3
- **THEN** both connections disappear without a new 1–3 connection
- **WHEN** the observation returns or its strength changes while the trace is active
- **THEN** the current pairs follow the updated marks and tracing itself changes no tasting data

### Requirement: Lotus folio veined paper petals

Lotus folio SHALL render Taste profile and Taste evolution 3D with the same matte paper fibres as the wheel, fine curved veins and the published aroma pigments. The finish MUST preserve the measured tip, original bearing, intensity, selection and inspection target of every petal.

#### Scenario: Switching from Full wheel to Taste profile
- **WHEN** a taster opens a Lotus profile with recorded aromas
- **THEN** the overhead petals show wheel-scale paper grain clipped to their silhouettes, a fine central vein and lighter side veins without glossy highlights
- **AND** the center has no stem and the original wheel, labels and markers remain readable

#### Scenario: Opening and inspecting the blooms
- **WHEN** a taster enters 3D, rotates, zooms or selects an infusion or aroma
- **THEN** each fibre stays attached to the same part of its petal through rotation, tilt and zoom, with tips aligned to the corresponding observations
- **AND** the taster can still distinguish selected points, missing scores, recorded scores and any eligible aroma traces

#### Scenario: Paper cannot load
- **WHEN** the fibre image is pending or unavailable
- **THEN** colored matte petals, veins and interactive marks remain available in both views
- **AND** a later successful load adds the grain without resetting the camera or selection

### Requirement: One shared Lotus stem

Taste evolution 3D SHALL show one subtle, gently curved stem connecting the Lotus blooms when at least two infusion levels contain measured petals. The stem MUST be decorative and independent of aroma selection and consecutive-aroma traces.

#### Scenario: Several infusions with a gap
- **GIVEN** Lotus infusions 1, 3 and 4 have measured aromas and infusion 2 has none
- **WHEN** the taster enters 3D and rotates the scene
- **THEN** one stem connects the bases of all three blooms at their existing heights and the gap contains no invented flower, point or trace
- **AND** the stem remains visible over the lower petals throughout rotation
- **AND** the stem adds no selection target or label and does not obstruct the marks

#### Scenario: Fewer than two populated levels
- **WHEN** the Lotus scene is empty, untracked or has only one populated level
- **THEN** no connecting stem or extra bloom appears and the existing empty or single-profile presentation is preserved

#### Scenario: Returning to a flat view
- **WHEN** the taster returns from 3D to Taste profile or Full wheel
- **THEN** the stem disappears with the lift and remains absent in the settled flat view

