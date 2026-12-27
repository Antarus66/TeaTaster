# Spec Delta

## ADDED Requirements

### Requirement: Conditional grant changes
The active owner's sharing representation SHALL have a strong ETag even while private. Every issue, consent change and revocation MUST require proof of the specific version reviewed. All supported writers SHALL use If-Match, with a matching X-Share-Revision accepted as a temporary v1 compatibility input only.

#### Scenario: An old issue arrives after withdrawal
- **WHEN** a delayed issue arrives after revocation, replacement or a trash and restore cycle
- **THEN** missing proof returns 428 and a stale If-Match returns 412 without creating a grant
- **AND** a legacy v1 revision mismatch returns 409 and no prior URL becomes valid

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
- **WHEN** a wildcard, malformed proof or both header forms are sent
- **THEN** the service rejects the request with 400 without mutation

#### Scenario: Denial precedence
- **WHEN** the actor lacks a valid session, anti-forgery proof or owner access
- **THEN** the service denies access before disclosing version or grant state
- **WHEN** an authorized owner submits stale proof with malformed consent
- **THEN** the precondition failure takes precedence over consent parsing and no write occurs
