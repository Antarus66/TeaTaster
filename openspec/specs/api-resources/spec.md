# api-resources Specification

## Purpose

Define the resources that Tea Taster clients use to work with accounts, teas, tastings, sharing and trash under /api/v2/.

## Requirements

### Requirement: Current session
GET `session/` SHALL return the current user or null with CSRF bootstrap data without provisioning an identity. Each authenticated user object MUST include a required boolean `premium_styles` reflecting the premium wheels benefit of that account’s effective membership. Authenticated DELETE SHALL end only the current session with CSRF protection. This change MUST preserve the provider sign-in and callback contracts.

#### Scenario: Session lifecycle
- **WHEN** a guest reads the session, signs in through a configured provider and reads again
- **THEN** the user changes from null to the existing owner identity with the correct role
- **WHEN** the owner deletes the session with valid proof
- **THEN** the response is empty 204, a new read is anonymous and subsequent private reads are denied

#### Scenario: Missing CSRF
- **WHEN** an authenticated client requests logout without valid CSRF proof
- **THEN** the response is 403 and the session is still usable

#### Scenario: Explicit style eligibility
- **WHEN** an authenticated account requests GET `/api/v2/session/` as plain JSON or as the negotiated Tea Taster representation
- **THEN** the service returns 200 with the same boolean in `user.premium_styles` or `data.user.premium_styles` respectively
- **AND** the boolean equals the effective plan benefit regardless of role, including configurable Free benefits
- **AND** existing identity, role, CSRF, private no-store caching and discovery controls retain their meanings

#### Scenario: Guest, errors and private boundaries
- **WHEN** a guest reads the session
- **THEN** user remains null and there is no separate grant property
- **WHEN** session lookup encounters a missing provisioned identity or an unsupported representation
- **THEN** the existing 503 or 406 response applies respectively without creating an identity or disclosing a grant
- **WHEN** GET or HEAD is repeated or a public tasting is fetched
- **THEN** no grant is written and no style eligibility appears on any public result

#### Scenario: Current membership data
- **WHEN** an authenticated account reads either supported session representation
- **THEN** the user includes its effective membership key, name, benefits and end or lifetime
- **AND** temporary membership identifies the fallback at expiration
- **AND** admin notes, invitation addresses, tokens and grant history remain private

### Requirement: Session feature decisions

Successful GET `session/` responses SHALL include a `feature_flags` object with boolean `tea_taster_probe` and `tasting_styles` decisions. The browser MUST tolerate older responses without the object or without the newer `tasting_styles` key. The session MUST remain private and uncacheable.

#### Scenario: Equivalent session media
- **WHEN** a guest or authenticated client reads the v2 session with JSON or the vendor representation
- **THEN** the ordinary response and vendor data carry the same decisions for the same subject and rules
- **AND** identity, CSRF, controls and permissions retain their existing meaning

#### Scenario: Invalid flag value
- **WHEN** a supplied flag value is a string, number or null
- **THEN** strict validation rejects it in both session media and the browser cannot treat it as enabled

#### Scenario: Tasting styles release
- **WHEN** the server evaluates the session for a guest or member
- **THEN** only an affirmative `tasting_styles` decision enables the style picker
- **AND** the release decision does not change `premium_styles` or authorize access

### Requirement: Personal tea collection
The API SHALL provide authenticated tea types, owner-scoped active and archived tea pages, creation and individual reads. PATCH of a tea MUST require its strong validator and preserve omitted fields, archive timestamps on repeated archive and live references from saved tastings.

#### Scenario: Select a tea
- **WHEN** an owner reads `tea-types/`, creates a tea at `teas/` and follows its Location
- **THEN** the type list is in name order and the detail identifies the same tea and type
- **AND** `teas/` lists active teas while `teas/?archived=true` lists only archived teas, ordered by name then ID in pages of at most 100 with signed continuation

#### Scenario: Change while editing
- **WHEN** a different request changes a tea after the owner loads it
- **THEN** a PATCH with the earlier validator returns 412 without overwriting the change
- **WHEN** the owner archives the tea with current proof and repeats with current proof
- **THEN** it retains the first archive time and remains readable in past tastings but unavailable for new saves

### Requirement: Save and replay
POST `tastings/` SHALL accept the existing draft body and preserve one receipt per owner and draft across supported versions. The server MUST check retries before creating inline tea or revalidating current selections. A receipt MUST contain the original id and draft_id.

#### Scenario: First and subsequent submission
- **WHEN** a valid new tasting is saved with an eligible tea or an inline tea
- **THEN** the save is atomic and returns 201 with the receipt and detail Location
- **WHEN** the same owner retries the original body through any supported version, including after correction, trash or protected purge
- **THEN** the result is 200 with the original receipt, no creation Location, no additional rows and no link to unavailable detail
- **AND** changed content for that draft returns 409 and preserves the submitted work for recovery

#### Scenario: Concurrent submit
- **WHEN** requests for the same owner and draft arrive together
- **THEN** only one can create a tasting and inline tea, even across versions
- **AND** a different owner cannot retrieve that receipt with the same draft ID

### Requirement: History and corrections
GET `tastings/` SHALL return the owner's active timeline with its existing filters, totals, aroma choices and pages of 20. GET and conditional PATCH on `tastings/{id}/` MUST preserve pinned observations and live tea data. Corrections SHALL be atomic and limited to rating, notes and measurements of identified existing groups.

#### Scenario: Review and correct
- **WHEN** the owner combines name, producer, type, rating, aroma, local dates, zone and page filters and opens a result
- **THEN** ordering, date boundaries, historical labels, group order, colors and selections agree with the saved data and current tea reference
- **WHEN** the owner patches allowed fields with the current detail validator
- **THEN** the service returns 200 with the updated detail and validator and preserves untouched groups and observations

#### Scenario: Invalid or stale correction
- **WHEN** a correction includes forbidden fields or an invalid group with otherwise valid changes
- **THEN** the response is 400 and no changes persist
- **WHEN** an intervening operation changes the detail representation, including its live tea, before a correction
- **THEN** the earlier validator fails with 412 if the detail is still accessible

### Requirement: Tasting lifecycle
GET `tastings/{id}/state/` SHALL expose active or trashed state to its owner. Conditional PATCH SHALL set the requested state, invalidate stale proof on each transition and leave an already matching state unchanged. A move to trash MUST revoke sharing atomically. Restoration MUST leave the tasting private.

#### Scenario: Move and restore
- **WHEN** the owner sets state to trashed
- **THEN** the response is 200 with the new state and validator, the trash entry has a fresh version and active detail, correction, grant and public access are unavailable
- **WHEN** the owner sets state back to active using current proof
- **THEN** active private access returns without restoring any previous public URL

#### Scenario: Intervening state changes
- **WHEN** a tasting leaves and returns to a state through any supported version
- **THEN** its old state validator fails with 412 even though the state name matches
- **AND** a missing, purged or foreign target returns 404 without a validator

#### Scenario: State changes and empty commands
- **WHEN** the client moves or restores a tasting through the v2 state operation
- **THEN** it checks the actual 200 state and target validator before using or discarding the result, independently of any older 204 contract
- **AND** an empty success for purge or logout requires no JSON decoding

### Requirement: Owner sharing and public review
GET `tastings/{id}/sharing/` SHALL expose sharing state even for a private active tasting. Each conditional PATCH MUST supply exactly one boolean, enabled or include_notes. The service MUST keep consent separate from issue, prevent stale reissue, and expose only the public projection at `public/tastings/{token}/`.

#### Scenario: Explicit consent
- **WHEN** the owner enables sharing with current proof
- **THEN** a new link starts with notes excluded and enabling an already enabled link preserves the same link and consent
- **WHEN** the owner separately opts in with the issued validator
- **THEN** the live public review can show notes until consent is withdrawn
- **AND** combined issue and consent returns 400 and consent while private returns 409 with current proof

#### Scenario: Withdrawal and disclosure
- **WHEN** the owner disables sharing with current proof
- **THEN** the state is private, repeated withdrawal with current proof stays private, and earlier issue or consent proof cannot re-enable it
- **AND** withdrawn, unknown and trashed links return equivalent 404 responses
- **WHEN** a visitor opens a valid link while signed in or anonymous
- **THEN** both receive the same allowlisted review without private identifiers, management data or notes without consent

### Requirement: Confirmed trash batches
GET `trash/` SHALL list only current owner entries with entry_version in descending deletion time and ID order with signed pages of at most 100. POST `trash/purges/` MUST enforce the same confirmation, atomicity and receipt protections across supported versions.

#### Scenario: Explicit targets
- **WHEN** the owner submits 1 to 100 positive IDs with matching entry_versions for precisely the distinct IDs
- **THEN** only the still-matching owner entries are purged and 204 is returned, ignoring active, absent and foreign IDs
- **AND** an empty, oversized or malformed batch returns 400 before any deletion

#### Scenario: Concurrent changes
- **WHEN** one named owner entry has been restored and trashed again before execution
- **THEN** the whole batch fails with 409 and no currently trashed record in it is deleted
- **AND** a new read and decision are required before continuing

### Requirement: Private timeline profile data
A successful owner `GET /api/v2/tastings/` SHALL include a page-level `profile_faces` list and a `profile` on each result in both plain JSON and negotiated data. Each profile MUST reference its own saved publication and retain its own ordered groups. The response SHALL suffice to draw and inspect the page without fetching individual results or complete wheels.

#### Scenario: Equivalent timeline representations
- **WHEN** a signed-in member requests the same page as `application/json` and `application/vnd.tea-taster+json`
- **THEN** both return 200 with equivalent profile faces and per-result profiles in the plain body and vendor `data` respectively
- **AND** the existing filters, owner choices, total, row choices, ordering, page size of 20, private no-store policy, pagination and negotiated review controls retain their meanings
- **AND** an empty page has empty results and faces without losing the total or available filter choices

#### Scenario: One face for each saved publication
- **WHEN** two active results use one publication and a third uses a different publication of the same named wheel
- **THEN** the page has exactly two face entries keyed by distinct saved publication IDs and each result references the corresponding entry
- **AND** each face preserves its own revision, available edition identity, artwork version, composition, ordered layout, display labels and colors needed for the original drawing, including unpicked positions
- **AND** shared face data contains no ceremony observations, current alternatives or complete wheel resource

#### Scenario: Every group survives aggregation
- **WHEN** the same selected ID occurs at strength 2 in group 1 and strength 5 in group 3, with another selected ID lacking a strength
- **THEN** the result retains the actual numbers, picks and recorded strengths by group, with no group 2 or recorded value for the unset strength
- **AND** its distinct card choices still include each selected ID once
- **WHEN** a result is untracked or contains a recorded group with no outer pick
- **THEN** the untracked set has no number and the recorded groups with no outer pick remain distinguishable from absent groups

#### Scenario: Private scope and pagination
- **WHEN** the member filters by a historical aroma and navigates to another page
- **THEN** the profiles refer only to the returned active results and the face list contains only publications those rows reference
- **AND** all picks for each returned ceremony remain available regardless of which pick matched
- **AND** profile data excludes notes, brewing measurements, grant data, other owners’ observations, trash and observations from other pages
- **AND** no new profile fields appear on public results, detail, receipts or trash

#### Scenario: An unavailable face
- **WHEN** the server cannot provide a drawable face for an otherwise readable result
- **THEN** that publication has an explicit unavailable drawing and the result keeps its original reference, observations and available summary
- **AND** other publications remain usable and no current catalog or unrelated wheel is substituted

#### Scenario: Denied or invalid timeline request
- **WHEN** the caller is anonymous, supplies invalid filters or requests an unsupported representation
- **THEN** the existing 403, 400 or 406 problem response respectively contains no profile data
