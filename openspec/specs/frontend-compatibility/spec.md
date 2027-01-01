# frontend-compatibility Specification

## Purpose

Browser behavior and production build compatibility across framework upgrades.

## Requirements

### Requirement: Production navigation
The production application SHALL serve the home and tasting routes through direct loads and client navigation, with usable account controls.

#### Scenario: Guest starts tasting
- **WHEN** a guest follows Start from / and reloads /new-degustation
- **THEN** the wheel initializes once per mount and the sign-in action remains accessible

#### Scenario: Returning user
- **WHEN** a signed-in user opens the header
- **THEN** their profile and sign-out controls are available

### Requirement: Localized interaction
The application SHALL retain active selections when switching among English, Ukrainian and Czech or resizing the chart.

#### Scenario: Locale switch
- **WHEN** a taster picks a leaf and changes language
- **THEN** the wheel and chip show translated labels for the same selection and the chip can still be removed

#### Scenario: Small viewport
- **WHEN** the window narrows with multiple selected chips
- **THEN** the chart fits and the chip area scrolls within the viewport

#### Scenario: Preserve work across three languages
- **WHEN** a taster switches English → Czech → Ukrainian → English while editing or inspecting a tasting
- **THEN** the view, camera, selected IDs, infusion, trace, strengths, field values and tentative assignments survive each switch
- **AND** changing language alone creates no draft, submits no form, retries no save and changes no grant

### Requirement: Bilingual controls and language preference
The application SHALL translate interface copy, hints, validation, errors, actions and accessible names into English, Ukrainian and Czech on guest, account and public result screens. The selected language SHALL be stored in this browser when local storage is available.

#### Scenario: Returning visitor
- **WHEN** a visitor selects Czech, Ukrainian or English and reloads the page or opens another page in the same browser profile
- **THEN** the controls use the selected language, including after switching back to English

#### Scenario: Unavailable browser storage
- **WHEN** the preference is absent, invalid or unreadable
- **THEN** the interface defaults to English and still allows language changes on the current page

#### Scenario: Recognize and choose a language
- **WHEN** a visitor opens the header globe by keyboard, touch or pointer on a guest, member or public result page
- **THEN** a menu anchored below the globe offers English, Українська and Čeština in order with each name in its own language
- **AND** exactly one current row has a check mark and exposes its state to assistive technology
- **WHEN** the visitor uses the arrow keys and confirms Čeština with Enter
- **THEN** the menu closes, focus returns to the globe, its accessible name becomes “Změnit jazyk” and the document language is `cs`
- **AND** switching to Українська or English sets the document language to `uk` or `en` respectively

#### Scenario: Dismiss or switch with storage denied
- **WHEN** the user presses Escape or clicks outside the open menu
- **THEN** the current preference and work are unchanged and focus returns to the globe
- **WHEN** a user selects Czech but the browser refuses to save the preference
- **THEN** this page still switches to Czech and a later reload uses the last readable valid preference or English

### Requirement: Responsive page layout
Guest home, member history, the tasting workspace, My teas and their menus SHALL adapt to available space in English, Ukrainian and Czech. Desktop measurements apply to the 1440 × 900 CSS pixel reference at default zoom. Other sizes SHALL reflow without horizontal document scrolling, clipped actions or overlapping targets.

#### Scenario: Desktop header
- **WHEN** a user opens any of these pages at the reference size
- **THEN** a 48 px header places the menu button and brand at the left and the globe and account control at the right, with 16 px outer insets
- **AND** the header retains its bottom rule except when the tasting view tabs are present, in which case only the tab group has a baseline

#### Scenario: Reflow and zoom
- **WHEN** a user resizes between 320 and 1920 CSS pixels wide, rotates a device or zooms a 1440 × 900 browser window to 200%
- **THEN** the header controls, page content and open editors remain reachable by keyboard and touch, with visible focus and no loss of entered values or selections
- **AND** wide filter labels and the infusion matrix scroll within their own regions while surrounding content fits the viewport width

#### Scenario: Short viewport and on-screen keyboard
- **WHEN** an on-screen keyboard reduces the available height during entry
- **THEN** the active field and any associated error can be brought into view, and submit, cancel or retry actions remain reachable by scrolling the page or the active panel as appropriate

#### Scenario: Czech header and forms
- **WHEN** a visitor uses Czech at 1440 × 900, 390 × 844 or 320 × 568
- **THEN** the globe and each choice provide at least 44 × 44 CSS pixel targets and the entire menu fits within the viewport
- **AND** the three tasting tabs move together to a separate row when needed, leaving all actions and the active panel reachable

### Requirement: Guest home
The guest home at `/` SHALL introduce tasting with Shino as the largest of three sample wheels, numbered stages, a visible downward cue, Start tasting without an account and header sign-in. Only an established guest session SHALL see this introduction.

#### Scenario: First visit
- **WHEN** a guest opens home at 1440 × 900
- **THEN** the header, Wheel, 2D profile and 3D evolution steps, “Name what you taste.” heading, sample instructions, aroma controls, three complete drawings with captions, Start tasting, no-account hint and next-step cue fit together in the first viewport
- **AND** Citrus, Shino and Ripple pools appear from left to right. Their complete square artworks occupy 27%, 46% and 27% of their combined width, excluding gaps, within pixel rounding
- **AND** the same order and size relationship holds above 820 CSS pixels in Wheel, 2D profile and 3D evolution, including after resizing or moving between stages

#### Scenario: Returning guest
- **WHEN** a guest with an available draft opens home
- **THEN** Resume is available alongside Start and opens the unchanged draft
- **AND** sign-in opens the existing provider chooser without starting a tasting

#### Scenario: Narrow guest home
- **WHEN** the guest visits at 320 × 568, 390 × 844 or 768 × 1024 in English, Ukrainian or Czech
- **THEN** at widths up to and including 820 CSS pixels Shino is centered across the first row, with Citrus below on the left and Ripple pools below on the right, each about 42% of Shino’s artwork width
- **AND** all three stages preserve the arrangement, square artwork bounds and visible captions
- **AND** the localized steps, actions, sample controls and scroll direction stay clear without hover, overlapping targets or horizontal scrolling
- **AND** a short viewport allows vertical access to all content, including the legal footer

#### Scenario: Resolve a session
- **WHEN** the session is pending or unavailable
- **THEN** existing loading or recovery stays visible without a guest preview
- **WHEN** an authenticated member opens home
- **THEN** the member sees their history and existing actions without the guest introduction

### Requirement: Shared navigation drawer
Pages using the app header SHALL show a menu button and the configured home link on the left and language and account controls on the right. The menu SHALL open a full-height left drawer above a dimmed page.

#### Scenario: Member destinations
- **WHEN** a member opens the drawer on home
- **THEN** a leading X close action and the branded home link sit above exactly two destination rows, Tasting history with a history icon and My teas with a leaf icon
- **AND** the brand closes the drawer and follows the same home link as the navbar
- **AND** the destinations navigate to `/` and `/collection` respectively, closing the drawer and marking the current destination with a tinted rounded row and accessible current state
- **AND** the header has a hamburger icon and no duplicate My teas link, and the drawer omits Library, Trash, Account, Settings and the standalone Local drafts action

#### Scenario: Drawer size and overflow
- **WHEN** a member opens the drawer at 1440 × 900
- **THEN** it occupies the left 300 px from top to bottom and the rest of the page is dimmed
- **WHEN** the viewport narrows or becomes shorter than the contents
- **THEN** the drawer fits within the visible width and scrolls vertically as needed to reach Close, every destination and all four footer links without overlap or horizontal scrolling

#### Scenario: Guest and unresolved sessions
- **WHEN** a guest opens the drawer
- **THEN** Home, Start and Settings are available without private library destinations, Account or a standalone Local drafts action
- **AND** Settings opens `/settings` and closes the drawer without starting a tasting
- **WHEN** session lookup is pending or fails
- **THEN** private destinations, Settings and guest start actions stay unavailable until resolved, with Retry session on failure

#### Scenario: Compact legal footer
- **WHEN** a person opens the drawer with a member, guest or unresolved session
- **THEN** the last group contains Operator, Privacy, Terms of use and Cookies in that reading order, in two compact columns below a divider
- **AND** spare vertical space falls above this group so it sits at the bottom of the drawer clear of the device safe area
- **WHEN** a person follows a link
- **THEN** it opens the corresponding localized document and supports direct access via `/legal`, `/privacy`, `/terms` or `/cookies`
- **AND** closing the in-place reader restores focus to that link and preserves the drawer, underlying work and scroll position

#### Scenario: Keyboard and touch navigation
- **WHEN** a user opens the drawer over a filtered list or edited tasting
- **THEN** focus moves inside and the underlying page is inert
- **WHEN** the user presses Escape, activates Close or taps the backdrop
- **THEN** the drawer closes, focus returns to its trigger and the page retains its filters, scroll position and edits

### Requirement: Header account controls
The header SHALL retain the language chooser and offer guests Sign in or members a circular profile trigger with an anchored account popover.

#### Scenario: Open profile
- **WHEN** a member opens Profile
- **THEN** a compact popover below the right side of the header shows the avatar or fallback, account name, email only if supplied and the consecutive actions Account, Settings and Sign out in that order
- **AND** a divider separates the final full-width Sign out action
- **AND** no placeholder email or empty email line is shown
- **AND** the trigger shows a contrasting outline around the avatar for as long as the popover is open, including after focus moves to Sign out
- **AND** the trigger exposes its expanded state and the underlying page remains undimmed

#### Scenario: Navigate from Profile
- **WHEN** a member uses the keyboard or pointer to choose Account or Settings
- **THEN** the popover closes and the app opens `/account` or `/settings` respectively, keeping the session and local work
- **AND** reopening Profile identifies the current page visually and to assistive technology
- **AND** the identity block cannot be activated as a menu command and opening the menu never selects Sign out by default
- **WHEN** the member is an administrator
- **THEN** the existing Administration shortcut precedes Account and retains its destination
- **AND** other members and guests never receive that shortcut

#### Scenario: Profile placement
- **WHEN** the profile is open at 1440 × 900
- **THEN** the 248 px wide popover sits 4 px below the header and 16 px from the right edge, aligned with the avatar
- **WHEN** the viewport shrinks or the account name or supplied email is long
- **THEN** the popover stays within the visible area, wraps long text and allows vertical scrolling to Sign out if needed

#### Scenario: Close or sign out
- **WHEN** the member dismisses the popover with Escape or an outside click
- **THEN** it closes without changing the session or underlying page, clears its expanded state and removes the open outline
- **AND** Escape returns focus to the trigger with visible keyboard focus
- **WHEN** the member activates Sign out by pointer or keyboard
- **THEN** the session ends, home shows guest controls and account drafts and private results are hidden

#### Scenario: Bilingual controls
- **WHEN** the user changes language among English, Ukrainian and Czech on any redesigned page
- **THEN** page copy, hints, validation, actions, accessible names and menu states use the selected language without resetting the current work
- **AND** controls have visible keyboard focus and individually operable touch targets

### Requirement: Shared application presentation
Every browser application screen and overlay SHALL use the same design-system colors, typography, controls and interaction states, including public results, private details, Trash and failure paths.

#### Scenario: Common shell
- **WHEN** a signed-in user moves from history to My teas, a tasting, its review and Trash
- **THEN** the brand, headings, actions, links, fields, panels and status messages use the same visual roles throughout
- **AND** history and My teas share the centered 880 px desktop list treatment with responsive side margins and expose their archives in right drawers
- **AND** the guest entrance and full-width workspace retain their distinct proportions

#### Scenario: Overlay and recovery parity
- **WHEN** a user opens the language picker, account menu, sign-in chooser, draft conflict prompt, assignment matrix, privacy drawer or purge confirmation
- **THEN** the surface, controls, separators, errors and focus indicators follow the common theme
- **AND** keyboard dismissal returns focus to the invoking control when it remains available
- **AND** retry, cancel and destructive actions keep their existing effects and remain reachable on short screens

#### Scenario: Public and unavailable results
- **WHEN** a visitor opens a public link with a loading, available or unavailable result
- **THEN** the language selector, content, status and wheel have the same appearance as their private counterparts
- **AND** no member navigation or account controls appear

#### Scenario: Preserve the wheel
- **WHEN** a user compares a live selection with its saved history and review
- **THEN** flavor colors follow the corresponding version, all wheel labels use the shared wheel typeface and the guest preview and Full wheel stay entirely visible without magnification controls

#### Scenario: Consistent labels across wheel views
- **WHEN** a user views the guest, live, saved or public wheel at desktop or phone size in either supported language
- **THEN** all wheel labels use Source Sans 3, with uppercase families and subgroups at weight 400 and larger family names
- **AND** choices use weight 450 at rest, 525 on unselected hover and 700 when selected, preserving sizes, orientation and arc fitting
- **AND** changing language preserves choice IDs, selection emphasis, keyboard focus behavior and read-only restrictions

#### Scenario: Consistent projection lettering and responsive tabs
- **WHEN** a viewer changes from Full wheel to either projection on a live, saved or shared tasting
- **THEN** the complete outer ring retains the original label font, size in wheel units, spacing, fitting and sector order before the camera transform
- **AND** the top tabs remain available without displacing navigation, language selection or applicable account actions
- **WHEN** English or Ukrainian controls would collide in a single header row
- **THEN** the three tabs move together into their own top row, leaving the full wheel fitted and the active panel independently scrollable without horizontal document scrolling
- **AND** a language, size or orientation change retains the chosen view, stable aroma identity, filters and in-progress edits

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

### Requirement: Privacy drawer
The system SHALL present the owner’s sharing and local recovery controls in one responsive side drawer using shared design controls in English, Ukrainian and Czech.

#### Scenario: Owner manages privacy
- **WHEN** an owner opens Privacy on a saved result at desktop or phone width
- **THEN** the drawer shows status, note consent and either creation or copy and revoke controls above draft status, expiry, sign-out preference and applicable removal controls
- **AND** the owner can reach each action by keyboard and touch without horizontal scrolling

#### Scenario: Confirm or recover
- **WHEN** the owner requests revocation or draft removal
- **THEN** an inline confirmation describes the loss, cancellation preserves state and focus returns to an available control
- **AND** pending actions prevent duplicate submissions, failure offers accessible recovery without false success, and Escape closes the drawer and restores focus

#### Scenario: Draft without a saved result
- **WHEN** a user has local work but no saved result
- **THEN** the same draft controls are reachable without creating a remote record or exposing sharing controls, with sign-out preferences limited to members

### Requirement: Czech interface and formatting
The application SHALL present complete Czech copy, local dates, grammatically correct counts and Czech ordering wherever choices are alphabetized. It SHALL preserve the user's own text, tea type data, measurement values and the visitor's time zone.

#### Scenario: Read a tasting in Czech
- **WHEN** the user selects Čeština on home, account, tea collection, history, trash, tasting, private or public review, or an application error screen
- **THEN** applicable titles, loading, empty and error states, menu actions, prompts and accessible names use Czech without visible keys or unresolved placeholders
- **AND** the three Czech tabs identify the full aroma wheel, taste profile and 3D evolution of taste in that order, with accessible names matching the reviewed visible wording
- **AND** an entered name, producer, notes, tea type value and recorded measurements retain their meaning and values

#### Scenario: Counts, collation and time
- **WHEN** Czech counts describe 1, 2, 4, 5 or 21 infusions
- **THEN** the corresponding phrases are “1 nálev”, “2 nálevy”, “4 nálevy”, “5 nálevů” and “21 nálevů”
- **AND** alphabetical displays place “citron” before “čaj” and “hruška” before “chmel”, with a stable ID tie-break for identical labels
- **WHEN** a viewer opens a tasting near local midnight
- **THEN** the history date and review timestamp use Czech conventions for the same local day, with seconds only on review and unchanged date filter bounds

### Requirement: Czech language in a tea ceremony
The application SHALL use natural Czech appropriate to each stage of tea preparation and tasting, including prompts, visible labels, help, announcements and accessible names. The same concept SHALL retain its meaning across the flow with grammatical forms appropriate to each sentence.

#### Scenario: Prepare successive infusions
- **WHEN** the taster starts one tasting, records brewing values and moves from the first to the second infusion
- **THEN** the Czech wording distinguishes the whole tasting, the act of brewing and each numbered nálev
- **AND** the action to add an infusion does not suggest starting another tasting

#### Scenario: Describe a note and write notes
- **WHEN** a taster sets an aroma's intensity and writes personal notes
- **THEN** the intensity description expresses how clearly the sensory note is perceived and the notes field invites written observations
- **AND** the composed Czech announcements and removal actions remain natural with actual aroma names, counts and infusion numbers

### Requirement: Browser settings page
The application SHALL expose Local drafts directly on a separate Settings page at `/settings` for the resolved guest or member. It SHALL preserve draft ownership, recovery and erasure protections and keep sharing actions on saved results.

#### Scenario: Direct visit or return from a tasting
- **WHEN** a guest or member opens Settings directly, through a menu or on reload
- **THEN** the page identifies this browser and shows Local drafts with the current owner's status without requiring a second overlay, saved result or sign-in
- **AND** it explains shared-browser exposure and the 30-day inactivity limit without extending that limit
- **WHEN** the person returns to a resumable tasting
- **THEN** the same draft, pinned wheel, choices, infusions, tea and notes remain available without submitting or replacing anything
- **AND** a person with no draft can return Home without starting one

#### Scenario: Owner and preference
- **WHEN** a signed-in member changes the preference to clear local drafts on sign-out
- **THEN** the saved choice applies only to that member in this browser and takes effect only after successful sign-out
- **AND** the same preference appears in the saved result Privacy drawer alongside its existing sharing actions
- **WHEN** the owner changes or identity is unresolved
- **THEN** previous content, pending confirmations and late responses cannot reveal or alter another owner's draft or preference
- **AND** guests never see a sign-out preference or member controls

#### Scenario: Clear an eligible draft
- **WHEN** a person chooses Clear on their available local draft
- **THEN** an inline confirmation explains the loss and cancelling restores focus and leaves the draft unchanged
- **WHEN** the person confirms
- **THEN** duplicate operations are prevented, only that eligible draft is removed and focus moves to the empty state
- **AND** other owners' data and saved results remain intact

#### Scenario: Pending, empty and unavailable states
- **WHEN** a submission awaits acknowledgement
- **THEN** Settings explains its retention, offers no removal and preserves its exact locked retry payload even on sign-out
- **WHEN** no draft exists
- **THEN** Settings displays an empty state without removal controls
- **WHEN** a local read, preference update or removal fails
- **THEN** the page reports the failure and offers recovery without claiming success, discarding in-memory work or displaying an unverified empty state

#### Scenario: Small screens and offline work
- **WHEN** a person opens Settings from a loaded tasting after losing connectivity
- **THEN** local controls and the return to existing work remain usable without a server save
- **WHEN** Settings is viewed in English, Ukrainian or Czech on desktop or a narrow phone
- **THEN** the introduction and panel appear side by side where space allows and stack with the introduction first on phones
- **AND** every action remains reachable by keyboard and touch with visible focus and no horizontal page scrolling

### Requirement: Shared guest sample
The three designs SHALL depict the same fixed eight-infusion Yunnan Dian Hong example. Guests SHALL be able to change Dark honey, Malt and Cocoa together across all three designs without choosing a wheel or accessing private data.

#### Scenario: Try removing and restoring notes
- **WHEN** a guest first opens the sample
- **THEN** all three notes are selected, with accessible pressed states, text and corresponding aroma colors
- **WHEN** a guest toggles a note by keyboard, touch or pointer
- **THEN** the control visibly changes beyond color and all three views remove or restore that note wherever it originally occurred, preserving the other points and infusion order
- **AND** turning all three off leaves the other sample data intact and each control available

#### Scenario: Revisit the example
- **WHEN** a guest changes stage, language, viewport or scroll direction
- **THEN** the same sample choices remain in effect with localized labels
- **WHEN** the guest loads the page afresh
- **THEN** the original sample returns regardless of personal tasting history, default edition or premium access

#### Scenario: Illustration unavailable
- **WHEN** a drawing cannot load
- **THEN** accessible localized feedback takes its place without substituting Tea Room or blocking navigation, Start, Resume or sign-in

### Requirement: Guest scroll sequence
Ordinary vertical scrolling SHALL move the three drawings together from wheel to overhead 2D profile to 3D evolution. Further scrolling SHALL reveal the footer without changing camera angles. Guests SHALL also have keyboard and touch access to each stage.

#### Scenario: Discover and follow the sequence
- **WHEN** a visitor scrolls down from the wheels
- **THEN** the drawings stay aligned, transition through the same forms as the wheel chooser and settle into their distinctive 3D forms with the earliest infusion at the bottom and all eight infusions represented
- **AND** the current numbered step, heading, explanation and directional cue track the view, with a return cue in 3D

#### Scenario: Rotate one sample
- **WHEN** a guest drags one fully lifted model or focuses it and uses the arrow keys
- **THEN** only that model rotates, with the same sensitivity and tilt limits as tasting and review
- **AND** release holds the angle, hover leaves it unchanged and Home restores that model’s initial viewpoint
- **AND** scrolling upward retraces the profile and wheel stages

#### Scenario: Navigate directly
- **WHEN** a guest activates a numbered step or the directional cue
- **THEN** the page reaches the requested stage or next stop, with a visible focus indication and an accessible current step
- **AND** the last cue returns to the wheels with the sample choices preserved and native scrolling can continue to the footer

#### Scenario: Reduce motion
- **WHEN** a guest requests reduced motion before or during exploration
- **THEN** scrolling and direct navigation show discrete wheel, 2D and 3D poses without tweening, smooth jumps or automatic rotation
- **AND** the 3D cue offers a direct return to the wheels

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
