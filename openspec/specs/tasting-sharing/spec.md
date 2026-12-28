# tasting-sharing Specification

## Purpose

Permanent read-only links for individual tastings.

## Requirements

### Requirement: Owner-issued link
A tasting SHALL be private by default. Only the owner SHALL inspect, issue or change note visibility on a non-expiring public read-only URL for an active session. The owner and an explicitly authorized administrator SHALL be able to revoke the current link.

#### Scenario: Repeated request
- **WHEN** the owner requests a link twice for the same tasting
- **THEN** both requests return the same URL while the link remains active, with no change to note visibility

#### Scenario: Unauthorized generation
- **WHEN** a different member attempts to share a private session
- **THEN** the request fails without creating or returning a link

#### Scenario: Private management
- **WHEN** an anonymous visitor or another account attempts to inspect, update or revoke the link using owner controls
- **THEN** the service discloses no management state and makes no change

#### Scenario: Concurrent operations
- **WHEN** two requests issue a link for the same active tasting
- **THEN** there is only one active URL
- **AND** a stale visibility change cannot create a link or alter a replacement

#### Scenario: Administrative withdrawal
- **WHEN** an authorized administrator withdraws an identified current grant
- **THEN** the URL stops working without disclosing or modifying private notes or deleting the tasting
- **AND** a repeated or stale request cannot disable a replacement grant

#### Scenario: Unauthorized withdrawal
- **WHEN** a caller lacks administrative permission and does not own the result
- **THEN** no action occurs and no grant state is disclosed

#### Scenario: Concurrent administrative withdrawal
- **WHEN** a member uses a previously reviewed sharing tag after an administrator withdrew the grant
- **THEN** the conditional update returns 412 and the old bookmark remains unavailable
- **AND** the client requires a new decision before issuing another link

### Requirement: Public result
Anyone with the URL SHALL be able to view only the associated tea details, timestamp, tasting results, brewing values, infusion assignments and historical wheel with its filters. Plain tasting notes SHALL be omitted unless the owner explicitly enables them for that link.

#### Scenario: Note consent
- **WHEN** a visitor reads an existing link after migration or a newly issued link with default settings
- **THEN** neither the response nor the page contains notes
- **WHEN** the owner opts in and later disables notes
- **THEN** plain notes are visible only during consent and disappear on the next successful refresh without changing the URL or private record

#### Scenario: Anonymous visitor
- **WHEN** a signed-out visitor opens a valid link
- **THEN** the page shows the result without the owner's name, account identifiers, other records or mutation actions

#### Scenario: Public modification
- **WHEN** a visitor attempts to edit using the link
- **THEN** the server refuses the write

### Requirement: Link lifecycle
Only a current link to an active tasting SHALL resolve. Revocation and trash SHALL permanently invalidate that URL.

#### Scenario: Revoke and reissue
- **WHEN** the owner revokes a link, including a repeated revocation
- **THEN** the old URL behaves like an unknown token and the private tasting is unchanged
- **WHEN** the owner explicitly shares again
- **THEN** a fresh URL is issued with notes hidden by default and the old URL stays unavailable

#### Scenario: Trash and restore
- **WHEN** the owner trashes the session then restores it
- **THEN** the link becomes unavailable immediately and restoration leaves the tasting private until the owner requests a different URL

#### Scenario: Permanent deletion
- **WHEN** the owner permanently removes the trashed tasting
- **THEN** the old URL produces the same unavailable response as an unknown token

### Requirement: Public review presentation
A public tasting link SHALL provide the same read-only Details and Selections panels, fitted historical wheel, count-free selectable rows, optional inline readings and responsive layout as private review. The header SHALL offer the same three view tabs and language selection without private navigation. The workspace SHALL omit owner actions and their reserved space.

#### Scenario: Anonymous or signed-in visitor
- **WHEN** a visitor opens a public tasting, selects an infusion, changes language and rotates the screen
- **THEN** the displayed chips, highlights, tea details and measurements reflect only that public result, without repeated measurements or missing-value placeholders, with zoom and reset available only for projections
- **AND** the page makes no session, private tasting, current wheel or draft requests, exposes no owner identity and neither reads nor writes local drafts
- **AND** navigation to private records, editing, sharing, trash and Taste again are absent

#### Scenario: Previously visible result becomes unavailable
- **WHEN** the owner trashes the result or revokes the link, and the visitor returns via window focus or page restoration
- **THEN** revalidation replaces the review with the localized unavailable state
- **AND** restoration and reissue never make the original URL available again

#### Scenario: Shared layout on desktop and phone
- **WHEN** a visitor selects a numbered row on desktop, narrows the same page to phone width and switches between Details and Selections
- **THEN** the same infusion stays selected, with all rows and their readings available in Selections and only its choices highlighted on the wheel
- **AND** the phone pane uses the space freed by the absent owner footer
- **WHEN** the visitor opens an untracked result
- **THEN** a single read-only chip set and any session readings appear without infusion filters or owner controls

#### Scenario: Anonymous inspection and revocation
- **WHEN** a visitor switches from Full wheel to Taste profile and 3D
- **THEN** the same public observations determine angles, heights and strengths with the same level 4 fallback, filters and display defaults as private review
- **AND** the visitor can trace, select individual infusions or All and rotate without an account, any new private data request or any route to scoring or editing
- **WHEN** revalidation reports the result unavailable during inspection
- **THEN** the plot, names, hints, controls and table disappear with the result and the localized unavailable state takes their place

### Requirement: Public aroma intensity
An available public tasting SHALL expose the same saved per-occurrence intensities and read-only badges as its private result. The public response SHALL contain only the visible saved groups, with no draft information, hidden assignments or additional account data.

#### Scenario: Anonymous review
- **WHEN** a visitor opens a public link to a tasting with Lemon at 4 in infusion 1 and at 2 in infusion 2
- **THEN** the public groups and read-only chips show both values on their respective occurrences, and any unrated aroma remains plain
- **AND** changing language or filtering the wheel keeps those values intact without an intensity editor, private request or draft access

#### Scenario: Access follows the tasting
- **WHEN** a shared tasting is trashed or permanently deleted
- **THEN** the public link reveals no result or intensities under the existing availability rules
- **WHEN** a trashed tasting is restored
- **THEN** only a newly issued link can expose those strengths again

### Requirement: Czech public result isolation
A public result SHALL carry the reviewed Czech labels of its own historical wheel alongside the original English and Ukrainian labels. Switching languages SHALL use that result alone and preserve the public field restrictions and note consent.

#### Scenario: Anonymous historical result
- **WHEN** a signed-out visitor opens a link issued before Czech support and selects Čeština
- **THEN** the public wheel exposes only its existing revision and root, with `cs` added to each named node
- **AND** the visitor sees the same historical Czech names, values, colors and selected infusion as in the corresponding private review
- **AND** the page makes no separate translation, session, draft, private detail or wheel request and receives no review metadata, owner identifiers or private wheel version ID
- **AND** unshared notes remain absent and any shared notes remain verbatim

#### Scenario: Language control across access changes
- **WHEN** a public result is loading, unavailable or revalidated after revocation while Czech is selected
- **THEN** the same language picker and Czech status remain available without member controls
- **AND** invalid access leaves no tasting or translations from the previously visible result on the page

### Requirement: Conditional grant changes
The active owner's sharing representation SHALL have a strong ETag even while private. Every issue, consent change and revocation MUST require proof of the specific version reviewed. All supported writers SHALL use If-Match. The retired X-Share-Revision header MUST be rejected even alongside a current If-Match.

#### Scenario: An old issue arrives after withdrawal
- **WHEN** a delayed issue arrives after revocation, replacement or a trash and restore cycle
- **THEN** missing proof returns 428 and a stale If-Match returns 412 without creating a grant
- **AND** no prior URL becomes valid

#### Scenario: Current version and explicit consent
- **WHEN** the owner issues against the current private version
- **THEN** exactly one URL becomes available with notes hidden and a new ETag
- **AND** issuing with the current active version preserves the URL and consent
- **WHEN** consent changes or the grant is revoked
- **THEN** the new representation and validator are returned and prior validators cannot modify the result

#### Scenario: Racing writes and invalid proofs
- **WHEN** concurrent changes use the same observed version
- **THEN** at most one state change succeeds and a losing client must read the state again before another decision
- **AND** an absent grant remains private after a repeated withdrawal
- **WHEN** the owner sends a wildcard, malformed proof or X-Share-Revision alone or with If-Match
- **THEN** the service rejects the request with 400 without mutation

#### Scenario: Denial precedence
- **WHEN** the actor lacks a valid session, anti-forgery proof or owner access
- **THEN** the service denies access before disclosing version or grant state
- **WHEN** an authorized owner submits stale proof with malformed consent
- **THEN** the precondition failure takes precedence over consent parsing and no write occurs

### Requirement: Share delivery safeguards
Public result responses SHALL discourage indexing, prevent cache storage and suppress referrer disclosure. Operational records MUST exclude raw tokens and personal content.

#### Scenario: Public request
- **WHEN** a visitor requests a live, unknown or revoked share path through the gateway
- **THEN** success, unavailability and error responses carry the applicable noindex, no-store and no-referrer protections
- **AND** no gateway, application, redirect or security event log exposes the token

#### Scenario: Reporting duty
- **WHEN** the operator confirms an applicable legal duty to accept electronic reports
- **THEN** the service makes the required reporting route available and verifies receipt and decision handling before release
- **AND** when no duty applies, the service adds no reporting feature
