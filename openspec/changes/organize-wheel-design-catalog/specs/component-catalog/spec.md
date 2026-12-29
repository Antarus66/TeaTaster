## ADDED Requirements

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
The catalog SHALL expose current editions, trials, studies and archived artwork without a live service or account. It MUST preserve each original view, named variant, source example and archive print through changes of status, composition or renderer. Current examples SHALL use the published design and its assigned composition with reproducible local data.

#### Scenario: Compare current editions with earlier examples
- **WHEN** Ink currents, Ripple pools and Mountain fan become published wheels
- **THEN** each existing row becomes Published and keeps its original examples and variants reachable
- **AND** all nine current designs provide Wheel, 2D and 3D examples, with Tea Room alone using `TeaRoom` and the other eight using the 136 aromas of `TeaWheel`
- **AND** a reviewer can still open the earlier Lotus folio composition, the 144-aroma Minimalist and previous studies with their original data and artwork
- **AND** browsing never creates a draft or grants access to a wheel

#### Scenario: Follow an original example from a standalone build
- **WHEN** a contributor opens a specific version or print in the standalone catalog
- **THEN** the intended story and view arguments or the original full print open locally, preserving the selected language where applicable
- **AND** the catalog retains the selected row and view
- **AND** an unavailable interactive preview leaves the list and original example reachable with an accessible indication of the problem

#### Scenario: Detect a missing or misdirected example
- **WHEN** a change drops an existing design, view, distinct story destination, variant or print, creates a duplicate row, or omits a current edition
- **THEN** the catalog check fails and identifies the affected design and destination
- **AND** adding another design or a different destination cannot mask the loss
