# tasting-drafts Specification

## Purpose

Local recovery, guest handoff and offline continuation.

## Requirements

### Requirement: Start and recovery
Start SHALL capture a unique local draft, the click timestamp and the current complete wheel. The browser SHALL autosave each edit locally and automatically resume the unexpired active draft on return. Before a new tasting replaces an active draft, the app SHALL obtain explicit confirmation through the shared `PaperDialog`.

#### Scenario: Refresh after a catalog update
- **WHEN** a guest picks an aroma in a live tasting and within 30 days reopens the app after the catalog changes
- **THEN** the original time, version and picks return without a server tasting being created

#### Scenario: Explicit second start
- **WHEN** a user with an active draft chooses Start or Taste again
- **THEN** the shared paper dialog asks “Continue the current tasting?” in the selected language
- **AND** the primary Resume action precedes the destructive Discard and start new action in the visual and keyboard order
- **AND** the two actions stay separate and wrap as needed on narrow screens

#### Scenario: Keep the current tasting
- **WHEN** the user dismisses the prompt with Close, Escape or the backdrop
- **THEN** the app stays on the current page and preserves the draft
- **WHEN** the user reopens the prompt and chooses Resume
- **THEN** the app opens the unchanged draft without applying the requested tea or any sample choices

#### Scenario: Replace the current tasting
- **WHEN** the user chooses Discard and start new
- **THEN** the app replaces the draft only after successfully initializing the new tasting
- **AND** if initialization fails, the app reports the failure and keeps the original draft available

#### Scenario: Inspect the replacement prompt in Storybook
- **WHEN** a contributor opens the Desktop or Ukrainian Phone example under Pages / Live tasting / Continue tasting
- **THEN** the production dialog shows the localized heading and both actions with initial focus on Close

#### Scenario: Storage unavailable
- **WHEN** a local write fails
- **THEN** the app reports the failure and keeps the in-memory work available for retry

### Requirement: Offline continuation
A loaded tasting SHALL remain editable after losing connectivity.

#### Scenario: Offline selection
- **WHEN** the network disconnects during a tasting
- **THEN** the user can navigate the full pinned wheel, pick and remove aromas and retain edits locally

#### Scenario: Offline save
- **WHEN** the taster requests a database save while disconnected
- **THEN** the draft remains recoverable and the app explains that saving requires a connection

### Requirement: Ownership transfer
The application SHALL expose at most one active draft per user in the browser and bind a guest draft to the account on successful sign-in, even if Save is cancelled.

#### Scenario: User signs out
- **WHEN** the owner signs out with clearing disabled or another account uses the app
- **THEN** the application hides the draft until its owner signs back in, subject to expiry

#### Scenario: Existing account draft
- **WHEN** a guest signs in to an account with a different local draft
- **THEN** the app requires a choice of which draft to keep before replacing either and makes both inaccessible to guests

#### Scenario: Failed sign-in
- **WHEN** authentication is cancelled
- **THEN** the guest can resume their draft

### Requirement: Recover optional aroma intensity
Each committed strength change SHALL persist with its corresponding pick in the local draft. Recovery SHALL preserve the draft's pinned wheel, active and hidden values, ownership and existing error handling. Older drafts SHALL open with their picks intact and any absent intensity unset.

#### Scenario: Offline observation and recovery
- **WHEN** a guest with a loaded wheel goes offline, records Lemon in infusions 1 and 2 at different strengths, disables tracking, sets an independent unnumbered strength and later resumes
- **THEN** the session value returns and enabling tracking restores both numbered strengths, even after a catalog change
- **WHEN** the guest resets the slider to 0 and resumes after the edit has been persisted
- **THEN** the aroma remains selected without that strength, no zero strength is stored and other occurrences keep theirs

#### Scenario: Storage failure and concurrent edits
- **WHEN** local persistence fails while an intensity is being assigned to a new pick
- **THEN** the pick and value remain available together in memory with the existing recovery action
- **AND** a stale tab cannot overwrite a newer draft revision with its own strength change

#### Scenario: Transfer and replacement
- **WHEN** the user signs in and keeps a guest draft over an existing account draft
- **THEN** the retained draft carries exactly its own strengths into the account and they are hidden after sign-out
- **WHEN** the user starts a fresh tasting or chooses Taste again
- **THEN** the new draft contains no previous strengths

#### Scenario: Pending save and older drafts
- **WHEN** a pre-intensity draft is recovered
- **THEN** its selected aromas remain usable without any inferred value or forced prompt
- **WHEN** an unconfirmed submission with or without strengths is resumed
- **THEN** edits stay locked and retry resends exactly the original payload, including any strength values and original omissions

### Requirement: Local draft lifetime and erasure
The browser SHALL expire ordinary guest and account drafts after 30 days without persisted edits. It SHALL explain shared-browser exposure, offer confirmed manual removal and let each member opt into clearing their own drafts on successful sign-out on this browser.

#### Scenario: Expiry boundary
- **WHEN** a draft is opened offline just before 30 days since creation or its last saved local edit
- **THEN** it remains recoverable and reading it does not extend its lifetime
- **WHEN** local recovery next runs at or beyond 30 days
- **THEN** it removes the expired draft before offering Resume and stale tabs cannot recreate it
- **AND** legacy drafts without an edit time receive one full recovery window starting at migration

#### Scenario: Clear current work
- **WHEN** a user cancels manual removal
- **THEN** the draft is unchanged
- **WHEN** the user confirms removal or successfully signs out with clearing enabled
- **THEN** only that user's eligible local work disappears, leaving other owners and saved tastings intact

#### Scenario: Failed operations
- **WHEN** sign-out fails
- **THEN** no automatic removal occurs
- **WHEN** local deletion fails
- **THEN** the app reports incomplete cleanup and offers retry without exposing signed-out content or reporting successful erasure

#### Scenario: Unresolved submission
- **WHEN** cleanup would remove a submission awaiting acknowledgement
- **THEN** it preserves the exact locked retry payload for its owner and explains the exception without exposing notes to another user

### Requirement: Czech recovery of a pinned draft
The browser SHALL resolve every selected language against the draft's original wheel, including Czech for drafts that predate Czech support. It SHALL offer recovery only for absent languages and preserve all stored names. Recovering translations SHALL leave draft ownership, identity, lifetime, write revision, original wheel, observations and any pending submission unchanged.

#### Scenario: Resume an older draft online
- **WHEN** a taster resumes a bilingual draft and its exact version is reachable
- **THEN** the browser obtains the reviewed Czech names for that version, verifies the match and displays them when Czech is selected
- **AND** a later rename, retirement or reordered current wheel has no effect on that draft
- **AND** a late response for a replaced draft or different owner cannot change the active tasting

#### Scenario: Continue after disconnection
- **WHEN** a loaded tasting has its Czech labels from Start or from a successful lookup and the connection is lost
- **THEN** Czech labels remain available while selecting, removing and assigning aromas or switching among the three languages
- **AND** where browser storage permits, the matching labels remain available on subsequent recovery of the draft

#### Scenario: First recovery without a matching translation
- **WHEN** an older loaded draft has no matching Czech labels and the historical wheel cannot be reached or fails identity checks
- **THEN** the Czech interface keeps the saved English wheel labels usable temporarily, explains the situation in Czech and allows retry for the same version
- **AND** the app never substitutes the latest wheel or a different version's names
- **WHEN** a matching lookup succeeds after reconnection
- **THEN** the labels update together without losing new edits or requiring a restart

#### Scenario: Pending submission
- **WHEN** a taster changes language or receives a translation while a save is awaiting acknowledgement
- **THEN** the original retry payload remains locked and unchanged and no automatic submission occurs

### Requirement: Switch an editable wheel
A taster SHALL be able to change the wheel before save even after picking flavors. A successful switch MUST reconcile all selections and strengths by stable aroma identity and persist the replacement edition with the draft.

#### Scenario: Partial overlap
- **WHEN** an editable draft switches to a wheel that lacks some selected aromas
- **THEN** only missing selections and their strengths disappear across all infusions, even when a retained aroma has moved families
- **AND** the taster sees the affected names and infusions with immediate undo, without a confirmation step or email
- **AND** undo restores the previous wheel and observations before another edit or save
- **AND** the tea, start time, draft identity, notes and brewing information remain intact

#### Scenario: Recovery and failure
- **WHEN** the target cannot be obtained or the source draft changes while waiting
- **THEN** the failed or stale switch does not overwrite the draft
- **WHEN** the taster resumes after a successful switch
- **THEN** the selected version and compatible observations return even after a default change
- **AND** pending retries keep their original payload and new submissions reject unavailable premium versions

### Requirement: Explicit start from guest home
Guests SHALL start a tasting from home only through a Start action. Sample interactions MUST remain independent of draft storage, timing, access, wheel selection and replacement.

#### Scenario: Start after exploring
- **WHEN** a guest without a draft activates Start after changing the sample
- **THEN** the app opens `/new-degustation` with one empty local draft, tracking off, timed from Start, on the validated current published default even if it changed after home loaded

#### Scenario: Initialization or persistence fails
- **WHEN** the current wheel cannot be loaded or validated, or a local write fails
- **THEN** the guest sees recovery actions without silently losing stored work, substituting sample data or starting a second tasting

### Requirement: Start from a guest wheel choice
A guest's first wheel choice SHALL belong to the live tasting opened by Start. A sample wheel choice SHALL never create, prefill or replace a draft.

#### Scenario: Exploring before a start
- **WHEN** a guest with or without a draft changes the sample, scrolls, uses the step controls or touches the artwork
- **THEN** no tasting starts, no replacement prompt appears and no draft is read for sample content, created or changed by the interaction

#### Scenario: Direct first pick
- **WHEN** a guest selects the first aroma in the workspace after Start
- **THEN** the app records it once and restores it on refresh with the pinned wheel and original start time without creating a server tasting

#### Scenario: Existing work
- **WHEN** a guest starts with an active draft and dismisses the prompt or chooses Resume
- **THEN** the original draft and time remain unchanged without any sample picks
- **WHEN** they confirm Discard and start new
- **THEN** successful initialization replaces it with an empty draft timed from confirmation

#### Scenario: Preview becomes stale
- **WHEN** the default wheel changes while the guest explores a sample
- **THEN** Start validates the current published default and opens an empty draft on that wheel
- **AND** if validation fails, the guest can retry and any existing draft stays intact

#### Scenario: Local persistence fails
- **WHEN** the browser cannot save the first pick in the live tasting
- **THEN** the app reports the failure and offers recovery without silently overwriting stored work or starting a second tasting
