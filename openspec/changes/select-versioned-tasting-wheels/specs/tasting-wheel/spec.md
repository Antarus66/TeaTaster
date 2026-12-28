## MODIFIED Requirements

### Requirement: Historical wheel
Saved sessions SHALL use their pinned artwork version with the complete original hierarchy, original English and Ukrainian names plus the Czech names reviewed for that exact version, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer resizes the window, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

#### Scenario: Consistent Czech names
- **WHEN** a viewer selects Čeština on a historical result whose categories, leaves and colors changed later
- **THEN** the wheel, chips, accessible descriptions, profile table, trace selector and 3D labels use the historical Czech names for the same IDs
- **AND** the viewer can inspect unselected and retired choices without editing the saved tasting or substituting the current catalog

#### Scenario: Access ends
- **WHEN** the owner reopens a saved premium tasting after losing access, a default changes or the gallery is disabled
- **THEN** the owner can still inspect the original wheel, profile and tower without reselecting it or gaining a new entitlement
- **AND** older records without a stored style keep their original tree using T room

### Requirement: Style-independent catalog
Wheel selection SHALL support distinct compositions. A drawing for a given edition MUST preserve its complete stable identities, hierarchy, ring membership, order, localized names, measured angles and versioned colors.

#### Scenario: Preserve the reference wheel
- **WHEN** a taster switches between the original T room and Lotus folio editions
- **THEN** all 120 outer aromas, 10 taste and texture choices, 12 character choices and their recorded strengths and assignments remain available under the same identities
- **AND** the two meanings of Lime remain distinct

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
