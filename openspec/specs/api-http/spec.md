# api-http Specification

## Purpose

Define predictable HTTP behavior for v2 application clients across every resource, including failures and private responses.

## Requirements

### Requirement: Versioned HTTP boundary
The application SHALL serve product resources under `/api/v2/` on the same origin. Development tools MUST describe all available versions, operations, security, representations, request parameters, status codes and response headers. Production MUST keep readiness and documentation private.

#### Scenario: An existing and a new caller
- **WHEN** a caller reads the current wheel or a pinned version through either supported API
- **THEN** it receives the same published identity, hierarchy, ordering, colors and historical translations with the representation of the requested version
- **AND** an unknown version gives 404 without substituting the current tree

#### Scenario: Gateway policy
- **WHEN** either gateway routes v2 requests, including failures and slash redirects
- **THEN** requests reach the intended API and private responses retain private, no-store and appropriate cookie variance
- **AND** the production gateway applies the same workload-specific budgets across versions, redacts sensitive data and exposes neither readiness nor API documentation

#### Scenario: Distinguishable versioned operations
- **WHEN** a current or pinned wheel is read through the supported versions
- **THEN** the client checks the response against the requested version, method, route template, actual status and media type, even if both versions have identical data
- **AND** an unregistered version cannot inherit a different operation's contract

### Requirement: Success and method semantics
The API SHALL use safe GET and bodyless HEAD for reads, disclose supported methods and patch formats, and return documented JSON or an explicitly empty 204. Creation responses MUST identify the primary created resource.

#### Scenario: Creation, retry and no content
- **WHEN** a new tea or tasting is created
- **THEN** the service returns 201 with a same-origin Location for that resource
- **WHEN** a successful operation reports a replay or an empty result
- **THEN** the replay returns 200 with its original receipt and no creation Location, and 204 contains no representation

#### Scenario: Discover method support
- **WHEN** an authorized client sends HEAD, OPTIONS or an unsupported method
- **THEN** HEAD preserves GET status and applicable headers without a body, OPTIONS reports Allow and applicable Accept-Patch, and the unsupported method returns 405 with Allow

### Requirement: Machine-readable error responses
Application-generated v2 API errors with a body SHALL use RFC 9457 application/problem+json with a stable type URI, title, matching status, safe detail and optional structured field errors. The service MUST protect sensitive input and the client MUST preserve failure semantics for non-JSON intermediary responses.

#### Scenario: Distinguishable failures
- **WHEN** a caller sends invalid fields, an unsupported request type or unacceptable response preferences, or reuses a saved draft with changed content
- **THEN** the corresponding response uses 400, 415, 406 or 409 and a documented problem type
- **AND** field issues identify the location and reason without echoing private values

#### Scenario: Access and unavailable links
- **WHEN** a private request lacks a valid session or CSRF proof, targets a foreign record, or presents an unknown, revoked or trashed public token
- **THEN** private authentication or CSRF denial is 403, foreign detail is 404 and unavailable public cases share the same 404 representation
- **AND** no response or diagnostic discloses a private URL, submitted notes, cookie, secret, stack trace or current validator to an unauthorized caller

#### Scenario: Intermediary error
- **WHEN** the edge returns 429 or 502 without a problem document
- **THEN** the client preserves the status and applicable retry guidance, reports no successful mutation and never automatically replays an unsafe submission

#### Scenario: Distinguishable empty and failed responses
- **WHEN** a client receives a bodyless HEAD, an empty 204 or a documented JSON problem
- **THEN** it checks the applicable headers and only checks a body for the JSON response
- **AND** an invalid problem remains an HTTP failure with its original status, and a missing required GET body fails strict validation

### Requirement: Conditional mutation semantics
Resources requiring optimistic concurrency SHALL expose strong representation validators and require an explicit matching If-Match on protected mutations. Access checks MUST precede version disclosure and the server MUST compare the current value atomically before mutation.

#### Scenario: Version changed
- **WHEN** a protected write has missing, stale or solely weak proof
- **THEN** the service returns 428 for absence or 412 for a failed comparison and changes nothing
- **AND** an authorized caller can refresh the resource to make a new decision

#### Scenario: Specific validator
- **WHEN** a valid list includes a current strong tag
- **THEN** the condition succeeds subject to normal access and business constraints
- **WHEN** a wildcard or malformed field is supplied where a specific revision is required
- **THEN** the service returns 400 and changes nothing

### Requirement: Navigable private results
Each paginated v2 collection SHALL expose a same-origin next link when more results exist and a previous link where backward traversal is supported. Following a link MUST preserve the list scope, applied filters, ordering and current access checks.

#### Scenario: Traverse bounded pages
- **WHEN** an owner follows the returned links on unchanged data
- **THEN** each eligible record appears exactly once in order, and navigation ends without a next link
- **AND** invalid, missing-boundary, wrong-scope or cross-account cursor values return 400 without records
