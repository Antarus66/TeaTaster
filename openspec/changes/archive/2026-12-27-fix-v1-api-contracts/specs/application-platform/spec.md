# Spec Delta

## ADDED Requirements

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
