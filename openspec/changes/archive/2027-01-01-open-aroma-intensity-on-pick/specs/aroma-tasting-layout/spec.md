# Spec Delta

## MODIFIED Requirements

### Requirement: Optional intensity on the live aroma wheel

In editable Full wheel, guests and members SHALL open the compact intensity slider with one activation of any eligible aroma. Each pick SHALL support an optional intensity for its current infusion or untracked session. The tea rating SHALL remain independent.

#### Scenario: Ordinary selection stays fast
- **WHEN** a taster clicks, taps, presses Enter or presses Space on an eligible aroma in Full wheel
- **THEN** the aroma joins the current selection immediately if absent
- **AND** one slider opens near that aroma and receives focus
- **AND** an unset intensity previews level 4 while the chip stays plain
- **AND** Selections omits the hold instruction

#### Scenario: Reopen a pick
- **WHEN** a taster activates an aroma that is already selected in the current group
- **THEN** the slider opens with its recorded intensity or the preview at level 4
- **AND** the pick stays selected
- **WHEN** the taster activates another eligible aroma while the slider is open
- **THEN** the same activation selects that aroma if absent and moves the editor to it

#### Scenario: Choose in a single gesture
- **WHEN** the taster taps a level from 1 through 5 or drags the slider thumb to it and releases
- **THEN** that level appears in the chip of the active occurrence and the slider closes

#### Scenario: Choose after releasing the hold
- **WHEN** the taster holds the primary pointer on an eligible aroma and releases in place
- **THEN** the release activates that aroma once and the slider opens
- **AND** the slider uses the same value as for an ordinary tap

#### Scenario: Reset using zero
- **WHEN** the taster confirms level 0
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
- **AND** a pick just added by activation stays selected
- **AND** Escape returns focus to the aroma
- **WHEN** the taster switches infusion, draft or view, or the pending state or viewport differs with the slider open
- **THEN** the slider closes and each occurrence keeps its last committed intensity

#### Scenario: Scope and layout
- **WHEN** a taster activates a category or an ineligible taste, texture or character
- **THEN** the existing action runs with the intensity editor closed
- **WHEN** a viewer uses the guest home wheel, a wheel locked for pending save or a saved or public wheel
- **THEN** the editor stays unavailable
- **WHEN** the editor opens near an edge at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** the editor fits the viewport in English and Ukrainian
- **AND** the wheel stays in place and supports native zoom without document scrolling
