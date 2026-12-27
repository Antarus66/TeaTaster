# api-hypermedia Specification

## Purpose

Let Tea Taster clients discover navigation and permitted transitions at runtime while preserving access boundaries and local work.

## Requirements

### Requirement: Negotiated control vocabulary
A client requesting `application/vnd.tea-taster+json` SHALL receive a documented representation with named links and permitted actions for each successful nonempty product response. Existing `application/json` responses MUST remain usable. Validators MUST distinguish different representations. Error and empty response semantics MUST remain unchanged.

#### Scenario: Representations of one resource
- **WHEN** a caller reads the same tea with each supported representation
- **THEN** its domain data agrees, the negotiated variant exposes the permitted controls and the response varies on Accept
- **AND** a tag for one variant cannot authorize changes to the other variant

#### Scenario: Discover an operation
- **WHEN** an owner inspects an available action
- **THEN** the action identifies its relation, target, method, accepted input or absence of input, and required proofs
- **AND** every protected update identifies the observed strong validator for its exact target through that response

#### Scenario: A negotiated success is checked as a whole
- **WHEN** a caller requests the navigable representation and receives valid domain data with malformed required controls
- **THEN** strict validation rejects the complete response before the caller can extract its data or acknowledge a save
- **AND** the plain JSON response contract cannot satisfy the negotiated one

### Requirement: Entry points and navigation
The first-party client SHALL start an ordinary session at the session resource and follow the server's named controls for subsequent API navigation and writes. The client MUST understand relation semantics without constructing feature endpoint paths. Public bookmarks SHALL use an independent read-only entry point.

#### Scenario: Guest and authenticated entry
- **WHEN** a guest starts a tasting
- **THEN** the browser can discover permitted wheels and sign-in options without receiving private actions
- **WHEN** an owner starts or resumes work
- **THEN** the browser can discover sign-out, collection, tea types, timeline, save, trash, pinned wheel and individual review access for that session

#### Scenario: Filter and revisit
- **WHEN** an owner changes filters, follows pages or opens a saved browser bookmark
- **THEN** the browser uses the offered links or templates, preserves filters and order, and honors the server's end of navigation
- **AND** a private bookmark cannot give another account access to the record

#### Scenario: Public bookmark
- **WHEN** a signed-in or anonymous visitor opens a public review
- **THEN** only the isolated public read occurs, with no owner discovery, private actions, token echo, draft access or additional wheel requests
- **AND** an unavailable link exposes no controls or private information

### Requirement: Controls reflect current state
The API SHALL advertise only actions appropriate to the current principal and resource state. The browser MUST take preconditions from the observed target and update available actions after transitions. The server MUST independently enforce authentication, CSRF, ownership, current state and version where required.

#### Scenario: Active and archived teas
- **WHEN** the owner inspects an active tea and then archives it
- **THEN** the archive action changes to reactivation, editing remains available and an archived tea cannot be selected for a new tasting

#### Scenario: Private, shared and trashed
- **WHEN** an owner inspects sharing for an active private tasting
- **THEN** issue is available and consent and withdrawal are absent
- **WHEN** the owner enables sharing
- **THEN** the response offers separate note control and withdrawal with fresh proof
- **WHEN** the owner moves the tasting to trash
- **THEN** private detail and sharing are unavailable and the trash entry offers restoration with its own proof
- **AND** restoration yields a private result with no revived public link

#### Scenario: Purge and stale actions
- **WHEN** the owner confirms the complete trash list
- **THEN** only the frozen ID and entry version pairs go to the offered purge action in bounded batches
- **WHEN** any protected action loses a race or a caller submits a forbidden action directly
- **THEN** the server rejects it and the browser never silently repeats it with new proof

### Requirement: Safe client dispatch
The browser SHALL dispatch understood controls only to approved same-origin targets for that relation, operation, resource and input. The browser MUST reject invalid, ambiguous or stale controls, prevent credential forwarding and preserve pending work. Unknown optional relations MUST be ignorable.

#### Scenario: Invalid response
- **WHEN** a required action is absent, unrecognized, duplicated, cross-origin, mismatched to the selected record, malformed or points to a different operation
- **THEN** no fallback request is sent and the existing recovery path is available
- **AND** an unrelated optional relation cannot trigger any request

#### Scenario: Session changes or redirected writes
- **WHEN** the current owner changes during a request or a product API target redirects
- **THEN** stale controls and responses are discarded, no redirected operation or further batch is sent and no pending work is acknowledged for the wrong owner

#### Scenario: Pending submission
- **WHEN** an owner explicitly retries an interrupted save after reloading the application
- **THEN** the browser rediscovers the action and sends the original owner-bound draft without transport metadata
- **AND** only a matching receipt and local revision can clear the pending work, including after a protected purge

#### Scenario: Control safety across validation modes
- **WHEN** a schema-valid control names an unauthorized target or a different record while generated checks warn or are off
- **THEN** the client sends no request and discloses no credential, proof or pending input

### Requirement: Verifiable navigation independence
The first-party client SHALL follow changed server targets within the supported contract without a client change or fallback to an earlier product API.

#### Scenario: Relocated target
- **WHEN** the service moves an offered operation to a different compatible registered target and disables the earlier target
- **THEN** the identical browser build completes the journey using the new target and never calls the old one
- **AND** invalid response bodies at the new target still fail strict validation
