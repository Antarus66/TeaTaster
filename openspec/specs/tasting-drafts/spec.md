# tasting-drafts Specification

## Purpose

Local recovery, guest handoff and offline continuation.

## Requirements

### Requirement: Start and recovery
Start SHALL capture a unique local draft, the click timestamp and the current complete wheel. The browser SHALL autosave each edit locally and automatically resume the active draft on return.

#### Scenario: Refresh after a catalog update
- **WHEN** a guest picks an aroma and reopens the app after the catalog changes
- **THEN** the original time, version and picks return without a server tasting being created

#### Scenario: Explicit second start
- **WHEN** a user with an active draft requests another tasting
- **THEN** the app offers Resume or Discard and start new, replacing the draft only after explicit discard and successful initialization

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
- **WHEN** the owner signs out or another account uses the app
- **THEN** the application hides the draft until its owner signs back in

#### Scenario: Existing account draft
- **WHEN** a guest signs in to an account with a different local draft
- **THEN** the app requires a choice of which draft to keep before replacing either and makes both inaccessible to guests

#### Scenario: Failed sign-in
- **WHEN** authentication is cancelled
- **THEN** the guest can resume their draft

### Requirement: Start from a guest wheel choice
Activating a selectable flavor on guest home SHALL start one local tasting with that choice already selected. The start SHALL use the same draft ownership, current wheel validation, replacement and recovery rules as Start a degustation.

#### Scenario: Exploring before a start
- **WHEN** a guest loads home, inspects a hint, focuses a family, zooms or changes language
- **THEN** no draft is created or changed and the tasting clock has not started
- **WHEN** the guest uses Start a degustation with no existing draft
- **THEN** the workspace opens with a new empty draft timed from that action

#### Scenario: Direct first pick
- **WHEN** a guest without a draft clicks, taps or keyboard-activates a leaf in any of the three rings
- **THEN** the app captures the activation time and opens `/new-degustation` with that leaf highlighted and listed exactly once, with tracking off
- **AND** refreshing restores that start time, complete pinned wheel and pick without creating a server record

#### Scenario: Existing work
- **WHEN** a guest activates Lemon on home with an existing draft
- **THEN** dismissing the prompt preserves the draft and Resume opens it without applying Lemon
- **AND** only Discard and start new can replace it with a new draft timed from confirmation and containing Lemon once

#### Scenario: Preview becomes stale
- **WHEN** the catalog changes between preview and start
- **THEN** the selected identity is resolved on the current wheel by stable ID
- **AND** if the leaf has disappeared or the wheel cannot be loaded or validated, the guest sees a recovery action and any existing draft stays intact

#### Scenario: Local persistence fails
- **WHEN** the first pick cannot be written locally
- **THEN** the app reports the failure and offers recovery without silently overwriting stored work or starting a second tasting
