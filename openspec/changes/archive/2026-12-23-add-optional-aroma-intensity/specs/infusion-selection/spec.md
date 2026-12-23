# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
