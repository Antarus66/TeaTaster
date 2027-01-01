# tasting-storage Specification

## Purpose

Authenticated explicit save and immutable observations.

## Requirements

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

### Requirement: Versioned observations
A saved session SHALL use the original start time and only leaf identities available in its pinned version.

#### Scenario: Retired since start
- **WHEN** the owner saves an aroma retired after starting
- **THEN** the original leaf and version are accepted

#### Scenario: Foreign leaf
- **WHEN** a selected identifier belongs only to a later version or denotes a category
- **THEN** the entire save is rejected

### Requirement: Mode-specific parameters
The inline Tasting details form SHALL collect optional temperature in °C, water volume in ml, tea weight in g and steeping duration in seconds, per recorded infusion when tracked or once per session otherwise. Notes and a 1–5 star rating SHALL be optional.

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

#### Scenario: Current brewing fields
- **WHEN** an owner tracks infusions and enters 95 °C for 2, switches to 5 and enters 80 °C
- **THEN** one set of four fields is shown at a time under a heading naming the current infusion, with units visible and two columns where space permits
- **AND** returning to 2 restores 95 °C, while rating and notes are common to the tasting
- **AND** only infusions with picks are submitted, even if an empty number has local measurements

#### Scenario: Return to an invalid measurement
- **WHEN** a recorded infusion outside the visible group contains an invalid quantity
- **THEN** Save identifies that infusion and makes the field reachable for correction without losing the other entries or creating a tasting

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

### Requirement: Inline tasting details
A member SHALL be able to select an active personal tea or choose New tea, then set an optional one-to-five star rating and multiline notes above the brewing section. The inline form SHALL retain its values across draft recovery.

#### Scenario: Desktop details and save footer
- **WHEN** a member views the tracked form at 1440 × 900 in English with an empty tea selector and a validation error
- **THEN** the inline message sits below the selector, followed by New tea, five rating controls, notes and the current brewing heading
- **AND** temperature and water occupy the first row and tea weight and duration the second, with 10 px gaps
- **AND** a divider, full-width 36 px high Save tasting action and local draft notice sit at the bottom of the panel when the content fits

#### Scenario: Reflow during entry
- **WHEN** a member edits details with a narrow panel, long translated labels or an on-screen keyboard
- **THEN** brewing fields stack when two columns cannot fit, keeping each label and unit with its value
- **AND** the panel can scroll to every field, validation message, Save or retry action without the footer covering the form
- **AND** resizing or switching back to picks retains entered data without submitting it

#### Scenario: No tea selected
- **WHEN** an owner starts without a preselected tea
- **THEN** the selector shows Select a tea and New tea is a separate action
- **WHEN** the owner tries to save picks with neither an existing nor a new tea
- **THEN** the selector is marked invalid with an associated message to choose a tea before saving and the draft stays editable

#### Scenario: New tea
- **WHEN** the owner chooses New tea
- **THEN** name and predefined type are required, producer and harvest year are optional, and the owner can return to existing teas
- **AND** the new tea is created only with the successful tasting submission

#### Scenario: Unavailable tea
- **WHEN** a resumed or preselected tea is confirmed unavailable
- **THEN** the selection remains identifiable with an explanation and a replacement path before a new submission
- **AND** a failure to load options offers retry without clearing the selection or marking it archived

#### Scenario: Optional rating
- **WHEN** the user chooses the fourth of five keyboard-accessible stars
- **THEN** four stars are filled, the selected value is announced and the user can change or clear it back to unrated without submitting

### Requirement: In-place save recovery
Save status, errors and retry SHALL appear within Tasting details. An unconfirmed submission SHALL remain recoverable with its exact original payload.

#### Scenario: Offline and validation failures
- **WHEN** the device is offline before submission or the server rejects invalid fields
- **THEN** an inline explanation appears, the draft remains available for correction or retry and no background submission occurs

#### Scenario: Pending or lost response
- **WHEN** a save is sending or its outcome is unknown after a lost response or reload
- **THEN** the pending state is visible and edits to metadata, assignments and picks and duplicate submissions are blocked
- **AND** once the request is no longer in flight the owner can explicitly retry the same payload from the panel

#### Scenario: Conflicting save
- **WHEN** the service reports that the draft was saved with different content
- **THEN** the app explains the conflict and retains the local copy without silently overwriting either version

### Requirement: Optional intensity in observation groups
The save API SHALL continue accepting a group's existing list of picked IDs and SHALL accept an optional `intensities` object mapping a subset of those IDs to integers 1 through 5. Only outer aroma leaves of the tasting's pinned wheel are eligible. The saved strength SHALL remain an immutable part of each observation.

#### Scenario: Mixed values and historical catalog
- **WHEN** an owner saves Lemon at 4 in infusion 1 and at 2 in infusion 5 with an unrated aroma in the same group
- **THEN** the detail response includes 4 and 2 under the matching Lemon ID in each group's map, omits the unrated ID from the map and retains every original pick
- **AND** a later rename, move or retirement in another wheel version cannot change eligibility or the stored observation

#### Scenario: Visible mode only
- **WHEN** the owner saves with tracking off after recording both session and numbered strengths
- **THEN** only the unnumbered group with its explicitly recorded session strengths is submitted and returned, with no hidden numbered values
- **WHEN** the owner saves with tracking on
- **THEN** only recorded numbered groups, their picks and their corresponding explicit strengths are submitted and returned

#### Scenario: Missing values and old clients
- **WHEN** a save omits the map or supplies an empty map
- **THEN** the request succeeds under the existing save rules without requiring any strength
- **AND** the response for an unrated group or older record omits the map, preserving the existing pick list and receipt format

#### Scenario: Save after a reset
- **WHEN** a taster moves a selected aroma to 0 and saves
- **THEN** the aroma remains in the group's picks and its strength is omitted from both submission and response
- **AND** a literal zero remains invalid as an API strength

#### Scenario: Invalid map
- **WHEN** a new save supplies a non-object map, a malformed or unpicked ID, an ID picked only in a different group, a category, an inner descriptor or a foreign leaf
- **THEN** the entire save fails validation without creating a tasting, inline tea or partial observation
- **WHEN** a supplied value is 0, 6, fractional, a string, a boolean or null
- **THEN** the same atomic rejection occurs and the editable draft is retained

#### Scenario: Replays and corrections
- **WHEN** the same owner retries the original submitted draft after a lost response
- **THEN** the original receipt is returned exactly once per request with no duplicate tasting or tea
- **WHEN** the same saved draft ID is resubmitted with only an intensity changed
- **THEN** the API returns a conflict and the original strengths remain intact
- **WHEN** an owner corrects notes, rating or brewing values
- **THEN** all strengths remain unchanged and any correction request attempting to alter strengths is rejected atomically

### Requirement: Replay after permanent removal
For saves still recorded at upgrade or accepted afterwards, a confirmed owner and draft ID SHALL remain bound to the original submission after purge. Only the minimal identity, comparison evidence and receipt needed to recognize a replay SHALL survive. The service MUST erase the result, observations and grant on purge.

#### Scenario: An acknowledgment was lost before purge
- **WHEN** an owner resends the original payload after permanently removing that tasting
- **THEN** the service returns 200 with the original id and draft_id without creating a tasting, tea or link
- **AND** no link to a removed resource is advertised, detail stays unavailable and the browser clears only the matching pending revision

#### Scenario: Draft ID reuse
- **WHEN** that owner sends different content for a purged draft ID
- **THEN** the result is 409 before new submission validation and nothing is created
- **AND** another owner using the same draft ID is evaluated independently and learns nothing about the first owner

#### Scenario: Purge and retry overlap
- **WHEN** a matching retry races a purge or either operation fails partway through
- **THEN** the owner can still obtain the same receipt and no duplicate tea or tasting exists
- **AND** a failed purge leaves the original trash entry recoverable with no partial deletion record

### Requirement: Descriptor integrity for stored picks
Every pick SHALL reference an existing selectable descriptor and occur at most once per observation group. Storage MUST reject family IDs and missing identities even when a write bypasses the normal submission path. New submissions MUST also satisfy the original pinned wheel's membership and strength rules.

#### Scenario: Write outside the submission service
- **WHEN** a writer attempts to store a family ID, an unknown UUID or a duplicate descriptor in the same group
- **THEN** storage rejects the invalid reference or duplicate
- **AND** a referenced descriptor cannot be deleted while the pick exists

#### Scenario: Reference a different collection
- **WHEN** a valid descriptor is absent from the submitted publication or an intensity is supplied for an ineligible inner choice
- **THEN** submission fails with the existing validation response and stores no part of the tasting
- **AND** changing a live descriptor type cannot make a pinned inner choice eligible

#### Scenario: Save and replay an older draft
- **WHEN** an authorized owner submits a valid draft from before the vocabulary upgrade containing a choice since retired
- **THEN** the service records the exact submitted UUID and intensity in each original group against the pinned version
- **AND** a matching retry returns the original receipt, differing content conflicts and a purged receipt retains its existing replay behavior

#### Scenario: Read a migrated observation
- **WHEN** the owner filters history, opens the result or obtains a portable export, or an authorized public link is read
- **THEN** the original observation IDs, group assignments and optional strengths are unchanged
- **AND** each view retains its previous field allowlist, including the exact pinned labels and colors wherever supplied

### Requirement: Durable named wheel readings
Each saved tasting SHALL pin one authorized publication of one named wheel. All subsequent history, owner review and public rendering MUST resolve the original design, artwork version, composition revision and observations, including after reuse, renaming or reassignment, subject to the explicitly specified one-time removal of obsolete TeaWheel test data. Private edition data MUST remain absent from public wheel output.

#### Scenario: Preserve the original pairing and receipt
- **GIVEN** two different names share the same pairing and an owner saves on the first wheel
- **WHEN** an administrator renames the first wheel, reassigns it and then reuses the old name
- **THEN** the original publication still resolves to its original name and artwork in owner history and detail and remains distinct from the second wheel
- **AND** an identical authorized replay by the original owner returns the existing receipt without a second write
- **AND** changing only the publication ID with the same draft ID is a conflicting payload even when the choices and drawing are identical

#### Scenario: Reopen a shared result after a change
- **WHEN** an anonymous reader opens an active share after its source wheel changes
- **THEN** the original public revision and root still resolve the correct views, layout, rings and measurements without a private wheel name, identifier, collection field or account request
- **AND** a later tasting on the replacement publication renders its own correct data
- **AND** the existing note consent, revocation and trash rules remain in force

### Requirement: Save and replay published illustrated editions
A new save using Ink currents, Ripple pools or Mountain fan under any wheel name SHALL pin the requested supported publication and its assigned composition revision. The server MUST check the account grant, the premium release decision and publication eligibility independently of the visible picker. A temporary drawing name or a lookalike historical record MUST NOT authorize a new submission.

#### Scenario: Save each supported edition
- **GIVEN** a member holds the premium grant and the server allows premium wheels
- **WHEN** the member saves a valid tasting with a supported Ink currents, Ripple pools or Mountain fan publication ID
- **THEN** the first submission creates one tasting with that version and returns its receipt
- **AND** tracked and untracked picks, strengths, labels and infusions retain their pinned identities
- **AND** subsequent publication, hiding, reordering or a default change cannot move that tasting to a different edition

#### Scenario: Refuse an unsupported or unauthorized save
- **WHEN** a caller lacks the grant or affirmative premium release decision, provides an unapproved version with a familiar style, or submits a category, subgroup or out-of-composition choice
- **THEN** the server rejects the new save without creating a tasting, inline tea, observation or receipt
- **AND** a valid same-owner draft remains recoverable without changing its pending request

#### Scenario: Retry after a lost response
- **WHEN** the same owner retries an identical accepted request after the edition is hidden, superseded or access is withdrawn
- **THEN** the original receipt is returned without a second write or a new access grant
- **AND** changing the version or other payload under the same draft ID retains the existing conflict behavior
- **AND** a different owner's submission cannot disclose the original receipt

#### Scenario: Reopen an older result
- **WHEN** a previous publication, including one predating the three new editions, is opened through owner review or an authorized public link
- **THEN** the version keeps its original labels, observations, artwork resolution and established fallback, even if a newer design has the same name
- **AND** the current editions render their own wheel, 2D and 3D views with no new public fields, account lookups or picker controls
- **AND** revoked, invalid or private links remain unavailable
