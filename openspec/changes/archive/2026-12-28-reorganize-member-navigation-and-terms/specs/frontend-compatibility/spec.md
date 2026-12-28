# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
