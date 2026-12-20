# tasting-wheel Specification

## Purpose

Live highlights and read-only historical wheel exploration.

## Requirements

### Requirement: Live highlighting
The active wheel SHALL visually mark selected leaves for the current infusion or all selections when tracking is off.

#### Scenario: Pick and remove
- **WHEN** a leaf is selected and then removed through its chip
- **THEN** the corresponding highlight appears and disappears immediately

#### Scenario: Switch infusion
- **WHEN** a leaf was picked only in infusion 1 and the taster activates 2
- **THEN** the highlight clears until 1 is active again

### Requirement: Historical wheel
Saved sessions SHALL use the latest interactive renderer with the complete original hierarchy, names in both languages, order, colors and leaf set. Browsing a result SHALL be read-only.

#### Scenario: Redesign and catalog drift
- **WHEN** the renderer changes and an administrator subsequently renames, moves and retires nodes
- **THEN** the new renderer shows the original wheel including unpicked leaves and highlights the saved selections

#### Scenario: Explore history
- **WHEN** a viewer zooms, switches language or clicks a historical leaf
- **THEN** the viewer can inspect the wheel without changing the saved record or any active draft

### Requirement: Historical filtering
Tracked history SHALL offer All infusions by default and a filter for each recorded number. Untracked history SHALL show all picks without numbered filters.

#### Scenario: Shared aroma
- **WHEN** Honey occurs in 1 and 3 and Rose only in 3
- **THEN** All shows both, choosing 1 shows only Honey as selected and choosing 3 highlights both while keeping the full wheel visible

### Requirement: Saved tasting workspace
Saved tasting review SHALL show tea details, the complete read-only historical wheel and an infusion summary together, using the same visual hierarchy as live tasting.

#### Scenario: Wide review
- **WHEN** an owner opens a saved tasting at 1440 × 900
- **THEN** a 48 px header sits above two 270 px independently scrollable panels flanking an 840 px square wheel centered at (720, 474)
- **AND** the left panel shows name, available type, producer and year, localized local start date and time through seconds, optional accessible rating, multiline notes and brewing information
- **AND** long text and many groups leave the wheel fixed and zoom accessible

#### Scenario: Compact review
- **WHEN** the viewport narrows to 390 × 844 or 320 × 568
- **THEN** a collapsible details summary, fitted circular wheel and reachable review cards share the width without horizontal document scrolling
- **AND** rotation, panel expansion and language changes preserve the chosen filter and wheel view

### Requirement: Linked review summaries
A tracked review SHALL keep All infusions and each recorded infusion visible as selectable cards in ascending numeric order after the combined card. Selection SHALL drive both the wheel highlights and brewing panel.

#### Scenario: Combined view
- **WHEN** Lemon and Rose occurred in 1 and Lemon and Fresh in 3
- **THEN** All infusions starts selected with two infusions, three distinct chips and a note identifying Lemon as repeated in 1 and 3
- **AND** both numbered cards show two picks each, with Lemon in each and no card for 2
- **AND** brewing shows separate groups in order and the full wheel highlights all three choices

#### Scenario: Individual view
- **WHEN** the viewer selects infusion 3 by keyboard or touch
- **THEN** only that card has the pressed state and celadon emphasis, only Lemon and Fresh are highlighted and brewing identifies infusion 3
- **AND** other cards retain their counts, read-only chips and summaries and the record and local drafts stay unchanged
- **WHEN** the viewer returns to All infusions
- **THEN** the combined highlights and all brewing groups return

#### Scenario: Partial or missing measurements
- **WHEN** one group contains only temperature and duration and another contains no readings
- **THEN** both the panel and cards show available values with units and an explicit localized absence message for the empty group
- **AND** absent fields create no zeros or empty separators

#### Scenario: Choice identity and untracked results
- **WHEN** an untracked result includes different IDs with the same translated name
- **THEN** the viewer sees one unnumbered set, separate chips for both IDs and session measurements without numbered filters
- **AND** all three rings use their saved labels and colors, with no removal controls
