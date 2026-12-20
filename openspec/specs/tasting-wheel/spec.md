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
