## ADDED Requirements

### Requirement: Website administration navigation
The protected wheel administration page SHALL retain the website's normal header, navigation drawer, brand link, language chooser, administrator profile menu and a direct Back to tastings link. Navigation MUST work on direct visits and MUST NOT depend on browser history, a supplied return URL or a management form submission.

#### Scenario: Return from the existing shortcut or a bookmark
- **WHEN** an administrator follows Administration from Profile or directly opens the same wheel management URL
- **THEN** the named wheel table is available with the normal website header and existing availability, ordering and default controls still reachable
- **AND** choosing the brand, Tastings in the drawer or Back to tastings returns to the website at `/` without a catalog write, fresh tasting or change to a pending draft
- **AND** a direct website return link remains usable while controls load or fail

#### Scenario: Use the normal account controls
- **WHEN** the administrator changes language, dismisses a menu or switches between the creation and management screens
- **THEN** the header remains usable and a language change preserves the current row, selections and unsaved name
- **WHEN** the session ends or the administrator loses access
- **THEN** private management data and writes are unavailable, stale responses cannot restore them and normal sign-out behavior is preserved

### Requirement: Create and edit by wheel name
Administration SHALL list each wheel once by name, with its own design and collection selectors, a selected preview and an explicit save. The New wheel action SHALL open a separate creation form with the same choices, a name field and a large preview. Compatible choices MUST remain reusable.

#### Scenario: Create from a selected example
- **WHEN** the administrator chooses New wheel
- **THEN** the creation form starts with the selected pairing and an empty wheel name, with the original wheel unchanged
- **AND** changing either selector updates the sample, collection details and applicable access, with an explanation if the assignment cannot be saved
- **WHEN** a valid creation is confirmed by the server
- **THEN** the table selects the new named wheel and shows the updated count
- **AND** cancelling before submission returns to the table without creating a wheel

#### Scenario: Work on more than one row
- **WHEN** an administrator changes a selector in one row and then edits a second row
- **THEN** each pending change stays with its own wheel, changed rows are identifiable and the preview and name field follow the active row
- **WHEN** the administrator saves or cancels
- **THEN** only the selected wheel is affected and other pending edits remain available
- **AND** the same design and collection remain selectable for other names even after saving

#### Scenario: Recover without claiming success
- **WHEN** a name is rejected, a selection is incompatible, a record is stale or a save is unconfirmed
- **THEN** the page identifies the affected wheel and problem, preserves safe edits for review and offers a way to recover the current values
- **AND** it prevents a second submission while a write is pending and never reports success based on a local preview

#### Scenario: Operate the editor at either size
- **WHEN** an administrator works in English, Ukrainian or Czech on desktop or phone
- **THEN** the desktop table has name, design and collection columns with a neighboring preview, and the phone layout places the preview above a scrollable list with the selectors grouped under each name
- **AND** creation places the large preview beside the fields on desktop and above them on a phone
- **AND** keyboard, pointer and touch users can reach every row and action with visible focus, wheel-specific accessible labels, announced errors and no horizontal page overflow
