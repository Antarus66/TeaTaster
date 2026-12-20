# tasting-storage Specification

## Purpose

Authenticated explicit save and immutable observations.

## Requirements

### Requirement: Explicit save
Only an authenticated owner explicitly confirming Save SHALL create a tasting. One tasting represents one tea in one brewing session. Guests SHALL sign in before entering metadata.

#### Scenario: Guest cancels after login
- **WHEN** a guest presses Save, authenticates and closes the form
- **THEN** the account retains its local draft and history gains no record

#### Scenario: Select tea
- **WHEN** an owner saves with an existing active personal tea or creates a named tea of a predefined type inline
- **THEN** the session references that tea and successful confirmation clears the matching draft

#### Scenario: Missing data
- **WHEN** a request lacks a valid owned tea or inline tea details, or has no aromas
- **THEN** validation preserves the draft and creates no records

### Requirement: Versioned observations
A saved session SHALL use the original start time and only leaf identities available in its pinned version.

#### Scenario: Retired since start
- **WHEN** the owner saves an aroma retired after starting
- **THEN** the original leaf and version are accepted

#### Scenario: Foreign leaf
- **WHEN** a selected identifier belongs only to a later version or denotes a category
- **THEN** the entire save is rejected

### Requirement: Mode-specific parameters
Only the Save form SHALL collect optional temperature in °C, water volume in ml, tea weight in g and steeping duration in seconds, per recorded infusion when tracked or once per session otherwise. Notes and a 1–5 star rating SHALL be optional.

#### Scenario: Tracked save
- **WHEN** the taster assigns Honey to 1 and 5 and supplies separate temperatures
- **THEN** both occurrences and the corresponding temperatures are stored with no intermediate infusions

#### Scenario: Disabled at save
- **WHEN** the taster disables tracking after entering parameters and confirms Save
- **THEN** the result includes unique aromas and separate session parameters with no infusion numbers or hidden values

#### Scenario: Restore before saving
- **WHEN** the user re-enables tracking before confirming
- **THEN** prior infusion parameters return alongside the assignments

#### Scenario: Invalid input
- **WHEN** a tracked aroma has no assignment, an infusion falls outside 1–20 or a rating falls outside 1–5
- **THEN** the form reports errors and the server refuses the save

### Requirement: Atomic submission
A repeated submission of the same draft SHALL produce at most one tasting and at most one associated inline tea.

#### Scenario: Lost response
- **WHEN** the server commits but the browser receives no confirmation and retries the same save
- **THEN** the server returns the original result and the app clears only that draft

#### Scenario: Partial failure
- **WHEN** a write fails after inline tea creation
- **THEN** all writes roll back and the draft remains available

### Requirement: Metadata corrections
Owners SHALL be able to correct notes, rating and brewing values while the original timestamp, wheel, picks, tracking mode and assignments remain immutable.

#### Scenario: Rewrite attempt
- **WHEN** a client submits a new start time or different observations with an edit
- **THEN** the edit is rejected atomically
