# atomic-components Specification

## Purpose

Provides reusable visual elements and interaction patterns for the bilingual Tea Taster interface.

## Requirements

### Requirement: Independent component composition
Consumers SHALL be able to compose typography, surfaces, links, actions, icons, avatars, inputs and status feedback into labeled fields, ratings, steppers, groups, records, menus and panels without page-specific styling or a live account.

#### Scenario: Consistent controls
- **WHEN** a consumer renders a primary, secondary, quiet or icon action in a panel and a dialog
- **THEN** each variant retains its theme, accessible name, focus indicator and disabled behavior in both locations
- **AND** a disabled action cannot invoke its callback and a non-submit action never submits an enclosing form

#### Scenario: Compact touch layout
- **WHEN** a user operates compact buttons, fields, rating stars or chip removal controls
- **THEN** standard 32 px control faces have independently operable targets of at least 44 by 44 CSS pixels
- **AND** adjacent targets do not overlap and dense controls can reflow for touch

#### Scenario: Labeled input and rating
- **WHEN** an input is invalid
- **THEN** the control exposes its label, invalid state and associated message below the field
- **WHEN** a keyboard user chooses the fourth rating star and chooses it again
- **THEN** the control announces four of five and then unrated without submitting

### Requirement: Flavor and filter variants
The component library SHALL distinguish removable live occurrences, informative history and review choices, and removable applied filters.

#### Scenario: Flavor sizes
- **WHEN** the same short choice is shown in live, review and history contexts
- **THEN** live and review use a 26 px face with 12 px text and history uses 22 px with 11.5 px text
- **AND** each displays the supplied wheel background, wraps long text and uses 6 px visual gaps between short chips
- **AND** only the live chip offers removal, named for its choice and infusion when tracked

#### Scenario: Applied filter
- **WHEN** a filter label is rendered
- **THEN** it shows criterion and value on one line in 13 px text with a celadon border and a named removal control
- **AND** activating removal reports only that criterion

### Requirement: Controlled composition
Compound controls SHALL present values supplied by their consumer and report user intent separately from persistence.

#### Scenario: Two independent groups
- **WHEN** two groups show the same flavor and a user removes it from the second
- **THEN** the event identifies the second group and flavor and leaves the first group's presentation intact
- **AND** a read-only group exposes no mutation action

### Requirement: Icon-only actions
The interface SHALL provide compact centered icons with localized accessible names, visible focus, disabled states and independent touch targets of at least 44 by 44 CSS pixels.

#### Scenario: Discover and operate an action
- **WHEN** a user hovers over or keyboard-focuses an icon action
- **THEN** a localized tooltip explains its purpose and the accessible name includes the record name for row actions
- **AND** the icon is centered with no permanent text label or redundant spoken glyph
- **WHEN** an action is disabled
- **THEN** activating it causes no change
