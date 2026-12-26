# Spec Delta

## ADDED Requirements

### Requirement: Feature ownership of API aliases
Production code SHALL reference the generated type module only through type-only imports in `frontend/src/features/<feature>/types/`. Each feature MUST own the named aliases for its calls. Runtime validators MUST remain private to shared HTTP. The architecture check SHALL enforce these boundaries while retaining the existing dependency rules and file limits.

#### Scenario: Local aliases
- **WHEN** a feature defines related response, request, query or entity aliases in its own types directory and uses them in its services or hooks
- **THEN** the check accepts the imports without requiring one file per alias, a barrel or a parallel service tree
- **AND** two features can use the same schema component independently without importing each other's private types

#### Scenario: Bypassing the owner
- **WHEN** code accesses the generated module from a service, component, page, shared model or design-system module, imports it as a value, or forwards the raw schema through another module
- **THEN** verification fails with the source location and guidance to define a named alias under the consuming feature's types directory
- **AND** alternate import syntax, lazy loading, alias traversal and re-exports cannot circumvent the rule

#### Scenario: Reintroducing a handwritten response
- **WHEN** a production feature passes an inline object declaration or explicit `any` as the expected response to the shared API reader or an injected instance of it
- **THEN** verification rejects the call and identifies the local type alias location
- **AND** unrelated generic calls and test doubles remain valid

#### Scenario: Runtime validators stay in shared HTTP
- **WHEN** shared HTTP uses the generated response validators without importing feature code or the generated type declarations
- **THEN** verification permits the dependency and keeps the existing public HTTP helpers available
- **AND** verification rejects direct validator access or re-exports from application features, shared models, UI and public barrels

#### Scenario: Generated file visibility
- **WHEN** the verifier inventories both generated modules and adjacent authored code
- **THEN** only the two designated outputs are exempt from the authored file count within these directories
- **AND** both remain subject to dependency resolution and freshness verification, with typechecking for declarations and execution tests for validators
- **AND** an eighth authored file still fails the directory limit

### Requirement: API service return type verification
The architecture check SHALL require production feature requests that return data to run in the owning feature's `services/` directory. It MUST verify that the function making the request explicitly returns a promise of the same feature-local, schema-derived response alias used by the HTTP call. This applies to shared and injected readers.

#### Scenario: An endpoint service declares its output
- **WHEN** a service uses the same local response alias in its explicit return type and HTTP call
- **THEN** verification accepts that service and allows its callers to infer the result
- **AND** passing a reader into the service for testing or cancellation does not count as making a request

#### Scenario: The return type is missing or disconnected
- **WHEN** a service supplies only the HTTP generic, returns a handwritten copy, or declares a different alias from the one requested
- **THEN** verification fails at the service function even if TypeScript can infer a structurally compatible result
- **AND** the diagnostic identifies the expected feature alias and return annotation

#### Scenario: A downstream annotation bypasses the service
- **WHEN** a hook or component directly requests endpoint data and types the result in local state or a cast
- **THEN** verification directs the author to put the request and its explicit return type in the feature service

### Requirement: Repository guidance for API typing
The repository SHALL provide an original Tea Taster skill for adding and correcting schema-derived types and runtime validators. Agent guidance and OpenSpec SHALL direct API work to the skill while preserving frontend skill order and backend review rules. The architecture check MUST detect missing or broken guidance offline.

#### Scenario: Starting from a caller or serializer
- **WHEN** a contributor starts at the root, frontend, backend or OpenSpec instructions for an API change
- **THEN** the guidance leads to the local skill, generation and comparison commands, feature ownership rules and verification procedure
- **AND** examples trace an actual Tea Taster operation from the development schema through a local alias, an explicit API service return type, its caller and tests

#### Scenario: Unexpected schema
- **WHEN** generated types omit an operation, imply an absent body, show the wrong media type, list shape, pagination, request serializer, computed field or polymorphic value, or disagree with a working service
- **THEN** the skill explains how to distinguish a valid contract from stale output or a backend description error
- **AND** it directs the contributor to the owning route, view or serializer, the appropriate verification and regeneration steps, and the review required for a contract correction

#### Scenario: Investigating a runtime violation
- **WHEN** a contributor needs to diagnose a validation failure or change the validation mode
- **THEN** the skill demonstrates generation and comparison of both outputs, contract selection, strict rejection, warning behavior, explicit opt-out and safe reproduction without real account data
- **AND** it shows how to verify the effective mode, read coverage gaps, test a fix and remove an obsolete exception

#### Scenario: Tea Taster compatibility checklist
- **WHEN** a contributor follows the skill's drf-spectacular reference
- **THEN** it covers nullable session composition, untyped wheel roots and optional revision, public field omissions, optional and nullable fields, consent and revision requirements, sharing and save conflicts, save receipts and submission invariants
- **AND** it distinguishes documented empty successes, legitimate response variants, application-only invariants, validator limitations and confirmed backend description errors
- **AND** each verified workaround names its scope, owner, evidence, positive and negative examples and removal condition

#### Scenario: Completing a feature that changes the API
- **WHEN** an agent plans or implements a feature affecting an endpoint
- **THEN** the repository guides, API skill and OpenSpec workflow require independent validator unit tests and a strict real-endpoint check after regeneration and before completion
- **AND** the skill shows how to add a valid fixture, a failing control and a real request and record their results against the current candidate

#### Scenario: Broken setup
- **WHEN** the skill, a required reference, an instruction link or a documented npm entry point is missing or inconsistent
- **THEN** the architecture check fails locally and in pull requests with the affected path and a corrective action
- **AND** the check does not need the development API or access to another repository
