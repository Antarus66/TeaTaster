# Spec Delta

## MODIFIED Requirements

### Requirement: Flavor and filter variants
The component library SHALL distinguish removable live occurrences, informative history and review choices, and removable applied filters. Each removable chip SHALL be a single, content-sized removal button with a decorative trailing cross.

#### Scenario: Flavor sizes
- **WHEN** the same short choice is shown in live, review and history contexts
- **THEN** live and review use a 26 px face with 12 px text and history uses 22 px with 11.5 px text
- **AND** each displays the supplied wheel background, wraps long text and uses 6 px visual gaps between short chips
- **AND** only the live chip offers removal, named for its choice and infusion when tracked

#### Scenario: Applied filter
- **WHEN** a filter label is rendered
- **THEN** it shows criterion and value on one line in 13 px text with a celadon border and a named removal action
- **AND** activating removal reports only that criterion

#### Scenario: One target across the chip
- **WHEN** a user hovers over the label, padding or cross of a live choice or applied filter
- **THEN** the pointer cursor and hover border apply to the entire chip, with no separate cross highlight or movement
- **AND** the trailing cross stays vertically centered on the chip face, including when a flavor label wraps
- **WHEN** the user clicks or taps any of these areas
- **THEN** exactly one removal is requested for that chip, without submitting an enclosing form

#### Scenario: Keyboard and touch access
- **WHEN** a keyboard user tabs to a removable chip
- **THEN** the whole chip has one visible focus indicator and one tab stop, and its localized title and accessible name identify the removal action and target without announcing the cross
- **WHEN** the user presses Enter or Space
- **THEN** the chip requests the same removal exactly once
- **WHEN** adjacent chips are used on a touch screen
- **THEN** each touch target measures at least 44 by 44 CSS pixels without overlapping its neighbors

#### Scenario: Informative choices
- **WHEN** a user views saved history or review choices
- **THEN** those chips have no cross, removal action, removal title or independent tab stop
