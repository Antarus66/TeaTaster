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

### Requirement: Landscape gallery and closing wash preview
The catalog SHALL expose the standalone landscape and reusable hanging scroll separately and together in a bilingual comparison using production components, the shared theme and deterministic local data.

#### Scenario: Browse the ten views
- **WHEN** a reviewer opens the gallery on desktop or phone
- **THEN** the ten approved landscapes appear as labeled choices, starting with A single sail selected in the Spring Mist example
- **WHEN** the reviewer chooses a different scene by keyboard, pointer or touch
- **THEN** the selected state, localized scene name and painting update together while the content and density stay the same
- **AND** phone users can move to the previous or next scene in either direction across the ends of the list

#### Scenario: Compare two and six infusions
- **WHEN** the reviewer expands the example from two infusion groups to six
- **THEN** the closing wash disappears in the crowded example, the frame stays in place and the final chip remains reachable by scrolling
- **WHEN** the reviewer returns to two groups
- **THEN** the chosen scene reappears below them in the spare space
- **AND** the demonstration works in English and Ukrainian on desktop and phone without reading or changing application data
