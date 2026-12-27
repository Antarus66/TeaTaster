# Tasting wheel

## ADDED Requirements

### Requirement: Style-independent catalog
Every style SHALL render the complete Classic wheel version belonging to that tasting. Stable IDs, families, subgroup paths, ring membership, sibling order, localized names, measured profile angles and versioned colors MUST remain identical. The full wheel SHALL use the individual layout, typography, and selection treatment of its mockup. A different style MUST NOT require republishing the catalog, translating choices into a replacement vocabulary or changing historical data.

#### Scenario: Preserve the reference wheel
- **WHEN** the current reference fixture is displayed with each available style
- **THEN** all 120 aromas, 14 outer families, 12 subgroups, 10 taste and texture choices and 12 character choices remain available under their original IDs and paths
- **AND** the 18 entries under Sweets and three under Sea retain their respective profile spans and all original children
- **AND** the two English Lime choices retain distinct identities and paths in Fruits and Plants
- **AND** switching languages changes the displayed translations without moving a choice

#### Scenario: Preserve catalog edits and archived wheels
- **WHEN** an administrator adds, retires, moves or renames a choice, including a change to family size or nesting
- **THEN** new tastings use the updated hierarchy in every style and older records use the hierarchy of their own version
- **AND** each family fits its actual contents and no style assumes a fixed number of families or ten choices per family

#### Scenario: Preserve input and read-only review
- **WHEN** a taster changes style after selecting outer, taste and character choices and assigning different strengths by infusion
- **THEN** selections, highlights, strength markers, chip removal, keyboard and touch targeting and infusion assignments refer to the same IDs and values
- **AND** the style change alone creates no draft revision, submission, tasting update or data migration
- **WHEN** the owner changes style on an older saved result
- **THEN** the wheel remains read-only, retaining the same selected infusion, filtering and recorded labels and colors

#### Scenario: Selection follows the artwork
- **WHEN** a taster selects or removes a choice
- **THEN** Lotus highlights its petal row, Ink traces its curved lane and Mountain marks its fold and list entry with visible emphasis independent of color
- **AND** a family can be inspected on the fan without changing a selection and the same actions remain available to keyboard and touch users
