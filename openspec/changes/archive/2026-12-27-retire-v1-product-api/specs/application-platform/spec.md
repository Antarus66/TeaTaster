# Spec Delta

## ADDED Requirements

### Requirement: Safe transition between product API versions
Retirement of a product API version SHALL require evidence of migrated consumers, a tested rollback and protection of pending submissions. Unexplained product usage, missing evidence or a failed migration check MUST keep the protected overlap in place.

#### Scenario: Known or unidentified active clients
- **WHEN** a consumer still needs a retired route, unexplained calls continue, or the observation period lacks reliable coverage
- **THEN** the supported version remains available under its existing safeguards and retirement is deferred
- **AND** usage evidence contains no credentials, share tokens, owner identifiers, request bodies or raw URLs

#### Scenario: Owner reloads during a transition
- **WHEN** a client reloads after an interrupted save or returns after an account switch
- **THEN** the original pending body, local revision and owner binding survive
- **AND** a deliberate retry for that owner yields the original receipt if already saved or creates the tasting once if unsaved
- **AND** a changed submission or another owner cannot clear the pending work

#### Scenario: Revert during the transition
- **WHEN** the current client or API must be rolled back
- **THEN** a verified protected release can read the same records, recognize successful retries and preserve withdrawn links, deletion versions and consent
- **AND** previously rejected unguarded write requests remain rejected

### Requirement: Retired product routes
After retirement the public gateway and application SHALL reject v1 product requests without redirecting or executing them. Active product clients, schemas and runtime contracts MUST use only the v2 product operations. Operational routes and existing browser URLs MUST retain their access policies.

#### Scenario: Old tab
- **WHEN** an old tab calls a retired product route, including an unsafe write or a slash variant
- **THEN** it receives 404 without a redirect, HTML success, data change or automatic replay against v2
- **AND** reloading the application allows the owner to resume from local work or refresh and reconfirm an uncompleted operation

#### Scenario: Preserved operational and browser entry points
- **WHEN** readiness, development schema readers, provider login, callbacks and admin are exercised
- **THEN** readiness stays internal, schema readers remain development-only and sign-in and admin access follow their existing protections
- **WHEN** a visitor opens an existing review or public bookmark
- **THEN** the client uses v2 and the same identity, access, revocation and public disclosure rules apply

#### Scenario: Removed compatibility header
- **WHEN** a caller supplies X-Share-Revision on a v2 sharing write
- **THEN** the request fails with 400 even if a current If-Match is also supplied, leaving the grant unchanged

#### Scenario: Contract coverage after removal
- **WHEN** a contributor checks a release after v1 product retirement
- **THEN** every retired product operation is absent from both the generated types and runtime validator inventory and each former endpoint fails over HTTP
- **AND** supported v2 responses and internal readiness still pass their own checks without accepting unmatched responses as validated

## MODIFIED Requirements

### Requirement: Bounded private list responses
GET requests to `/api/v2/teas/` and `/api/v2/trash/` SHALL return an object containing a `results` array of at most 100 records and a `next` cursor string or null. The navigable representation MUST preserve those fields in `data`. Each page SHALL enforce current authorization and filters. The development OpenAPI contract SHALL describe both pages and purge limits.

#### Scenario: Traversal
- **WHEN** a client starts without a cursor and supplies each returned cursor on the same unchanged list
- **THEN** each eligible record appears exactly once in deterministic order and the last page has null next
- **AND** the next link agrees with the cursor, preserves the filters and is absent on the last page

#### Scenario: Invalid continuation
- **WHEN** a client supplies a malformed cursor or one for another owner, route or filter
- **THEN** the API returns 400 without records or an unbounded fallback
