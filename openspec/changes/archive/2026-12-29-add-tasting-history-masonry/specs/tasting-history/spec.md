# Spec Delta

## ADDED Requirements

### Requirement: Square masonry in tasting history

The album SHALL place results in newest-first timeline order. Above 758 px of available results width, it SHALL use two equal columns separated by 16 px. Each card SHALL start at the next free position in the shorter column with 16 px between successive cards in that column. Ties SHALL favor the left. Cards SHALL be at least as tall as they are wide and grow to fit their contents. Reading and keyboard order SHALL follow the original timeline even when successive cards occupy the same column.

#### Scenario: Unequal neighbors
- **WHEN** an 880 px album starts with a 599 px tall card on the left and a 432 px square card on the right
- **THEN** the third card starts on the right 448 px below the album top
- **AND** the fourth starts on the left at 615 px, with the first card’s complete chips and footer visible

#### Scenario: Equal neighbors and repeated placement
- **WHEN** the two columns are level
- **THEN** the next card goes on the left and the following card goes on the right
- **WHEN** one column still has the lower occupied height after a card is added to it
- **THEN** the next card also goes in that column
- **AND** each tasting has one tab stop in chronological display order and opens its own saved tasting from anywhere on the card

#### Scenario: Resize or content change
- **WHEN** the album width, language, font metrics or visible results change
- **THEN** placement reflects the current card heights and visible results without overlap, truncation or duplicate cards
- **AND** the square profile stays at the upper right with chips flowing beside and below it
- **AND** pagination and subsequent content follow the taller column
- **AND** resizing alone preserves focus on the same tasting and does not reload its profile

#### Scenario: Single column and recovery
- **WHEN** the results area is 758 px wide or narrower
- **THEN** cards occupy one centered column at most 490 px wide in timeline order with 16 px gaps
- **AND** at 390 px viewport width short cards remain 358 px square and longer cards grow without horizontal scrolling
- **WHEN** results become empty or unavailable and later recover
- **THEN** the existing empty or error state has no leftover card space and the restored album starts at the top
