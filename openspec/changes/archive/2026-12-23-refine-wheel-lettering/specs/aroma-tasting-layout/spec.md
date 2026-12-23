## MODIFIED Requirements

### Requirement: Persistent selected aromas
Selections SHALL stay reachable beside the wheel on wide screens and below it on narrow portrait screens. Each choice SHALL have a localized removable chip per visible occurrence. Selected labels on the active wheel SHALL remain heavier with the hover border across all three rings in the fitted overview.

#### Scenario: Preview and selection
- **WHEN** a pointer hovers over an unselected choice
- **THEN** the choice shows a weight 585 label, gold tint and thin brown border without changing picks
- **AND** moving away clears the preview and restores weight 450
- **WHEN** the choice is selected
- **THEN** its label uses weight 720 without a letter outline and the border keeps the hover thickness even after the pointer moves away

#### Scenario: Wheel focus
- **WHEN** a taster clicks or taps a choice
- **THEN** no blue focus rectangle or tap highlight appears
- **AND** keyboard navigation retains a visible focus indicator

#### Scenario: Selecting an aroma
- **WHEN** the user selects an aroma on the wheel
- **THEN** its chip appears in the selection area and can be removed

#### Scenario: Full-height wheel and infusion controls
- **WHEN** three columns fit
- **THEN** the left panel contains tracking above brewing and Save for members, or tracking and sign-in guidance for guests. The right panel contains only Selections with localized groups, chips and empty guidance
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
- **THEN** selected labels stay bold and chips show the same choices in the active language without clipping or overlap on the wheel

#### Scenario: Removing a choice
- **WHEN** the taster removes a chip from any ring
- **THEN** the highlight immediately reflects the remaining active selections, including a retained active occurrence if another group's chip was removed

#### Scenario: Selection takes precedence
- **WHEN** a pointer moves over an already selected choice on any ring
- **THEN** it retains weight 720 and the same sector highlight
- **AND** clearing the selection restores the hover weight while hovered and the normal weight after leaving
