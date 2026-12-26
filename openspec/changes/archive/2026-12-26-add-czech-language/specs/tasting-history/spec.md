# Spec Delta

## MODIFIED Requirements

### Requirement: Versioned choices in timeline results
The private timeline SHALL supply each result's distinct selected leaf IDs, labels in every configured language and resolved chip colors from that result's saved wheel. The page SHALL be renderable without fetching individual details or complete wheels.

#### Scenario: Change language after retirement
- **WHEN** a taster switches between English, Ukrainian and Czech with a retired leaf selected in the history filter
- **THEN** the selected ID stays fixed and both the option and saved card use their respective historical names in the selected language
- **AND** opening either the owner result or its public link preserves the saved names and intensities

#### Scenario: Catalog drift
- **WHEN** two records use the same ID before and after a rename, move or color change
- **THEN** each card displays the label and exact live chip background from its own version, even after retirement
- **AND** color resolution uses the leaf's own color, then its nearest colored ancestor through the root, then white

#### Scenario: Per-record isolation
- **WHEN** the owner filters by one historical choice
- **THEN** each matching result still includes every choice of that tasting, independently of the timeline's list of available filter options
- **AND** no picks from other records, trash or other owners are added to that result

#### Scenario: Mixed versions in the same list
- **WHEN** an owner has “Citron” and the later “Citronová kůra” under one ID on different saved versions
- **THEN** the Czech timeline supplies the original choice of each card with its matching `cs` field, all existing labels and its own resolved color
- **AND** the filter offers that ID once under the label on the newest wheel version containing that pick among the owner's active tastings
- **AND** the filter still finds both records after the leaf is retired and omits labels sourced only from other owners or trash

#### Scenario: Switch during filtering
- **WHEN** the owner changes to Czech while on a later page with an applied aroma criterion and a different tentative choice
- **THEN** labels, dates, removable filter names and options update while both IDs, local dates, page, order and visible result membership remain unchanged
- **AND** rendering these labels needs no extra wheel or detail request per tasting
