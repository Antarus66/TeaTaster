## MODIFIED Requirements

### Requirement: Start and recovery
Start SHALL capture a unique local draft, the click timestamp and the current complete wheel. The browser SHALL autosave each edit locally and automatically resume the unexpired active draft on return.

#### Scenario: Refresh after a catalog update
- **WHEN** a guest picks an aroma and within 30 days reopens the app after the catalog changes
- **THEN** the original time, version and picks return without a server tasting being created

#### Scenario: Explicit second start
- **WHEN** a user with an active draft requests another tasting
- **THEN** the app offers Resume or Discard and start new, replacing the draft only after explicit discard and successful initialization

#### Scenario: Storage unavailable
- **WHEN** a local write fails
- **THEN** the app reports the failure and keeps the in-memory work available for retry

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

## ADDED Requirements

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
