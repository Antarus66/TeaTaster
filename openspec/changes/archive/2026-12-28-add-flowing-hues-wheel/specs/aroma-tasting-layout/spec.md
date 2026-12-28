# Browsing the Minimalist wheel

## ADDED Requirements

### Requirement: Responsive Flowing hues hierarchy
The Flowing hues wheel SHALL fit its available space as a complete circle. A family browser SHALL keep individual aromas accessible in the existing selections region, beside the circle in a wide workspace and below it on a narrow portrait screen. The product SHALL retain the existing header, details, infusion, intensity, review and save behavior.

#### Scenario: Wide wheel
- **WHEN** the wheel has more than 580 CSS pixels of available width
- **THEN** the standard artwork shows all 136 radial aroma names outside the 44 radial subgroup names and inside the 16 curved family headers
- **AND** opening a subgroup shows its aromas in the center and the family browser presents the same options grouped in published order

#### Scenario: Compact wheel
- **WHEN** the wheel has at most 580 CSS pixels of available width
- **THEN** all family headers and subgroup names remain on the full circle, with recorded aroma dots at the outside of their subgroup
- **AND** opening a subgroup shows its name and family in the center and makes every aroma in the family reachable in the companion list
- **AND** the taster can choose, rate and remove an aroma without hitting a narrow sector or zooming

#### Scenario: Reflow and translation
- **WHEN** the viewer switches among English, Ukrainian and Czech, resizes the wheel across 580 pixels or changes phone orientation while inspecting a family
- **THEN** the same group, selected occurrences and intensities remain visible or reachable, with no duplicate focus targets, clipped accents or overlapping labels
- **AND** long lists scroll inside their own region, keeping the wheel, Selections and the applicable save or review controls reachable without page scrolling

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
- **THEN** the left panel contains tracking above brewing and Save for members, or tracking and sign-in guidance for guests. The right panel contains Selections with localized groups, chips and empty guidance. Only Flowing hues also includes its family browser there
- **AND** the circle uses the smaller available dimension of the center area without clipping its outer labels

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
For the original T room artwork the tasting screen SHALL reproduce the face of the card in `examples/tea-room-aroma-wheel-uk.jpg` as a true circle with the same clockwise order, muted sector colors, hairline dividers, uppercase lettering with radial outer aromas and character words, curved family, subgroup and taste or texture labels, narrow family band, two inner descriptor rings, blush left semicircle and central framed Tea Room teapot.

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
