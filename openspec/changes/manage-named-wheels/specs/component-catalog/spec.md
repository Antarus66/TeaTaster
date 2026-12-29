## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Preserved wheel examples and artwork
The catalog SHALL expose current editions, trials, studies and archived artwork without a live service or account. It MUST preserve each original view, named variant, source example and archive print through changes of status, composition or renderer. Standard examples SHALL use the original stock pairings with reproducible local data. The library MUST stay organized by design when administrators create, rename or reassign wheels.

#### Scenario: Compare current editions with earlier examples
- **WHEN** Ink currents, Ripple pools and Mountain fan become published wheels
- **THEN** each existing row becomes Published and keeps its original examples and variants reachable
- **AND** all nine initial standard designs provide Wheel, 2D and 3D examples, with Tea Room alone using `TeaRoom` and the other eight using the 136 aromas of `TeaWheel`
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
