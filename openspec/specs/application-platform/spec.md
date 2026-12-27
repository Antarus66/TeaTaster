# application-platform Specification

## Purpose

A portable development stack and discoverable REST API.

## Requirements

### Requirement: Containerized workspace
Developers SHALL be able to launch the frontend, API and database from the repository root with Compose and documented configuration.

#### Scenario: Fresh checkout
- **WHEN** a developer starts the stack with empty volumes and configured environment
- **THEN** the database initializes, migrations finish and both the home page and API become reachable without host language runtimes

#### Scenario: Restart
- **WHEN** the developer recreates containers while retaining the data volume
- **THEN** previously committed database records remain readable

### Requirement: API readiness
The stack SHALL report API readiness only when the database is reachable and migrations are applied.

#### Scenario: Unavailable database
- **WHEN** the database goes offline
- **THEN** readiness returns a non-success status until recovery

### Requirement: Discoverable interface
The development API SHALL provide a machine-readable OpenAPI contract and Swagger UI and ReDoc views.

#### Scenario: Browse operations
- **WHEN** a developer visits each documentation route
- **THEN** both views load the same schema with deployed REST operations and authentication requirements

### Requirement: Non-production source reload
The default local, GitHub callback and isolated browser-test Compose stacks SHALL pick up frontend and backend source edits through their existing gateway without manual rebuilds or restarts.

#### Scenario: Frontend edit
- **WHEN** a developer changes a rendered component or its styles
- **THEN** the open browser shows the change without manual navigation

#### Scenario: API edit
- **WHEN** a developer edits an imported Python view
- **THEN** subsequent requests reflect the edit after automatic reload and readiness recovers with existing data intact

#### Scenario: Browser test isolation
- **WHEN** the test stack runs alongside local development
- **THEN** reload works on the test port with the mock authentication handler and no extra callback listener

### Requirement: Deployment isolation
The base Compose stack SHALL run built application images independently of the source tree.

#### Scenario: Deployment
- **WHEN** the base file runs alone and host application sources change
- **THEN** the running application stays unchanged with no source mounts or reload processes

### Requirement: Private API cache policy
The service SHALL include both `private` and `no-store` in Cache-Control on successes and errors for personal tea, tasting and trash routes, including nested operations. It SHALL preserve cookie variance where present and existing protections on sessions and public shares.

#### Scenario: Private responses
- **WHEN** a member lists teas, reads their timeline or a tasting detail, opens trash or changes a personal record
- **THEN** every response includes both directives, even for an empty list or a bodyless success

#### Scenario: Rejected access
- **WHEN** an anonymous, unauthorized or invalid request to a personal route produces an application error response
- **THEN** the same cache directives apply without disclosing another account's data

#### Scenario: Existing cache boundaries
- **WHEN** a visitor reads a public tasting, checks a session or loads a static asset
- **THEN** the share and session retain their no-store protections and static asset caching is unchanged

### Requirement: Bounded private list responses
GET requests to `/api/v2/teas/` and `/api/v2/trash/` SHALL return an object containing a `results` array of at most 100 records and a `next` cursor string or null. The navigable representation MUST preserve those fields in `data`. Each page SHALL enforce current authorization and filters. The development OpenAPI contract SHALL describe both pages and purge limits.

#### Scenario: Traversal
- **WHEN** a client starts without a cursor and supplies each returned cursor on the same unchanged list
- **THEN** each eligible record appears exactly once in deterministic order and the last page has null next
- **AND** the next link agrees with the cursor, preserves the filters and is absent on the last page

#### Scenario: Invalid continuation
- **WHEN** a client supplies a malformed cursor or one for another owner, route or filter
- **THEN** the API returns 400 without records or an unbounded fallback

### Requirement: Frontend response protections
Production frontend documents SHALL prevent framing, disable MIME sniffing and introduce a report-only content security policy before full enforcement. Security reporting SHALL exclude share tokens, credentials, notes, nonces, style samples, raw policy strings and sensitive URLs. Frontend resource restrictions SHALL be reversible independently of the enforced framing ban.

#### Scenario: Effective headers
- **WHEN** a browser receives ordinary, shared or error pages through production ingress
- **THEN** the effective headers include X-Frame-Options DENY, enforced frame-ancestors 'none' and X-Content-Type-Options nosniff without conflicting overrides
- **AND** share pages retain private, no-store and no-referrer, other pages retain same-origin referrer protection and static caching stays intact

#### Scenario: Content policy rollout
- **WHEN** the candidate content policy is first enabled
- **THEN** the wider resource rules run in report-only mode while framing stays blocked
- **AND** promotion to live enforcement requires operator approval and candidate-specific evidence that hydration, themed styles, wheel views, allowed images, sign-in and public results work through the intended host with zero unexpected violations

#### Scenario: Policy regression
- **WHEN** the wider policy must return to report-only mode
- **THEN** framing, MIME, referrer and cache protections remain effective and both new and previously opened documents keep working

#### Scenario: Equivalent policy modes
- **WHEN** an operator switches a disposable production candidate between report-only and enforced modes
- **THEN** the browser receives one effective resource policy with identical restrictions apart from delivery mode and fresh document values
- **AND** neither a request header, query parameter nor cookie can choose a mode or supply a trusted policy value

#### Scenario: Enforcement evidence
- **WHEN** legitimate guest, owner, shared and error journeys execute in either mode
- **THEN** they produce zero policy violations and retain working hydration, styling, navigation and interactions
- **AND** deliberately disallowed style examples in an isolated control are reported in both modes and prevented from affecting the page under enforcement
- **AND** missing observations, failed controls or missing intended-host evidence cannot qualify a candidate for live enforcement

### Requirement: Document-specific style authorization
Production frontend documents SHALL permit same-origin stylesheets and authorize inline style elements only with an unpredictable nonce unique to the document. The policy SHALL prohibit inline style attributes without granting unrestricted inline style or script execution, dynamic script evaluation or additional resource origins.

#### Scenario: Initial render and navigation
- **WHEN** the server renders a styled document and the client hydrates it, navigates within it or opens an overlay
- **THEN** every required inline style element is authorized by the initial document policy and the application retains its intended appearance and keyboard behavior
- **AND** opening a new document uses a fresh value even for concurrent loads of the same URL

#### Scenario: Document isolation and caching
- **WHEN** a client reloads, revisits a shared page or repeats a conditional request
- **THEN** no cached nonce-bearing HTML is paired with a different policy or reused across independent responses
- **AND** client navigation data cannot replace the active document's authorization

#### Scenario: Missing authorization and error pages
- **WHEN** a response has a missing or malformed nonce or a static error page requires no inline style elements
- **THEN** the policy does not authorize inline styles through a fallback, echo a supplied value or relax any existing restriction
- **AND** intended error pages remain readable with correct status, privacy and framing protections

#### Scenario: Unexpected styling
- **WHEN** the enforced policy encounters an unapproved style element, an element using another document's nonce or a literal inline style attribute
- **THEN** the browser rejects that styling while approved styles continue to work
- **AND** diagnostics contain only bounded categories and counts

### Requirement: Resource creation locations
A successful creation of a tea or tasting SHALL return 201 and a same-origin Location identifying the new owner detail resource on the requested API version. The tasting receipt MUST retain its original ID and draft ID.

#### Scenario: Creation and replay
- **WHEN** an owner creates a tea or saves a tasting with an existing or inline tea
- **THEN** the Location resolves for that owner to the primary created record and a different member cannot read it
- **AND** a matching tasting retry returns 200 with the original receipt and no creation Location, and a conflicting retry returns 409

### Requirement: Discoverable HTTP methods
Every readable application API resource SHALL support HEAD with the access, status and applicable headers of GET and an empty body. OPTIONS SHALL advertise the supported methods and Accept-Patch for patchable resources. An unsupported method after access checks SHALL return 405 with Allow.

#### Scenario: Previously inconsistent reads
- **WHEN** a caller uses HEAD on session, current wheel, a published or missing wheel, or internal readiness
- **THEN** status matches GET including 404 or 503 where applicable, the cache policy is retained and no response body is sent
- **AND** the production edge still conceals readiness and development documentation

#### Scenario: Mutation discovery
- **WHEN** an authorized client inspects tea, tasting or sharing details
- **THEN** OPTIONS includes PATCH in Allow and the actual supported patch media types in Accept-Patch
- **AND** endpoints without PATCH never advertise that capability

### Requirement: Accurate operation contracts
The development OpenAPI description SHALL cover the actual request constraints, authorization, statuses, media types, required headers and response shapes for each supported application operation, including expected validation, access, conflict and precondition failures. Intentional empty responses SHALL be distinct from JSON data.

#### Scenario: Documented failures
- **WHEN** a client exercises invalid fields, foreign records, missing and stale proofs, bad cursors, a draft conflict or an unavailable public result
- **THEN** the declared status and body match the actual API response, including the sharing error body and tasting 409
- **AND** anonymous errors disclose no owner data, bearer token or private version

#### Scenario: Request and response fidelity
- **WHEN** the development schema is checked against actual successful and failing operations
- **THEN** it distinguishes required boolean consent, exactly one tea source, optional intensities, historical wheel data, nullable session users, versioned purge entries and omitted public fields
- **AND** creation headers, validators, bodyless successes and supported response encodings are accurately described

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
