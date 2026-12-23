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
The component library SHALL distinguish removable live occurrences, informative history and review choices, and removable applied filters. Each removable chip SHALL be a single, content-sized removal button with a decorative trailing cross.

#### Scenario: Flavor sizes
- **WHEN** the same short choice is shown in live, review and history contexts
- **THEN** live and review use a 26 px face with 12 px text and history uses 22 px with 11.5 px text
- **AND** each displays the supplied wheel background, wraps long text and uses 6 px visual gaps between short chips
- **AND** only the live chip offers removal, named for its choice and infusion when tracked

#### Scenario: Applied filter
- **WHEN** a filter label is rendered
- **THEN** it shows criterion and value on one line in 13 px text with a celadon border and a named removal action
- **AND** activating removal reports only that criterion

#### Scenario: One target across the chip
- **WHEN** a user hovers over the label, padding or cross of a live choice or applied filter
- **THEN** the pointer cursor and hover border apply to the entire chip, with no separate cross highlight or movement
- **AND** the trailing cross stays vertically centered on the chip face, including when a flavor label wraps
- **WHEN** the user clicks or taps any of these areas
- **THEN** exactly one removal is requested for that chip, without submitting an enclosing form

#### Scenario: Keyboard and touch access
- **WHEN** a keyboard user tabs to a removable chip
- **THEN** the whole chip has one visible focus indicator and one tab stop, and its localized title and accessible name identify the removal action and target without announcing the cross
- **WHEN** the user presses Enter or Space
- **THEN** the chip requests the same removal exactly once
- **WHEN** adjacent chips are used on a touch screen
- **THEN** each touch target measures at least 44 by 44 CSS pixels without overlapping its neighbors

#### Scenario: Informative choices
- **WHEN** a user views saved history or review choices
- **THEN** those chips have no cross, removal action, removal title or independent tab stop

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

### Requirement: Independent ink landscapes
The design system SHALL offer a standalone, decorative landscape with at least the ten approved scenes. Consumers SHALL choose a scene by a stable name without supplying panel markup, tasting data or private styles.

#### Scenario: Render a named scene
- **WHEN** a caller renders any of hills, valley, sail, bridge, pagoda, bamboo, terraces, pine, village or plum outside a panel
- **THEN** the corresponding artwork scales proportionally across the available width with soft edges and the underlying paper showing through
- **AND** the same scene keeps its composition across redraws, language changes and reloads without external network access

#### Scenario: Decorative behavior
- **WHEN** an illustration is present, omitted or unavailable
- **THEN** it adds no announcement, tab stop, interactive target, broken image indicator or obstruction to nearby controls
- **AND** the content remains readable and operable without the illustration

### Requirement: Self-contained hanging scroll panel
The design system SHALL provide an opt-in hanging scroll that accepts a localized heading and arbitrary content, with optional controls, decoration and footer. A caller SHALL be able to place it as one unit without adding separate rollers, importing private styles or reproducing internal structure.

#### Scenario: Mount one panel independently
- **WHEN** a caller provides only a title and content in a bounded desktop region
- **THEN** the panel provides its own light paper, woven bands, shaded edges, stationary rollers and centered title with leaf divider
- **AND** omitted controls, artwork and footer leave no reserved rows
- **AND** an ordinary panel beside it retains its plain presentation

#### Scenario: Resize a scroll
- **WHEN** a caller switches to compact presentation
- **THEN** slim green rules frame the active paper and the rollers and woven bands are absent
- **AND** the caller can omit the decoration and keep the panel accessible by its localized name
- **AND** switching presentation preserves content, edits and keyboard access

### Requirement: Closing wash yields to content
When given a landscape, a hanging scroll SHALL place it in spare space below the content and above any footer. The decoration SHALL shrink independently in each panel without changing space available for controls or increasing scroll distance.

#### Scenario: Content grows and contracts
- **WHEN** two panels show different scenes and one fills with selections, expanded fields or errors
- **THEN** its painting recedes to zero if necessary while the other panel retains its own painting
- **AND** controls, errors, focus indicators, the last item and any footer remain reachable
- **AND** removing the painting from the crowded panel leaves its scroll extent unchanged
- **WHEN** the content becomes shorter again
- **THEN** the same scene returns without resetting form values or changing the active infusion

#### Scenario: Live tasting uses the shared panel
- **WHEN** a member uses the full tasting workspace with spare room in both panels
- **THEN** the mountains and sun sit above Save and the bird valley sits below the choices without a scene selector
- **AND** switching infusions, removing a flavor or opening validation preserves wheel geometry and the current responsive control arrangement
