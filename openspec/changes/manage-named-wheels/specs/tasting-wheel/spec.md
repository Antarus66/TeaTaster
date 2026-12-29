## MODIFIED Requirements

### Requirement: Style-independent catalog
Wheel selection SHALL support distinct compositions. A drawing for a given edition MUST preserve its complete stable identities, hierarchy, ring membership, order, localized names, measured angles and versioned colors.

#### Scenario: Preserve the reference wheel
- **WHEN** a taster resumes a draft or opens a result pinned to the original expanded Tea Room or Lotus folio publication
- **THEN** all 120 outer aromas, 10 taste and texture choices, 12 character choices and their recorded strengths and assignments remain available under the same identities
- **AND** the two meanings of Lime remain distinct
- **AND** refreshing the menu, restoring a session or changing a default never upgrades the pinned publication

#### Scenario: Choose current Lotus folio
- **WHEN** an eligible taster explicitly chooses the standard Lotus folio edition assigned to `TeaWheel`
- **THEN** its full wheel, 2D profile and 3D evolution use the same 136 outer aromas from `TeaWheel` with the Lotus artwork
- **AND** taste and texture or character choices exclusive to `TeaRoom` cannot be submitted on that publication
- **AND** after saving, the owner and an authorized public viewer see the correct artwork and recorded choices without an additional private field in the public wheel

#### Scenario: Switch between designs using TeaWheel
- **WHEN** an eligible taster switches from Shino to Citrus and then to current Lotus folio on the same composition revision
- **THEN** every selected ID, tracked or untracked strength and infusion assignment survives, without a removal notice
- **AND** the artwork and localized design captions follow the selected wheel while its shared membership and order stay the same

#### Scenario: Cross a composition boundary deliberately
- **GIVEN** a draft on Tea Room or historical Lotus folio has a shared aroma in two infusions, a reference-only choice and an inner ring choice
- **WHEN** the taster explicitly switches to a current `TeaWheel` edition
- **THEN** matching IDs keep their assignments and strengths, the existing notice lists only the lost choices and affected infusions, and immediate undo restores the exact source publication and observations
- **AND** a switch back to Tea Room where available uses the same identity and undo rules
- **AND** failed requests, stale responses and pending retries leave the pinned draft intact

#### Scenario: Preserve catalog edits and archived wheels
- **WHEN** new families or choices are published
- **THEN** their new edition reflects those changes while earlier versions retain all of their content
- **AND** each drawing fits the actual family sizes

#### Scenario: Preserve input and read-only review
- **WHEN** a taster changes an editable draft after selecting choices with different strengths per infusion
- **THEN** all surviving choices retain their identities, assignments, highlights and strengths
- **AND** the draft advances without submitting a tasting
- **WHEN** the owner inspects an older result
- **THEN** the original wheel remains read-only with its recorded labels, colors and filtering

#### Scenario: Selection follows the artwork
- **WHEN** a taster selects or removes a choice
- **THEN** Lotus highlights its petal row, Ink traces its curved lane and Mountain marks its fold and list entry with visible emphasis independent of color
- **AND** a family can be inspected on the fan without changing a selection and the same actions remain available to keyboard and touch users

#### Scenario: Switch names without changing the drawing
- **GIVEN** two different named wheels have identical designs, artwork versions and composition revisions
- **WHEN** an eligible taster chooses the second wheel
- **THEN** the draft advances to that exact publication, shows its own name and keeps all picks, intensities and assignments without a removal notice
- **AND** matching artwork or choice IDs alone cannot satisfy the switch if the server returns another publication

#### Scenario: Keep a draft across an administrative edit
- **GIVEN** a draft is pinned to a named wheel and an administrator changes its design or collection
- **WHEN** the taster resumes the draft, refreshes the menu or switches views
- **THEN** the draft keeps its original publication, rendering and measurements
- **WHEN** the taster explicitly chooses a newly published version of the same wheel
- **THEN** the selected version supplies the drawing and collection in all three views
- **AND** a collection change reconciles stable choice IDs and retains the removal notice and immediate undo for lost choices, even if the drawing is unchanged
- **AND** undo restores the exact former version and observations, including any earlier inner-ring choices
- **AND** an unavailable or mismatched publication cannot replace a draft or its pending request
