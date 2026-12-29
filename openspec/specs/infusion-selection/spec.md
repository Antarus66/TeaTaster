# infusion-selection Specification

## Purpose

Optional numbering, multi-assignment and per-infusion chip behavior.

## Requirements

### Requirement: Infusion controls
Tracking SHALL start disabled. Enabling it SHALL expose an editable integer with decrement and increment controls, initially 1, bounded to 1–20 with gaps allowed.

#### Scenario: Skip to five
- **WHEN** the taster moves from 1 to 5 and picks a leaf
- **THEN** the new occurrence belongs to infusion 5 without requiring picks for 2–4

#### Scenario: Out of range
- **WHEN** the taster enters 0, 21 or a fraction
- **THEN** no invalid number becomes active

### Requirement: Occurrence selection
A leaf click SHALL toggle membership in the active infusion or the unique unnumbered set when disabled. Tracked chips SHALL be grouped by ascending infusion and sorted alphabetically within each group using the display language.

#### Scenario: Repeat honey
- **WHEN** Honey appears in 1 and 3 and the user clicks Honey again in 3
- **THEN** only the occurrence in 1 remains

#### Scenario: Remove chip
- **WHEN** a user removes a chip in another infusion's group
- **THEN** only that group's assignment is removed

#### Scenario: Change language
- **WHEN** the user switches languages
- **THEN** each group reorders by localized label and retains all assignments

### Requirement: Matrix editor
The assignment matrix SHALL expose aromas as rows and infusion numbers as columns and support many selections per row and column. It SHALL show five consecutive numbers at a time and retain tentative edits across all four ranges until confirmation. It SHALL open only when enabling or resuming tracking with unassigned aromas.

#### Scenario: First enable
- **WHEN** tracking is enabled with existing unnumbered picks
- **THEN** the user is prompted to assign each pick to one or more infusions
- **AND** when tracking resumes with previously assigned aromas, only unassigned aromas require editing and the earlier assignments survive confirmation

#### Scenario: Correction
- **WHEN** the user moves a tentative Honey assignment from 3 to 2 in the automatic prompt
- **THEN** confirming updates the grouped chips and local draft together and cancelling preserves the previous assignments

#### Scenario: Navigate between ranges
- **WHEN** the populated editor first opens
- **THEN** the 1–5, 6–10, 11–15 and 16–20 buttons show 1–5 selected, with exactly those five numbered columns visible
- **AND** the active range has visual and programmatic selection, and each range with assignments among the editable aromas has a dot and an accessible indication
- **WHEN** a taster checks Lemon in 1, switches to 16–20, checks Lemon and Rose in 20 and returns to 1–5
- **THEN** Lemon remains checked in 1, both affected ranges show assignments and the active tasting infusion and saved draft remain unchanged
- **AND** clearing the last assignment in a range removes its dot immediately, even when the aroma remains assigned elsewhere

#### Scenario: Compact range navigation
- **WHEN** a populated dialog opens at 1440 × 900 in English or Ukrainian
- **THEN** all four ranges appear together to the right of the title with no full-width background strip
- **AND** the current range has a small pale green rounded background and bold dark green numbers, while the other ranges use muted text on the dialog surface
- **WHEN** the dialog is viewed at 390 × 844 or 320 × 568
- **THEN** the four ranges form one centered row below the title without clipping, overlapping or requiring horizontal scrolling
- **AND** at every size each range has a separate target at least 44 × 44 CSS pixels, visible keyboard focus and direct activation by click, tap, Enter or Space

#### Scenario: Incomplete assignments
- **WHEN** one or more retained aromas have no assignment in any of the four ranges
- **THEN** each affected row conveys its missing assignment to screen readers without displaying a per-row instruction
- **AND** the footer shows “Choose an infusion for each aroma.” once in English or “Оберіть настій для кожного аромату.” once in Ukrainian, in the same muted color as the local draft notice
- **AND** the hint sits alongside Cancel and Confirm on desktop and above the actions on narrow phones, with Confirm disabled
- **WHEN** the last unassigned aroma receives a selection in 16–20 and the taster returns to 1–5
- **THEN** the footer hint and missing-assignment cues stay absent and Confirm remains enabled
- **WHEN** the taster clears that last selection
- **THEN** the single hint returns and Confirm becomes disabled until that aroma is reassigned or removed

#### Scenario: Operate a cell
- **WHEN** a taster hovers over an enabled square checkbox or its clickable label
- **THEN** the whole cell target shows a hand cursor and subtle tint without changing membership
- **WHEN** a taster clicks, taps or presses Space on the focused checkbox
- **THEN** only that aroma and infusion pair toggles, with an accessible name containing both the localized aroma and number, visible keyboard focus and a separate target of at least 44 × 44 CSS pixels

#### Scenario: Keep an aroma or remove it
- **WHEN** the last assignment for a retained aroma is cleared across all ranges
- **THEN** the row remains, localized accessible guidance identifies the missing assignment and Confirm stays disabled until every retained aroma has an assignment
- **WHEN** the taster hovers over or keyboard-focuses the trailing 16 px trash icon
- **THEN** a localized tooltip and accessible name identify the aroma and explain removal from all infusions
- **WHEN** the taster activates its independent 44 × 44 CSS pixel target
- **THEN** the entire row and its assignments across all ranges disappear from the tentative edit, other aromas stay intact and focus moves to the next removal control or the preceding one if needed
- **AND** after the last editable row is removed, an accurate localized empty message appears, Cancel receives focus and Confirm can commit removal while preserving any hidden assignments for other aromas

#### Scenario: Dismiss or commit across ranges
- **WHEN** a taster removes an aroma assigned in 2 and 17 and checks a different aroma in 20
- **THEN** Cancel, Escape or backdrop dismissal discards both edits, preserves the prior tracking state and restores focus to the invoking control when available
- **AND** confirming those edits instead removes the first aroma everywhere, retains the second in 20 and preserves unrelated assignments after reload

#### Scenario: Narrow and translated layouts
- **WHEN** the matrix opens at 1440 × 900 in English
- **THEN** each row shows a wheel-color swatch, localized aroma name, five aligned square checkboxes and a muted trash icon on one line for short names
- **WHEN** the taster switches to Ukrainian or resizes to 390 × 844 or 320 × 568
- **THEN** labels and actions follow the language, rows sort by localized name, and the range, staged identities and original wheel colors persist
- **AND** at both phone sizes the name and swatch sit above the five cells and trailing action, long names wrap, and rows scroll vertically inside the dialog with numbers, ranges, Cancel and Confirm reachable without horizontal or document scrolling

### Requirement: Select aromas by infusion column

In a populated assignment matrix, each infusion number and the checkbox beneath it SHALL form one control. Activating an empty or partially checked header SHALL assign every retained editable aroma to that infusion. Activating a fully checked header SHALL clear only that infusion for those aromas. Both actions SHALL remain tentative until confirmation.

#### Scenario: Enable tracking with unassigned aromas
- **WHEN** a taster turns on tracking with six unassigned aromas
- **THEN** the matrix shows one localized instruction above the five numbered controls, with each header unchecked
- **AND** in Ukrainian it reads “Натисніть номер проливу, щоб вибрати всі аромати в таблиці.”
- **WHEN** the taster presses the number 1
- **THEN** all six cells in column 1 are checked, including any outside the scroll viewport, and its header is checked
- **AND** the 1–5 range shows assignments, the incomplete-assignment hint disappears, Confirm becomes available and the dialog stays open

#### Scenario: Complete a partial column and correct one row
- **WHEN** only Jasmine has an assignment in 2 and all six rows have assignments in 1
- **THEN** header 2 shows a dash and exposes a mixed state, while header 1 remains checked
- **WHEN** the taster activates the checkbox under 2
- **THEN** all six rows have exactly one assignment in each of 1 and 2
- **WHEN** the taster unchecks Lemon in 2
- **THEN** header 2 becomes mixed again and only the Lemon assignment in 2 is cleared

#### Scenario: Clear a column across range changes
- **WHEN** every row is assigned to 1 and 20 only, and the taster returns from 16–20 to 1–5 and activates the checked header 1
- **THEN** column 1 becomes unchecked, the 1–5 occupancy dot disappears, 16–20 remains marked and Confirm remains available
- **WHEN** the taster returns to 16–20 and presses the checked header 20
- **THEN** all rows remain, both the header and its cells are unchecked, the final dot disappears and the existing missing-assignment guidance returns with Confirm disabled

#### Scenario: Resume with prior assignments and remove a row
- **WHEN** Honey already belongs to 1 and 3, tracking resumes with only Lemon and Rose unassigned, and the taster checks Lemon in 1
- **THEN** header 1 is mixed based on Lemon and Rose alone
- **WHEN** the taster removes Rose
- **THEN** header 1 becomes checked, clearing it affects only Lemon, and selecting it again leaves Rose removed
- **WHEN** the taster confirms and reloads
- **THEN** Lemon belongs to 1, Honey retains both assignments and any recorded strengths, and Rose stays removed
- **AND** newly assigned occurrences start unrated and retained session strengths remain available when tracking is off

#### Scenario: Remove the final editable aroma
- **WHEN** the taster removes the last editable row after selecting a column
- **THEN** the instruction, column actions and range controls disappear together, the existing localized empty state appears and Cancel receives focus

#### Scenario: Discard staged column edits
- **WHEN** the taster fills or clears columns and changes ranges
- **THEN** the saved draft and current tasting infusion remain unchanged
- **WHEN** the taster uses Cancel, Escape or the backdrop
- **THEN** the previous tracking state and picks survive and reopening shows no discarded edits

#### Scenario: Operate the header by keyboard or touch
- **WHEN** the taster views the matrix in English, Ukrainian or Czech at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** five aligned targets of at least 44 × 44 CSS pixels remain reachable while rows scroll, with no horizontal scrolling or overlap
- **AND** each has one tab stop, a localized name identifying the infusion and column action, and a programmatic unchecked, mixed or checked state
- **WHEN** the taster clicks, taps or presses Space or Enter on a focused header
- **THEN** it performs exactly one column action, keeps keyboard focus visible on keyboard activation and preserves the displayed range
- **AND** changing the language relabels the control without changing the selections or the three-state result

### Requirement: Reversible toggle
Disabling tracking SHALL show each selected aroma once and retain hidden assignments in the local draft.

#### Scenario: Enable again
- **WHEN** Honey was assigned to 1 and 3, tracking was disabled, Raspberry added and the page reloaded
- **THEN** re-enabling restores Honey in both infusions and prompts for Raspberry only

#### Scenario: Deliberate removal
- **WHEN** a taster removes Honey entirely while tracking is off and then re-enables tracking
- **THEN** Honey stays removed

### Requirement: Infusion panel
The tracking toggle, number field and step buttons SHALL appear on the left in three columns and with selections otherwise. All layouts SHALL omit Edit infusions. Phones SHALL offer numbered shortcuts with access to the full tracking controls. In tracking mode each recorded infusion SHALL have a distinct group. Each heading SHALL show the localized infusion number and omit the pick count. The current group SHALL be identified by text and visual emphasis.

#### Scenario: Responsive tracking controls
- **WHEN** a taster tracks infusions at 1440 × 900 in English
- **THEN** Current infusion labels a row with minus, the editable number, and plus in that order above brewing on the left
- **AND** Selections on the right lets the taster switch between recorded groups without duplicating the tracking toggle, number field or step buttons
- **WHEN** translated labels or reduced width prevent that row from fitting in the full controls
- **THEN** the number and both stepping controls stay together and the translated label can wrap
- **AND** the assignment matrix scrolls inside its available area so infusion 20, Cancel and Confirm remain reachable without scrolling the document

#### Scenario: Tracking off
- **WHEN** a draft has tracking off
- **THEN** the toggle and a single unnumbered set of unique chips are available without numbered controls, group headings or the matrix action

#### Scenario: Track and compare
- **WHEN** the user records Lemon and Rose in 1, then Fresh and Lemon in 2
- **THEN** groups 1 and 2 appear in ascending order with two picks each, localized alphabetical order within each group and a current marker on 2
- **AND** the current number, wheel highlights and brewing context all refer to 2
- **WHEN** the user switches back to 1
- **THEN** the marker, highlights and brewing context follow 1 without changing either group’s picks

#### Scenario: Empty number and corrections
- **WHEN** a user moves to an empty infusion 20
- **THEN** the current number shows 20, no other group is marked current and the switch creates no recorded infusion
- **WHEN** the user corrects a pick by removing its old occurrence and selecting it on the wheel at the intended number
- **THEN** group contents, ordering, highlights and the current marker reflect the revised assignments, omitting empty recorded groups while allowing temporary guidance for the current number
- **AND** other occurrences of that choice remain intact

#### Scenario: Phone shortcuts
- **WHEN** a tracked phone draft has picks in 1 and 2 with 2 active
- **THEN** shortcuts for 1, 2 and 3 and an add action are reachable with 2 visibly and programmatically selected
- **AND** choosing 3 or advancing from 2 activates 3 without creating any assignment
- **AND** full controls provide tracking off, decrement, increment and direct entry of a valid number from 1 through 20, with no advance past 20

#### Scenario: Compact groups
- **WHEN** the current group changes on a phone
- **THEN** its chips or empty guidance are expanded and inactive groups initially show a collapsible heading with just the localized infusion number
- **WHEN** a user expands another group and removes a chip
- **THEN** only that occurrence is removed without changing the current number or its brewing context
- **AND** keyboard and touch users can reach all recorded groups, including gaps and number 20

### Requirement: Switch infusions from live Selections
During a tracked tasting, the background of each expanded, inactive group SHALL let the taster make that infusion current. Switching SHALL preserve all picks, intensities and brewing measurements. Chip removal, intensity markers and phone disclosures SHALL remain separate from switching.

#### Scenario: Select a group around or between chips
- **WHEN** infusion 2 is current and the taster clicks the desktop heading of infusion 1 or the space around or between its chips
- **THEN** the current label, group emphasis, infusion number, wheel highlights and brewing fields all follow infusion 1
- **AND** clicking the background of the current group has no effect

#### Scenario: Remove a pick from an inactive group
- **WHEN** infusion 2 is current and the taster clicks or taps the face, padding or cross of a chip in infusion 1
- **THEN** only that occurrence and its intensity are removed and infusion 2 stays current
- **WHEN** the taster clicks or taps an intensity marker in an inactive group
- **THEN** the picks, intensities and current infusion stay unchanged

#### Scenario: Inspect and select on a phone
- **WHEN** the taster taps an inactive group's heading on a phone
- **THEN** the group expands or collapses without changing the current infusion
- **WHEN** the taster taps the exposed background of the expanded group
- **THEN** that infusion becomes current

#### Scenario: Switch with the keyboard
- **WHEN** the taster tabs to an inactive group's switch action
- **THEN** the group has a visible focus indicator and the localized action name identifies the target infusion
- **WHEN** the taster presses Enter or Space
- **THEN** that infusion becomes current and keyboard focus stays on its group

### Requirement: Live choice chips
Live chips SHALL show the localized name against the resolved original wheel color with a centered trailing ×. The entire chip face SHALL remove only its own occurrence. An optional intensity indicator at the upper right SHALL be inert. The group heading supplies the infusion number without repeating it on every chip.

#### Scenario: Compact groups
- **WHEN** a taster views the two example groups at 1440 × 900
- **THEN** each bordered group places its heading above wrapping chips, with a tinted background and a visible current label on the active group
- **AND** short chip faces are 26 px high with a visible × for each removal action, with 6 px gaps in plain lists and room for the markers in rated lists
- **WHEN** a long translated choice exceeds the available row width
- **THEN** its full label wraps and its remove action remains reachable without covering adjacent targets

#### Scenario: Remove one occurrence
- **WHEN** Lemon is present in 1 and 2 with 2 current
- **THEN** each Lemon is a single keyboard and touch accessible button with a localized title and accessible name such as “Remove Lemon · Infusion 1”
- **WHEN** the taster clicks the Lemon label in 1
- **THEN** only group 1 loses a pick and Lemon remains highlighted in 2
- **AND** group 1 disappears if it is now empty

#### Scenario: Language switch
- **WHEN** a taster switches to Ukrainian with picks from all three rings
- **THEN** chip labels, removal titles, accessible names and infusion headings change language, chips wrap as needed and their identities and background colors remain unchanged

#### Scenario: Unnumbered choice
- **WHEN** tracking is off and the user selects Lemon
- **THEN** the chip has a localized title and accessible name such as “Remove Lemon” without an infusion number
- **WHEN** the user taps its padding or cross
- **THEN** Lemon disappears from the selection tray and its wheel highlight clears while other choices remain

### Requirement: Empty current infusion guidance
Tracking SHALL show a distinct temporary group for the current number when it has no picks. Only recorded assignments SHALL count as saved groups.

#### Scenario: First and skipped infusions
- **WHEN** a taster enables tracking with no picks
- **THEN** infusion 1 shows current emphasis and localized guidance to tap a flavor on the wheel
- **AND** Save remains disabled
- **WHEN** the taster selects an empty number 20
- **THEN** only 20 carries the empty placeholder and no intermediate numbered records are created

#### Scenario: Remove the final occurrence
- **WHEN** the last active pick is removed and a different infusion retains the same choice
- **THEN** the active group becomes the instructional placeholder, the other occurrence remains and the active wheel highlight clears
- **AND** the submitted tasting excludes the empty number and its local measurements
- **WHEN** a new pick is made in that number
- **THEN** the placeholder is replaced by the recorded group in numeric order

#### Scenario: Correct assignments
- **WHEN** the taster corrects a selection leaving the current number empty
- **THEN** recorded groups omit empty numbers and a separate temporary prompt identifies the current number
- **AND** disabling tracking hides numbered headings and this prompt

### Requirement: Crowded selection tray
The workspace SHALL keep controls and wheel geometry stable while the selection tray grows, wraps and scrolls independently.

#### Scenario: Crowded reference
- **WHEN** a 1440 × 900 workspace has six groups with 4, 6, 8, 6, 4 and 3 picks respectively and number 3 is current
- **THEN** only group 3 carries the current label and celadon emphasis
- **AND** the last chip is reachable by scrolling the tray without moving the header, wheel, details panel or tracking controls
- **AND** selecting a number outside the visible region brings its heading into view

#### Scenario: Translation and overflow
- **WHEN** long labels wrap or a user changes language with many selections
- **THEN** localized infusion headings, chip labels, wheel colors and per-occurrence removal controls remain visible or reachable without horizontal document scrolling

### Requirement: Independent strength per aroma occurrence
An aroma SHALL have at most one optional intensity in each assigned infusion and a separate optional session value when tracking is off. Only an explicit intensity choice SHALL set a value. Removing a pick SHALL discard its corresponding strength.

#### Scenario: Repeat an aroma
- **WHEN** a taster records Lemon at 4 in infusion 1, then picks Lemon normally in infusion 2
- **THEN** the first chip shows 4 and the second has no digit
- **WHEN** the taster sets the second Lemon to 2, switches languages and opens the first group on a phone
- **THEN** the chips show 4 and 2 in their respective groups even if translated labels reorder
- **WHEN** the first occurrence is removed and later added again with a tap
- **THEN** it starts unrated, while the second retains 2

#### Scenario: Suspend and resume tracking
- **WHEN** a taster disables tracking with Lemon at 4 in infusion 1 and at 2 in infusion 2
- **THEN** one unnumbered Lemon shows its previous session value if recorded, otherwise it has no digit
- **WHEN** the taster sets the unnumbered Lemon to 3, enables tracking and disables it again
- **THEN** tracked view restores 4 and 2, and untracked view restores 3 without averaging or copying values
- **WHEN** the taster removes Lemon while tracking is off
- **THEN** all Lemon assignments and strengths disappear, including hidden ones

#### Scenario: Assign a previously unnumbered aroma
- **WHEN** Jasmine has a session strength of 5 and the taster tentatively assigns it to infusions 1 and 3
- **THEN** cancellation preserves the session selection and strength without applying assignments
- **WHEN** those assignments are confirmed
- **THEN** both new occurrences start unrated, the original session value is retained for untracked use and unrelated assignments and values survive
- **AND** an aroma explicitly discarded in the assignment dialog loses its values only on confirmation

#### Scenario: Remove the last occurrence
- **WHEN** the last tracked occurrence of an aroma is removed
- **THEN** no hidden session strength survives for that removed aroma
- **AND** an empty current group shows the normal guidance without a marker and creates no saved group
