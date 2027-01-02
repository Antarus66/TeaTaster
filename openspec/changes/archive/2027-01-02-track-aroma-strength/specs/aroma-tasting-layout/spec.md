# Spec Delta

## MODIFIED Requirements

### Requirement: Compact live tasting details
The live member form SHALL group tea, rating and notes above the wide layout's infusion controls and present each brewing measurement as an editable value beside its localized label and unit. Compact sizing SHALL retain visible focus, errors and usable touch targets.

#### Scenario: Desktop entry
- **WHEN** a member uses a fine pointer at 1440 × 900
- **THEN** New tea shares the Tea label row, the full-width select and numeric fields have 28 px faces with 12 px text, rating stars sit beside their label and resizable Notes starts at 48 px
- **AND** 8 px form gaps separate fields
- **AND** a rule separates Notes from tracking and a second rule separates tracking from Brewing
- **AND** the brewing heading reflects the current infusion when tracked
- **AND** temperature, water, tea weight and duration appear in that order with right-aligned underlined values, 6 px row gaps and a reachable Save footer

#### Scenario: Touch and translation
- **WHEN** the user opens Details on a phone or operates a touch screen in English or Ukrainian
- **THEN** brewing values retain their aligned column with outlined inputs and interactive targets of at least 44 × 44 CSS pixels remain separate
- **AND** the user can scroll to the final field, see errors, return to selections and retain edits

#### Scenario: Inline creation and validation
- **WHEN** a taster expands New tea, cancels it or tries to save without a required tea
- **THEN** the inline fields, cancellation action and relevant validation messages remain reachable without obscuring the tea choice or displacing the wheel

#### Scenario: Balanced divider in wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 781 CSS pixels high
- **THEN** the Notes rule has 18 CSS pixels of space above and below it, measured between Notes and the Track strength row
- **AND** the Save tasting footer has no top divider, retains its button and draft guidance, and stays anchored when the content fits

#### Scenario: Short wide member details
- **WHEN** a member uses a viewport at least 1121 CSS pixels wide and 491 through 780 CSS pixels high
- **THEN** the Save tasting footer has no top divider and the tracking row keeps its compact 6 CSS pixels of padding below the Notes rule
- **AND** the member can reach all measurements and Save without moving the wheel

### Requirement: Optional intensity on the live aroma wheel

Editable Full wheel SHALL show a localized Track strength checkbox above Track infusions for guests and members. The checkbox SHALL control how eligible aromas open the intensity slider. Each pick SHALL support an optional intensity for its current infusion or untracked session. The tea rating SHALL remain independent.

#### Scenario: Default and placement
- **WHEN** a guest or member opens an editable draft
- **THEN** Track strength starts checked
- **AND** the same control appears above Track infusions on desktop and before the infusion shortcuts on phone
- **AND** the checkbox has a localized accessible name and visible focus
- **WHEN** a member uses the wide Details layout
- **THEN** Track strength appears directly above Track infusions between the Notes and Brewing rules
- **WHEN** the taster opens the full infusion controls on phone
- **THEN** Track strength remains above Track infusions

#### Scenario: Switch activation mode
- **WHEN** the taster switches Track strength
- **THEN** the app closes any open slider
- **AND** the current group, picks, strengths and Track infusions state keep their values
- **AND** the setting stays in effect across views, wheel editions and infusions in the open draft
- **WHEN** the taster reloads the app or opens another draft
- **THEN** Track strength starts checked again

#### Scenario: Ordinary selection stays fast
- **GIVEN** Track strength has a check mark
- **WHEN** a taster clicks, taps, presses Enter or presses Space on an eligible aroma in Full wheel
- **THEN** the aroma joins the current selection immediately if absent
- **AND** one slider opens near that aroma and receives focus
- **AND** an unset intensity previews level 4 while the chip stays plain
- **AND** Selections omits the hold instruction

#### Scenario: Reopen a pick
- **GIVEN** Track strength has a check mark
- **WHEN** a taster activates an aroma that is already selected in the current group
- **THEN** the slider opens with its recorded intensity or the preview at level 4
- **AND** the pick stays selected
- **WHEN** the taster activates another eligible aroma while the slider is open
- **THEN** the same activation selects that aroma if absent and moves the editor to it

#### Scenario: Choose in a single gesture
- **WHEN** the taster taps a level from 1 through 5 or drags the slider thumb to it and releases
- **THEN** that level appears in the chip of the active occurrence and the slider closes

#### Scenario: Choose after releasing the hold
- **GIVEN** Track strength has a check mark
- **WHEN** the taster holds the primary pointer on an eligible aroma and releases in place
- **THEN** the release activates that aroma once and the slider opens
- **AND** the slider uses the same value as for an ordinary tap

#### Scenario: Toggle picks with Track strength clear
- **GIVEN** the taster clears Track strength
- **WHEN** the taster clicks, taps, presses Enter or presses Space on an eligible aroma
- **THEN** the aroma toggles in the active group and the slider stays closed
- **AND** Selections shows a localized hold hint above the list of picks
- **AND** scrolling the list keeps the hint visible
- **WHEN** the taster checks Track strength again
- **THEN** the hold hint disappears and one activation opens the slider again

#### Scenario: Open on a long press with Track strength clear
- **GIVEN** Track strength is clear
- **WHEN** the taster holds the primary pointer on an eligible aroma for 350 milliseconds
- **THEN** one slider opens near that aroma and receives focus
- **AND** the slider shows the recorded intensity or previews level 4
- **AND** the current pick stays as it was until the taster commits a level
- **WHEN** the taster releases the pointer on the aroma without choosing a level
- **THEN** the slider stays open and the release does not toggle the pick
- **WHEN** the taster selects a level from 1 through 5
- **THEN** the app selects the aroma if necessary and records the level for the active group

#### Scenario: Reset using zero
- **WHEN** the taster selects level 0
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
- **AND** a pick just added with Track strength checked stays selected
- **AND** canceling a long press editor with Track strength clear leaves the pick as it was
- **AND** Escape returns focus to the aroma
- **WHEN** the taster switches infusion, draft or view, or the pending state or viewport differs with the slider open
- **THEN** the slider closes and each occurrence keeps its last committed intensity

#### Scenario: Scope and layout
- **WHEN** a taster activates a category or an ineligible taste, texture or character
- **THEN** the existing action runs with the intensity editor closed
- **WHEN** a viewer uses the guest home wheel, a wheel locked for pending save or a saved or public wheel
- **THEN** the editor stays unavailable
- **WHEN** the editor opens near an edge at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** the editor fits the viewport in English, Ukrainian and Czech
- **AND** the wheel stays in place and supports native zoom without document scrolling
