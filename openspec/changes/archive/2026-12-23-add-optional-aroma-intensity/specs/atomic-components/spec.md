# Spec Delta

## MODIFIED Requirements

### Requirement: Flavor and filter variants
The component library SHALL distinguish removable live occurrences, informative history and review choices, and removable applied filters. Each removable chip SHALL be a single, content-sized removal button with a decorative trailing cross.

#### Scenario: Flavor sizes
- **WHEN** the same short choice is shown in live, review and history contexts
- **THEN** live and review use a 26 px face with 12 px text and history uses 22 px with 11.5 px text
- **AND** each displays the supplied wheel background, wraps long text and uses 6 px visual gaps between short chips in lists without intensity indicators
- **AND** lists with intensity indicators reserve clearance for the circles above and beside the faces while keeping the same face sizes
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

## ADDED Requirements

### Requirement: Optional intensity indicator
The shared live and review flavor chips SHALL show a single digit from 1 to 5 in an 18 px pale green circle with a fine green outline at the upper right when an intensity is supplied. The digit SHALL use bold dark green caption text. Chips without a value SHALL keep their plain appearance.

#### Scenario: Mixed selections
- **WHEN** a rated Lemon and unrated Light honey appear next to one another on paper or in the highlighted group
- **THEN** Lemon shows just its digit without a denominator and Light honey has no marker, placeholder or reserved marker width
- **AND** the original chip colors, wrapping labels, focus rings and live crosses remain visible and separate from the indicators

#### Scenario: One announcement and no extra action
- **WHEN** a user inspects a rated chip in English or Ukrainian
- **THEN** the accessible description or name conveys the aroma and intensity out of five once, with the appropriate infusion context
- **AND** the digit adds no tab stop, edit action or removal control
- **WHEN** a user touches the digit on a live chip
- **THEN** the selection and intensity are unchanged even if the device targets a nearby removal button

### Requirement: Compact aroma intensity slider
The shared control SHALL expose one stepped horizontal slider from 0 to 5. It SHALL show endpoint labels 0 and 5, a single digit in the green thumb and one centered tasting phrase below the track. The visible panel SHALL omit the heading and aroma name. Its accessible name SHALL identify both the aroma and the intensity control. The slider SHALL distinguish its current preview from the committed observation.

#### Scenario: Describe the aroma in the tea
- **WHEN** a taster moves through positions 0, 1, 2, 3, 4 and 5 in Ukrainian
- **THEN** the respective captions are “Не вказано”, “Ледь відчутний”, “Легкий відтінок”, “Виразна нота”, “Провідна нота” and “Домінує в настої”
- **WHEN** the same positions are displayed in English
- **THEN** the captions are “Not set”, “Barely perceptible”, “Subtle hint”, “Distinct note”, “Leading note” and “Dominates the infusion”
- **AND** in both languages the digit and caption follow the preview without moving or resizing the panel

#### Scenario: Preview before committing
- **WHEN** a taster drags the thumb from 2 to 4
- **THEN** the slider shows 4 with the matching localized phrase while the existing chip still shows 2
- **WHEN** the taster releases on 4
- **THEN** the slider reports 4 once without submitting a surrounding form
- **WHEN** the taster selects 4 again
- **THEN** the strength remains 4
- **WHEN** the taster selects 0
- **THEN** the slider reports an unset value

#### Scenario: One accessible slider
- **WHEN** a taster focuses the slider with the keyboard
- **THEN** it has one tab stop, a visible focus indicator, a touch area at least 44 CSS pixels high and an accessible value containing the number and localized phrase
- **AND** arrow keys move one step, Home and End reach 0 and 5, Enter or Space commits and Escape cancels the tentative change
