# Spec Delta

## ADDED Requirements

### Requirement: Optional intensity on the live aroma wheel
Guests and members SHALL be able to set intensity directly on an outer aroma in an editable tasting. A single ordinary activation SHALL remain an immediate selection toggle. Choosing strength SHALL be optional for every aroma and SHALL leave the tea rating independent.

#### Scenario: Ordinary selection stays fast
- **WHEN** a taster taps, clicks, presses Enter or presses Space on an unselected aroma
- **THEN** the aroma is selected immediately with no slider, prompt, default strength, extra mode or additional step to save
- **AND** one short localized hint in Selections explains holding an aroma to set intensity
- **WHEN** a taster activates a selected aroma normally
- **THEN** only that occurrence is removed, even if it had an intensity

#### Scenario: Choose in a single gesture
- **WHEN** a taster holds the primary pointer on an outer aroma for 350 ms
- **THEN** a compact slider opens next to the press for the original aroma without toggling it
- **WHEN** the pointer travels across neighboring sectors and releases on the slider at 4
- **THEN** the original aroma is selected at 4 in one edit, its chip shows 4 and its wheel highlight remains active
- **AND** the slider closes without a second toggle or a change to any adjacent aroma

#### Scenario: Choose after releasing the hold
- **WHEN** the taster holds a selected aroma and releases in place
- **THEN** the slider stays open with its thumb at the recorded strength or tentatively at 4 if unset
- **AND** opening or dismissing it never inserts a strength, displays a badge or adds a pick
- **WHEN** the taster taps a position or drags the thumb and releases at a level from 1 to 5
- **THEN** that level replaces the previous value once and the aroma stays selected

#### Scenario: Reset using zero
- **WHEN** the taster moves the slider to 0 for an aroma previously rated 3
- **THEN** the aroma remains selected, its chip becomes plain and other occurrences retain their values
- **WHEN** a taster selects 0 for an unselected aroma
- **THEN** the action creates neither a pick nor a strength

#### Scenario: Keyboard entry
- **WHEN** an editable outer aroma has keyboard focus and the taster presses an unmodified digit 1 through 5
- **THEN** the aroma is selected at that level, focus remains usable and holding a key does not repeat the action
- **WHEN** the taster presses 0 on the focused aroma
- **THEN** its current strength clears without changing selection
- **AND** entering digits in other controls leaves the wheel untouched

#### Scenario: Cancel safely
- **WHEN** the taster dismisses the slider with Escape or an outside press, drags away and releases outside the slider, or the gesture is cancelled
- **THEN** no tentative intensity or pick is committed and no trailing click toggles the original choice
- **AND** changing infusion, draft, pending state or viewport during a gesture cannot apply it to a different occurrence

#### Scenario: Scope and layout
- **WHEN** the wheel is on guest home, locked for a pending save or shown in saved or public review
- **THEN** no intensity editor is available and the original interaction for that context remains intact
- **WHEN** a taster uses a category, taste, texture or character on a live wheel
- **THEN** no intensity slider opens and existing choice behavior is preserved
- **WHEN** a slider opens near a viewport edge in either language at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** the slider stays in view, the fitted wheel stays fixed, native zoom remains available and neither the hint nor the slider causes document scrolling
