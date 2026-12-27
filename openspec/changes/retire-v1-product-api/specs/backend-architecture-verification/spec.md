# Spec Delta

## MODIFIED Requirements

### Requirement: Reviewed API changes and regression coverage
Verification MUST preserve the original API evidence and compare each candidate with the reviewed differences for each supported version. It SHALL detect unexpected changes to routes, methods, schema, status, headers, body, data effects and access. An operation count alone SHALL never establish coverage.

#### Scenario: An intentional correction
- **WHEN** a reviewed API correction changes an old response or deliberately rejects a formerly accepted write
- **THEN** the original behavior remains reproducible, the new expectation is independently specified and the candidate proves both the corrected behavior and preservation of unaffected cases
- **AND** an unexplained difference, obsolete exception or missing case blocks acceptance

#### Scenario: New regression cases
- **WHEN** the candidate is checked against delayed saves, stale purge confirmations, stale sharing, repeated archives, identity reads, creation locations, method metadata and schema errors
- **THEN** each case has observed evidence and an independent failure control
- **AND** missing, skipped or duplicate required checks fail even when total test counts increase

#### Scenario: Installed data and rollback
- **WHEN** an upgrade or reversal is rehearsed against populated disposable installations
- **THEN** the evidence distinguishes compatible reads and writes from deliberately refused legacy requests, verifies original and newly written data and prevents a fallback that can bypass purge or grant safeguards

#### Scenario: An accepted gap becomes a documented failure
- **WHEN** a changed draft produces a 409 problem or a stale grant change produces a 412 problem
- **THEN** the matching contract checks the real error body and rejects an invalid detail, and the caller still receives the original failed HTTP status
- **AND** the stale v1 revision 409 remains a historical check in the protected overlap fixture. It cannot authorize a legacy operation or validator in the active release
- **AND** an obsolete gap allowance, missing validator execution or skipped case fails verification

#### Scenario: The source and generated outputs disagree
- **WHEN** the served schema, generated types or runtime validators disagree with the candidate used by a feature
- **THEN** the feature remains incomplete even if a different local checkout passes, the discrepancy is explained by an uncommitted serializer or the consumer still typechecks
- **AND** a runtime change with identical schema bytes still requires new real endpoint evidence
