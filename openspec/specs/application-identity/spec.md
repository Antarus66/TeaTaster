# application-identity Specification

## Purpose

Keeps the public product name and contacts consistent across the service while preserving legal identity and records.

## Requirements

### Requirement: Public identity
The application SHALL use one validated public profile for the display name, canonical origin, support address and privacy address. Operator identity SHALL remain independent.

#### Scenario: Default profile
- **WHEN** the default build loads a member page and a public tasting
- **THEN** both use the current Tea Taster name and matching metadata

#### Scenario: Alternate profile
- **WHEN** a valid second name and origin replace the working values
- **THEN** current headers, metadata and newly published documents use the approved values
- **AND** the owner, private settings and any unrelated third-party attribution remain unchanged

#### Scenario: Invalid production values
- **WHEN** an origin contains credentials, a path or a non-HTTPS scheme, or a required contact is missing
- **THEN** the release check fails without publishing the invalid value

### Requirement: Stable records
Changing the display name SHALL preserve existing identifiers, storage keys, routes, accepted versions and their exact contents.

#### Scenario: Rename on the same origin
- **WHEN** an owner reopens a draft and an old agreement after a display name change
- **THEN** the existing account, draft and share references still resolve
- **AND** the original agreement retains its previous name, effective date and digest

#### Scenario: Secret isolation
- **WHEN** the build receives credentials alongside public inputs
- **THEN** neither generated metadata nor public profile output includes the credentials
