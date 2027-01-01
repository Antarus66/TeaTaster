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
The catalog SHALL expose applicable default, hover, keyboard focus, selected, disabled, loading, error, empty, populated and overflow examples with English, Ukrainian and Czech previews at phone and desktop sizes.

#### Scenario: Change preview context
- **WHEN** a reviewer switches among English, Українська and Čeština at 1440 × 900 and 390 × 844
- **THEN** the current example retains its fixture and displays the production localized labels and responsive layout

#### Scenario: Interactive examples
- **WHEN** a reviewer edits a field, removes a chip or opens and dismisses a menu
- **THEN** the story demonstrates the intended interaction and focus behavior with resettable local data
- **AND** it does not read or modify real accounts, drafts or saved results

#### Scenario: Exercise the production picker
- **WHEN** a reviewer opens the globe in an application header or a public review example in the offline catalog
- **THEN** the production menu shows the three native names, keyboard focus and the selected check, and supports selection, dismissal and focus return
- **AND** the example can switch to Czech without writing the browser's real preference or reading application data

#### Scenario: Inspect representative Czech states
- **WHEN** a reviewer chooses Czech on the typography, guest, live tasting, assignment, profile, history, collection, privacy and private and shared review examples
- **THEN** the affected views show Czech controls and applicable labels at both sizes using local production components and deterministic fixtures
- **AND** available examples distinguish current and historical names, old draft recovery before and after translation, long labels, empty content, errors and unavailable public access

#### Scenario: Review Czech as a taster
- **WHEN** a Czech reviewer follows one tea through two infusions in the desktop and phone examples
- **THEN** the reviewer can compare both meanings of “Lime” on the wheel and as standalone chips, inspect an intensity phrase alongside the notes field and follow the same observations into review
- **AND** the examples expose the full Czech prompts, measurements, accessible names and announcements with populated values

### Requirement: Local and static availability
Contributors SHALL be able to run the catalog locally, build a standalone static copy and run interaction and accessibility checks with a documented failing exit status.

#### Scenario: Clean environment
- **WHEN** a contributor builds and serves the static output without an API, provider credentials or an existing session
- **THEN** examples, assets and controls load and the automated checks can identify the failing story and state
- **AND** the production site exposes no Storybook route

### Requirement: Landscape gallery and closing wash preview
The catalog SHALL expose the standalone landscape and reusable hanging scroll separately and together in a comparison across all three languages using production components, the shared theme and deterministic local data.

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
- **AND** the demonstration works in English, Ukrainian and Czech on desktop and phone without reading or changing application data

### Requirement: Permanent scroll finish examples
The catalog SHALL expose Woven, Rolled paper, Pale bamboo and Celadon silk on the production scroll component and demonstrate Celadon silk on both live Full wheel panels. The examples SHALL use the shared theme and deterministic local data in English, Ukrainian and Czech without depending on the temporary study.

#### Scenario: Compare finishes in isolation
- **WHEN** a reviewer selects a material with the appearance control and compares equal-sized scrolls with the same content and changes density, artwork visibility or compact presentation
- **THEN** the reviewer can distinguish the woven default from the flat sheet and selected rolls at full size and see the same roller-free green rules in compact mode
- **AND** the reviewer can edit a field, reach the final control by keyboard and see focus while overflowing either panel without moving its frame

#### Scenario: Inspect the complete tasting
- **WHEN** a reviewer opens the permanent live tasting example with two tracked infusions at 1440 × 900
- **THEN** the matched Celadon silk panels flank the full wheel with the Details form and the Selections groups visible
- **AND** the reviewer can switch infusion, remove a choice and inspect empty, crowded, validation, guest and pending examples with the same finish
- **WHEN** the reviewer opens the example at 390 × 844 and switches between Details and Selections
- **THEN** both compact states remain operable with no rollers and retain the same local draft

### Requirement: One reading pane for wheel designs
Storybook SHALL provide one catalog entry with one selectable row per wheel design in alphabetical order by canonical design name. The selected design SHALL expose its available views in Wheel, 2D, 3D order, with versions grouped under the appropriate view. Catalog order and visibility MUST be independent of account access, publication visibility in the picker and administrator sorting.

#### Scenario: Browse by design before view
- **WHEN** a contributor opens the catalog
- **THEN** the first design is selected, each row shows a thumbnail, name and status, and one large preview identifies the selected design
- **AND** versions, compositions, translations and views do not create extra rows
- **WHEN** the contributor opens 3D and selects a different design
- **THEN** the new design starts on its first available view and exposes only its own tabs, caption, original example and versions
- **AND** a wheel-only print has no 2D or 3D tab

#### Scenario: Search and filter without losing a selection
- **WHEN** a contributor combines a case-insensitive search for a design, source, story or version with a status filter
- **THEN** the count reports matching and total designs, and the pane shows the selected design if visible or the first match
- **AND** a matching version leads to its parent row without duplicating it
- **WHEN** the filters match nothing
- **THEN** the catalog announces zero matches, shows an empty message and hides the previous preview
- **AND** clearing the filters restores the last explicit selection unless the contributor chose a different design

#### Scenario: Use the reading pane in each supported language
- **WHEN** a contributor browses in English, Ukrainian or Czech on desktop
- **THEN** the list is on the left and the preview stays in view on the right while browsing
- **WHEN** the contributor browses on a phone
- **THEN** the preview appears above a scrollable list with search, count, filter and links reachable without horizontal page scrolling
- **AND** keyboard, pointer and touch lead to the same selection, with visible focus, announced selection and localized control names on both layouts

### Requirement: Preserved wheel examples and artwork
The catalog SHALL expose current editions, trials, studies and archived artwork without a live service or account. It MUST preserve each original view, named variant, source example and archive print through changes of status, composition or renderer. Standard examples SHALL use the original stock pairings with reproducible local data. The library MUST stay organized by design when administrators create, rename or reassign wheels.

#### Scenario: Compare current editions with earlier examples
- **WHEN** Ink currents, Ripple pools and Mountain fan become published wheels
- **THEN** each existing row becomes Published and keeps its original examples and variants reachable
- **AND** all nine initial standard designs provide Wheel, 2D and 3D examples, with Tea Room alone using `TeaRoom` and the other eight using the current 128 aromas of `TeaWheel`
- **AND** a reviewer can still open the earlier Lotus folio composition, the 144-aroma Minimalist and previous studies with their original data and artwork
- **AND** browsing never creates a draft or grants access to a wheel

#### Scenario: Follow an original example from a standalone build
- **WHEN** a contributor opens a specific version or print in the standalone catalog
- **THEN** the intended story and view arguments or the original full print open locally, preserving the selected language where applicable
- **AND** the catalog retains the selected row and view
- **AND** an unavailable interactive preview leaves the list and original example reachable with an accessible indication of the problem

#### Scenario: Detect a missing or misdirected example
- **WHEN** a change drops an existing design, view, distinct story destination, variant or print, creates a duplicate row, or omits a supported design or approved example
- **THEN** the catalog check fails and identifies the affected design and destination
- **AND** adding another design or a different destination cannot mask the loss

### Requirement: Named wheel administration examples
Storybook SHALL provide a permanent Pages/Administration/Named wheels example of the production editing table, creation form and website header using deterministic local data. These examples MUST remain separate from the design library and work without a live account, server or administrator data.

#### Scenario: Exercise repeated assignments
- **WHEN** a reviewer opens the administration example
- **THEN** eleven names use nine designs and two collections, including Ink currents, Morning ink and Evening ink with the same design and collection
- **AND** the reviewer can create more named wheels using that pair and change the name, design or collection of one row independently
- **AND** the design library still shows one row per design, ordered by name with its views grouped together

#### Scenario: Inspect management states and navigation
- **WHEN** a contributor checks the shared controls and both screens in English, Ukrainian and Czech on desktop and phone
- **THEN** the stories cover focus, touch, scroll, isolated pending edits, save, cancel, loading, empty data, incompatible choices, duplicate names, stale edits, lost responses and denied access
- **AND** the production header and return link demonstrate navigation with local actions and leave any pending tasting untouched
- **AND** standalone interaction tests verify that neither navigation nor a simulated save writes to a real catalog

### Requirement: Reproducible showcase tasting
The catalog SHALL offer the standard Yunnan Dian Hong session through the production read-only review on Shino and Cloudy Mountains. The same record MUST remain available locally and in a static build for repeatable screenshots without an account or service connection.

#### Scenario: Find the same record in two designs
- **WHEN** a reviewer searches the wheel catalog for Dian Hong on desktop or phone
- **THEN** Shino and Cloudy Mountains each offer Honey and malt under Wheel, 2D and 3D
- **AND** each link opens the requested drawing and view in the selected locale with the same observations and brewing history
- **AND** the demonstration uses existing themed controls, translated notes and the name Yunnan Dian Hong

#### Scenario: Compare pours and follow malt
- **WHEN** the reviewer inspects pours 3, 4 and 5 in order
- **THEN** dark honey reaches 5 in pour 3, malt reaches 5 in pour 4 and cocoa powder reaches 4 in pour 5
- **WHEN** the reviewer traces malt in Shino's 3D view
- **THEN** all eight numbered observations form seven consecutive connections
- **AND** clearing the trace restores all 38 observations without changing the tasting
- **AND** the last infusion remains reachable at phone width without page-wide horizontal scrolling

#### Scenario: Preserve independent studies
- **WHEN** the showcase replaces its temporary reference
- **THEN** permanent links open the selected tasting and existing historical, sparse, dense, missing-strength and landscape studies retain their original data

#### Scenario: Compare current interactive previews
- **WHEN** a reviewer compares interactive current TeaWheel projections in the reading pane
- **THEN** their localized captions describe eight infusions and their unfiltered profiles use all 38 observations
- **AND** a drawing change preserves the tasting while applying that drawing's existing presentation

