## ADDED Requirements

### Requirement: Shared compact data table
The design system SHALL provide a themed semantic Table reused by the plan-benefit matrix and grants list. It SHALL support a caption, column and row headings, compact density and accessible overflow. Domain filtering, pagination and mutations SHALL remain with the caller.

#### Scenario: Consistent compact presentation
- **WHEN** administration renders plan benefits or grants
- **THEN** both use the same Table with paper surfaces, themed rules and focus states
- **AND** cells, headers and captions use 8px vertical and 16px horizontal padding through shared tokens
- **AND** the matrix offers a checkbox at each supported feature and plan intersection

#### Scenario: Narrow viewport and keyboard access
- **WHEN** content exceeds phone width or region height
- **THEN** the table scrolls within a labeled focusable region without horizontal page overflow
- **AND** sticky matrix headings retain feature and plan context
- **AND** controls retain names, visible focus and usable pointer targets

#### Scenario: Explicit edits and permanent examples
- **WHEN** the administrator changes checkboxes, filters rows and discards or saves
- **THEN** filtering preserves edits, Discard restores saved values and Save reports its result
- **AND** deterministic production stories cover empty, loading, failure, stale-save and translated layouts on phone and desktop
