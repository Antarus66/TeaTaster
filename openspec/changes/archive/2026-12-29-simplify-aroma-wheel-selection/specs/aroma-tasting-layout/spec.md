## MODIFIED Requirements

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

### Requirement: Responsive Flowing hues hierarchy
The Flowing hues wheel SHALL fit its available space as a complete circle. The center SHALL show inspected aromas on a wide wheel. Only compact wheels SHALL use a separate aroma list in the existing selections region. The product SHALL retain the existing header, details, infusion, intensity, review and save behavior.

#### Scenario: Wide wheel
- **WHEN** the wheel has more than 580 CSS pixels of available width
- **THEN** the standard artwork shows all 136 radial aroma names outside the 44 radial subgroup names and inside the 16 curved family headers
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

### Requirement: Responsive Cloudy Mountains hierarchy
Cloudy Mountains SHALL fit its entire circle to the available wheel region. The detailed wheel SHALL expose localized choices on the rim. Only the compact wheel SHALL open a keyboard-accessible list in Selections, below the wheel in narrow portrait layouts. The workspace MUST retain its current header, details, Selections and save or review controls.

#### Scenario: Detailed face
- **WHEN** the standard wheel has more than 620 CSS pixels of available square width
- **THEN** it shows all 16 family headings, 44 subgroups and 136 individual aroma labels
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
