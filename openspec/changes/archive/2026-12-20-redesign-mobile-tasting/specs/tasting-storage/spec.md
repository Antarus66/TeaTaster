# Spec Delta

## MODIFIED Requirements

### Requirement: Explicit save
Only an authenticated owner explicitly activating Save tasting SHALL create a tasting. One tasting represents one tea in one brewing session. Guests SHALL sign in before entering metadata.

#### Scenario: Guest cancels after login
- **WHEN** a guest signs in from Tasting details, resolves any draft conflict and leaves without saving
- **THEN** the account retains its local draft and history gains no record

#### Scenario: Select tea
- **WHEN** an owner saves with an existing active personal tea or creates a named tea of a predefined type inline
- **THEN** the session references that tea and successful confirmation clears the matching draft

#### Scenario: Missing data
- **WHEN** a request lacks a valid owned tea or inline tea details, or has no aromas
- **THEN** validation preserves the draft and creates no records

#### Scenario: Guest details
- **WHEN** a guest opens the tasting workspace
- **THEN** Tasting details offers sign-in and explains local draft retention without collecting private metadata
- **AND** the guest can pick, track and resume after cancelling sign-in
- **WHEN** sign-in succeeds
- **THEN** the chosen account draft appears with the inline form and no automatic submission

#### Scenario: Save from the workspace
- **WHEN** a member edits details before or after selecting flavors
- **THEN** the draft updates locally with the wheel available and the form provides a single Save tasting footer and a reminder that work stays on this device until saved
- **AND** no Save dialog or second confirmation is required and saving is unavailable without picks
- **WHEN** a valid save receives a matching receipt
- **THEN** only that draft is cleared and the owner returns to history

#### Scenario: Phone action while Details is collapsed
- **WHEN** a signed-in taster views picks at 390 × 844
- **THEN** a full-width 44 px Save tasting action and short local-draft notice remain visible below the selection region
- **AND** expanding Details uses the same form state and single submission action
- **WHEN** the user submits with missing tea or invalid measurements
- **THEN** Details opens to the relevant field and infusion with an associated error and retained edits
- **AND** a valid submission sends the draft once even if the device rotates

#### Scenario: Pending phone save
- **WHEN** an unconfirmed submission is resumed on a phone
- **THEN** the save status and explicit retry are reachable, duplicate in-flight submissions and edits are blocked and retry uses the original payload
- **AND** resizing or toggling Details never triggers a retry

#### Scenario: Guest footer
- **WHEN** a signed-out user views picks with Details collapsed
- **THEN** the footer offers sign-in and local retention guidance without a save or metadata entry path
