# api-types Specification

## Purpose

Derive Tea Taster frontend types and runtime validators from the development API and check actual responses against that same contract.

## Requirements

### Requirement: Reproducible development schema generation
The repository SHALL provide an explicit command that reads the development OpenAPI endpoint and produces one version-controlled, type-only TypeScript module alongside the runtime validators. Equivalent inputs with the same locked tooling MUST produce identical output. Generation MUST preserve the last successful pair on failure.

#### Scenario: Successful refresh
- **WHEN** a contributor runs `npm run api:generate` from `frontend/` against the current development gateway
- **THEN** the command reads JSON from `/api/v1/schema/` and writes `src/shared/types/schema.ts` with the published paths, methods, parameters, bodies, responses and components
- **AND** a second run with the same document creates no diff, extra schema snapshot or runtime client

#### Scenario: Bad input or interrupted generation
- **WHEN** the server is unreachable, rejects the request, redirects, returns HTML, sends a malformed or unrelated contract, or the generator fails
- **THEN** the command exits unsuccessfully with a diagnostic identifying the stage and a corrective action
- **AND** both existing outputs, hand-authored files and backend compatibility references are unchanged

#### Scenario: Ordinary frontend work
- **WHEN** a contributor typechecks, tests, builds the application or builds Storybook from a checkout with installed dependencies and both tracked outputs
- **THEN** those operations need no running schema server and never refresh either output
- **AND** the browser and production deployment need no access to the schema endpoint

### Requirement: Independent freshness and type checks
The repository SHALL offer a read-only freshness check against the development endpoint. Pull requests MUST verify the checked-in types and validators against a backend built from the same candidate, check coverage and typecheck the consumers. Missing evidence MUST fail the check.

#### Scenario: Matching output
- **WHEN** a contributor runs `npm run api:check` from `frontend/` against a matching backend
- **THEN** the comparison succeeds without modifying tracked files

#### Scenario: Drift or unavailable source
- **WHEN** either generated module is missing, edited, stale or cannot be reproduced from the candidate endpoint
- **THEN** the comparison fails even if the existing TypeScript code compiles
- **AND** the diagnostic distinguishes unavailable input from stale output and directs the contributor to the appropriate recovery step

#### Scenario: Updated schema with incompatible caller
- **WHEN** regeneration succeeds but a consumed operation, parameter or required field has changed incompatibly
- **THEN** typechecking or the contract tests fail at the affected alias or caller until the contract and caller agree

### Requirement: Generate runtime validators alongside types
The generator SHALL produce a single precompiled runtime module from the same OpenAPI response definitions used to generate the types. It MUST discover operations automatically, including inline and referenced schemas. Browser execution MUST require neither a schema fetch nor dynamic compilation.

#### Scenario: An operation is added or changed
- **WHEN** the development document gains an operation, another success status or a different nested response schema
- **THEN** one generation run updates the declarations and applicable validators from the same document without manual registration in a feature
- **AND** repeated generation is deterministic and a stale validator alone fails the read-only comparison

#### Scenario: Validator generation fails
- **WHEN** a response reference cannot resolve or a required validator cannot compile
- **THEN** generation fails with the affected operation and cause without publishing a partial update
- **AND** the previous matching outputs remain usable

### Requirement: Automatic validation of actual HTTP responses
The shared HTTP client SHALL check each received response in an enabled mode before returning, discarding or transforming its data. It MUST select the contract by HTTP method, matching route template, actual status and media type. Validation MUST leave the payload unchanged, handle empty responses separately and preserve HTTP failure semantics.

#### Scenario: Route and representation selection
- **WHEN** the client reads a current wheel, a wheel by ID, an encoded public token or a filtered timeline
- **THEN** literal routes take precedence over parameterized routes, query values do not change the route and media type parameters do not change the selected JSON contract
- **AND** every cursor page and every individual request in a combined service is checked before aggregation

#### Scenario: Save and write responses
- **WHEN** a save produces 200 or 201, a tea write discards returned JSON or logout returns 204
- **THEN** the client checks the actual status and corresponding body contract even if the caller ignores the data
- **AND** a valid 204 succeeds without parsing JSON
- **AND** a malformed receipt rejected in strict mode leaves the pending draft available for retry

#### Scenario: Invalid response or missing match
- **WHEN** a response has missing required data, wrong types, malformed JSON, unexpected media, an unmatched route or an undocumented status
- **THEN** the client distinguishes invalid data from unavailable coverage and applies the configured policy
- **AND** no check coerces a value, fills a missing field, strips a property, makes a second request or consumes the body twice

#### Scenario: Errors retain their HTTP meaning
- **WHEN** a documented error body fails validation or the backend returns an undocumented error, including a sharing conflict
- **THEN** the call remains rejected with the original HTTP status and existing error handling
- **AND** a schema discrepancy is reported separately in enabled modes without converting an error into a success or obscuring a 400, 403 or 409

### Requirement: Configurable response validation policy
The frontend SHALL support `strict`, `warn` and `off` through one shared setting. Development, tests and CI verification MUST default to strict checks. Production MUST default to warnings for the initial rollout. Disabling checks MUST require an explicit choice. Diagnostics MUST exclude sensitive data.

#### Scenario: Strict verification
- **WHEN** a successful response violates its contract or lacks a matching contract in strict mode
- **THEN** the client rejects it with a distinguishable contract error before the service receives the value
- **AND** a contract test observing an unexpected violation fails even if the application catches the error

#### Scenario: Warning and opt-out behavior
- **WHEN** the same parseable response violates the contract in warning mode
- **THEN** the client reports the violation and preserves the original response and normal processing
- **WHEN** the mode is explicitly off
- **THEN** the generated checks and their reports are skipped
- **AND** all modes preserve parsing failures, existing domain validation, HTTP errors, authorization and retry safeguards

#### Scenario: Invalid configuration and private data
- **WHEN** an unsupported mode is configured
- **THEN** configuration fails with a corrective message
- **AND** diagnostic tests confirm that violations report safe contract locations and categories without payload values, raw URLs, query strings, tokens, cookies, headers or user-controlled identifiers

### Requirement: Detect incomplete coverage and verify schema corrections
Verification SHALL account for every documented operation, status and response media type, including intentionally empty responses. It MUST report incomplete schemas and observed discrepancies separately from fully validated contracts. New unexplained gaps and obsolete exceptions MUST fail verification. Each compatibility rule MUST be scoped, documented and tested.

#### Scenario: Coverage changes
- **WHEN** generation encounters an unhandled representation, an unconstrained field, a dropped validator or a newly observed response absent from the document
- **THEN** the coverage report identifies the affected operation and gap for review
- **AND** a legitimate empty success is distinguished from a missing response description
- **AND** verification fails on an unreviewed gap even if the TypeScript declarations still compile

#### Scenario: Nullable guest account
- **WHEN** the session schema describes its required user field through a nullable composition that rejects a valid guest
- **THEN** a verified compatibility rule accepts a null user and a valid account while rejecting a missing user, invalid account or missing CSRF field
- **AND** unrelated compositions stay unchanged and removal of the upstream defect makes the rule obsolete

#### Scenario: Partial or inaccurate backend descriptions
- **WHEN** wheel roots have no declared structure, a public result omits private fields, or a conflict returns JSON missing from the contract
- **THEN** the report distinguishes the exact gap from intentional representation differences and records the applicable backend evidence, owner, tests and removal condition
- **AND** domain checks and error handling remain active without hand-editing generated output or broadening unrelated schemas

### Requirement: Unit tests for generated response validators
Each generated response validator SHALL have an independent, known-good example of the expected output. Tests MUST exercise the emitted validator and prove that it accepts the example unchanged. Each constrained response MUST also have a failing control that violates a documented constraint.

#### Scenario: Expected output passes
- **WHEN** the unit suite runs without Django against the freshly generated module
- **THEN** it selects the expected validator for each operation, status and media type and verifies successful validation without warnings or data mutation
- **AND** examples cover documented successes and errors, guest and member sessions, empty and populated pages, and both save receipt statuses
- **AND** intentionally empty responses have explicit no-body tests

#### Scenario: A validator is too strict or too permissive
- **WHEN** a valid example fails, an invalid example passes, a required example is absent or the expected validator never runs
- **THEN** the unit suite fails with the affected operation and case
- **AND** a permissive schema gap remains visible and its independent domain guard has a failing control

### Requirement: Feature completion requires real endpoint evidence
Every feature that adds or changes an API operation SHALL pass the validator unit suite and strict checks against the actual updated backend during implementation and in CI. The generated pair MUST match that candidate. The feature MUST remain incomplete until the checks pass for every affected operation and changed response variant.

#### Scenario: An endpoint changes during implementation
- **WHEN** a contributor changes an endpoint or a shared response definition and regenerates the outputs
- **THEN** the contributor runs the completion check against a disposable backend built from the current source
- **AND** the check sends real requests and confirms the expected statuses, media types, response data and execution of the matching generated validators before marking the feature implemented
- **AND** subsequent changes to the backend or generated outputs require fresh evidence even if the schema text is unchanged

#### Scenario: A green generation hides drift
- **WHEN** generation and typechecking pass but the real endpoint returns incompatible data, rejects an expected request, or cannot be exercised
- **THEN** the completion check fails and blocks feature sign-off and CI
- **AND** mocked responses, skipped cases, missing validator execution, stale evidence and warning-only runs cannot satisfy the gate

### Requirement: Explicit response types on endpoint services
Every feature service function that requests and returns endpoint data SHALL explicitly declare `Promise<ResponseAlias>`. The alias MUST come from that feature's `types/` directory and derive from the operation's successful response in the generated schema. The service MUST use the same alias for the HTTP result so callers receive typed data from the first request.

#### Scenario: Direct response
- **WHEN** the account service reads the session
- **THEN** its function declares `Promise<SessionResponse>` and requests `SessionResponse` from the transport
- **AND** the hook receives the typed session, including the nullable user, without casting or redeclaring the payload

#### Scenario: Combined or transformed data
- **WHEN** a workflow combines history and tea types, collects cursor pages, validates a wheel or converts a save receipt to a workflow outcome
- **THEN** the shared client applies its runtime policy before each service returns its explicitly typed response for combination, domain validation or conversion
- **AND** the outer function can return a tuple, row list, validated model or workflow outcome that describes what it actually produces

#### Scenario: Multiple successful statuses and empty responses
- **WHEN** a tasting save returns JSON on 200 or 201
- **THEN** the service declares a response alias covering both documented receipts
- **AND** a 204 operation or a command that deliberately discards its result declares `Promise<void>` without inventing a response object

### Requirement: Operation-specific frontend calls
Each frontend REST caller SHALL use its feature's schema-derived types for applicable path, query, header, body and response data. The types MUST reflect the actual method, media type and status. Existing URL encoding, session handling, CSRF, caching, response validation, cancellation and error behavior MUST be preserved.

#### Scenario: Different collection shapes
- **WHEN** the frontend reads tea types, teas, trash and tasting history
- **THEN** tea types use an array, teas and trash use cursor pages, and history uses its own numbered timeline with choices and totals
- **AND** invalid pages, repeated cursors, duplicate IDs and obsolete requests retain their current handling

#### Scenario: Receipt and retry
- **WHEN** a draft is submitted for the first time or retried after uncertain delivery
- **THEN** the submitted data conforms to the creation request and both 201 and 200 receipts are supported
- **AND** retry preserves the pending payload, owner check, draft identifier and acknowledgment rules
- **AND** conflicts cannot clear the draft as a successful save

#### Scenario: Empty success and discarded data
- **WHEN** logout or confirmed purge returns 204
- **THEN** the caller expects no response data and purge still sends its confirmed IDs and entry versions
- **WHEN** a move to trash or restoration returns 200
- **THEN** the caller validates the returned state and ETag, even when the caller discards the state
- **AND** a caller that ignores a successful tea write still distinguishes a documented JSON response from a 204 operation

#### Scenario: Grant mutation
- **WHEN** an owner changes consent or revokes a link
- **THEN** the request requires If-Match with the reviewed ETag, consent changes require a boolean, and revocation expects the returned link state
- **AND** stale validators return 412 and the validated problem cannot trigger a new write

### Requirement: Separation of transport and application data
Callers MUST preserve runtime checks and distinguish API fields from application state. Where the published contract is incomplete, a narrower application type SHALL require supporting evidence and validation or conversion at the boundary. Contributors MUST leave generated declarations intact and report discrepancies to the backend owner.

#### Scenario: Weakly described wheel
- **WHEN** the document omits the structure of a wheel root or the required status of its revision
- **THEN** consumers validate the applicable version and tree before relying on the domain type
- **AND** a malformed tree cannot become a trusted wheel through a TypeScript assertion

#### Scenario: Public and owner results
- **WHEN** a visitor reads a shared result and an owner reads a private result
- **THEN** the public caller uses its own published representation and handles missing or null notes
- **AND** no private identifiers, publication timestamp or unconsented notes are required or synthesized for the public view

#### Scenario: Editable values
- **WHEN** form strings, filter values or an offline draft differ from the API representation
- **THEN** the caller checks the outgoing representation against the operation while retaining the editing and persistence formats
- **AND** metadata correction cannot submit immutable observations as edits
