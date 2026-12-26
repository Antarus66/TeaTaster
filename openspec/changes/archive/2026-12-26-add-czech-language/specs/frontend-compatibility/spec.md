# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
