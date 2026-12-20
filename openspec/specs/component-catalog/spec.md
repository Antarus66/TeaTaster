# component-catalog Specification

## Purpose

Enables contributors to discover, exercise and verify every shared visual component in isolation.

## Requirements

### Requirement: Complete production component catalog
Storybook SHALL provide navigable foundations, atoms, molecules, organisms, templates and page examples for the available production UI. Every public visual component SHALL have a discoverable story using the production implementation and theme.

#### Scenario: Inspect the design system
- **WHEN** a contributor opens the overview
- **THEN** they can inspect named interface colors, wheel swatches, typography, spacing, shapes, sizing, interaction states and component examples on one page
- **AND** they can open each component individually and inspect its supported variants

#### Scenario: New component
- **WHEN** a public visual component is introduced without a corresponding story
- **THEN** the catalog coverage check fails and names the missing component
- **AND** adding its discoverable production story resolves that failure

### Requirement: Reproducible states
The catalog SHALL expose applicable default, hover, keyboard focus, selected, disabled, loading, error, empty, populated and overflow examples with English and Ukrainian previews at phone and desktop sizes.

#### Scenario: Change preview context
- **WHEN** a reviewer switches from English at 1440 × 900 to Ukrainian at 390 × 844
- **THEN** the current example retains its fixture and displays the production localized labels and responsive layout

#### Scenario: Interactive examples
- **WHEN** a reviewer edits a field, removes a chip or opens and dismisses a menu
- **THEN** the story demonstrates the intended interaction and focus behavior with resettable local data
- **AND** it does not read or modify real accounts, drafts or saved results

### Requirement: Local and static availability
Contributors SHALL be able to run the catalog locally, build a standalone static copy and run interaction and accessibility checks with a documented failing exit status.

#### Scenario: Clean environment
- **WHEN** a contributor builds and serves the static output without an API, provider credentials or an existing session
- **THEN** examples, assets and controls load and the automated checks can identify the failing story and state
- **AND** the production site exposes no Storybook route
