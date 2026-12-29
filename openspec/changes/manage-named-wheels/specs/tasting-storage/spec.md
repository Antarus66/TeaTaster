## ADDED Requirements

### Requirement: Durable named wheel readings
Each saved tasting SHALL pin one authorized publication of one named wheel. All subsequent history, owner review and public rendering MUST resolve the original design, artwork version, composition revision and observations, including after reuse, renaming or reassignment. Private edition data MUST remain absent from public wheel output.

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

## MODIFIED Requirements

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
