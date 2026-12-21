# Spec Delta

## MODIFIED Requirements

### Requirement: Localized interaction
The application SHALL retain active selections when switching between English and Ukrainian or resizing the chart.

#### Scenario: Locale switch
- **WHEN** a taster picks a leaf and changes language
- **THEN** the wheel and chip show translated labels for the same selection and the chip can still be removed

#### Scenario: Small viewport
- **WHEN** the window narrows with multiple selected chips
- **THEN** the chart fits and the chip area scrolls within the viewport

### Requirement: Shared navigation drawer
Pages using the app header SHALL show a menu button and Tea Taster home link on the left and language and account controls on the right. The menu SHALL open a full-height left drawer above a dimmed page.

#### Scenario: Member destinations
- **WHEN** a member opens the drawer on home
- **THEN** a leading X close action and a Tea Taster home link sit above exactly two destination rows, Tasting history with a history icon and My teas with a leaf icon
- **AND** the brand closes the drawer and follows the same home link as the navbar
- **AND** the destinations navigate to `/` and `/collection` respectively, closing the drawer and marking the current destination with a tinted rounded row and accessible current state
- **AND** the header has a hamburger icon and no duplicate My teas link, and the drawer omits Library and Trash

#### Scenario: Drawer size and overflow
- **WHEN** a member opens the drawer at 1440 × 900
- **THEN** it occupies the left 300 px from top to bottom and the rest of the page is dimmed
- **WHEN** the viewport narrows or becomes shorter than the contents
- **THEN** the drawer fits within the visible width and scrolls vertically as needed to reach Close and every destination

#### Scenario: Guest and unresolved sessions
- **WHEN** a guest opens the drawer
- **THEN** Home and Start are available without private library destinations
- **WHEN** session lookup is pending or fails
- **THEN** private destinations and guest start actions stay unavailable until resolved, with Retry session on failure

#### Scenario: Keyboard and touch navigation
- **WHEN** a user opens the drawer over a filtered list or edited tasting
- **THEN** focus moves inside and the underlying page is inert
- **WHEN** the user presses Escape, activates Close or taps the backdrop
- **THEN** the drawer closes, focus returns to its trigger and the page retains its filters, scroll position and edits

### Requirement: Shared application presentation
Every browser application screen and overlay SHALL use the same design-system colors, typography, controls and interaction states, including public results, private details, Trash and failure paths.

#### Scenario: Common shell
- **WHEN** a signed-in user moves from history to My teas, a tasting, its review and Trash
- **THEN** the brand, headings, actions, links, fields, panels and status messages use the same visual roles throughout
- **AND** history and My teas share the centered 880 px desktop list treatment with responsive side margins and expose their archives in right drawers
- **AND** the guest entrance and full-width workspace retain their distinct proportions

#### Scenario: Overlay and recovery parity
- **WHEN** a user opens the language picker, account menu, sign-in chooser, draft conflict prompt, assignment matrix, share dialog or purge confirmation
- **THEN** the surface, controls, separators, errors and focus indicators follow the common theme
- **AND** keyboard dismissal returns focus to the invoking control when it remains available
- **AND** retry, cancel and destructive actions keep their existing effects and remain reachable on short screens

#### Scenario: Public and unavailable results
- **WHEN** a visitor opens a public link with a loading, available or unavailable result
- **THEN** the language selector, content, status and wheel have the same appearance as their private counterparts
- **AND** no member navigation or account controls appear

#### Scenario: Preserve the wheel
- **WHEN** a user compares a live selection with its saved history and review
- **THEN** flavor colors follow the corresponding version, original wheel lettering remains intact and the entire wheel stays visible without magnification controls

### Requirement: Ukrainian infusion terminology
The Ukrainian interface SHALL use «настій» and its grammatical forms consistently in live tasting, review, editing, sharing, onboarding, errors and accessible names. Catalog labels and user-authored text SHALL retain their saved values.

#### Scenario: Ukrainian workspace
- **WHEN** a user switches a tracked draft to Ukrainian
- **THEN** the panel uses «Настої та вибір», «Відстежувати настої», «Поточний настій» and «Редагувати настої»
- **AND** the current group identifies «Настій 2» and «поточний» for number 2, with brewing headed «Заварювання · настій 2»
- **AND** the phone summary without a tea reads «Деталі · Оберіть чай» and the footer includes «Зберегти дегустацію» and «Чернетка лишається на цьому пристрої.»

#### Scenario: Count forms
- **WHEN** a group has 1, 2, 5, 11, 21 or 22 choices
- **THEN** it displays respectively «1 вибір», «2 вибори», «5 виборів», «11 виборів», «21 вибір» or «22 вибори»
- **AND** an empty current group uses a localized no-picks phrase and guidance

#### Scenario: Accessible review and editing
- **WHEN** the user inspects review filters, picker actions, chip removal, phone expansion and measurement errors in Ukrainian
- **THEN** names and messages describe the relevant action, number or value in Ukrainian, including «Усі настої» for the combined review
- **AND** local dates use Ukrainian formatting with seconds on review and no clock on history cards

#### Scenario: Retain context
- **WHEN** a user switches languages during an edit or filtered review
- **THEN** selected IDs, stored names, input values, active group, applied filters, tentative filter edits and current page remain intact where applicable
- **AND** English can be restored without a reload or unintended submission

## ADDED Requirements

### Requirement: List archive drawers
Each member list SHALL provide the same circular fixed bottom-right bin opening a labeled right-side drawer for that list, including when the active list is empty. Opening it SHALL leave all records unchanged.

#### Scenario: Reach and dismiss
- **WHEN** a member uses a list on desktop or a narrow phone
- **THEN** the last record and its actions can scroll clear of the bin, and the open drawer fits the viewport with independent scrolling
- **AND** focus stays inside the drawer while the background is inert
- **WHEN** the user closes with X, Escape or the backdrop
- **THEN** focus returns to the bin and the current list, filters, scroll position and unsaved edits are preserved

#### Scenario: Private data and failures
- **WHEN** an archive request fails
- **THEN** the drawer offers retry and distinguishes failure from loading or an empty archive
- **WHEN** the owner signs out or changes accounts
- **THEN** previous archive contents disappear and late responses cannot reveal them
