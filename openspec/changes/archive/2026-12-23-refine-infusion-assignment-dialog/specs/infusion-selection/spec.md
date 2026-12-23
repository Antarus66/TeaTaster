# Spec Delta

## MODIFIED Requirements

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
