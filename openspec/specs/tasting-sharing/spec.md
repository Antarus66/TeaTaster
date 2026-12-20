# tasting-sharing Specification

## Purpose

Permanent read-only links for individual tastings.

## Requirements

### Requirement: Owner-issued link
A tasting SHALL be private by default. Only its owner SHALL be able to request a permanent, non-expiring public read-only URL for an active session.

#### Scenario: Repeated request
- **WHEN** the owner requests a link twice for the same tasting
- **THEN** both requests return the same URL with no expiration, rotation or revocation controls

#### Scenario: Unauthorized generation
- **WHEN** a different member attempts to share a private session
- **THEN** the request fails without creating or returning a link

### Requirement: Public result
Anyone with the URL SHALL be able to view only the associated tea details, timestamp, tasting results, brewing values, infusion assignments and historical wheel with its filters.

#### Scenario: Anonymous visitor
- **WHEN** a signed-out visitor opens a valid link
- **THEN** the page shows the result without the owner's name, account identifiers, other records or mutation actions

#### Scenario: Public modification
- **WHEN** a visitor attempts to edit using the link
- **THEN** the server refuses the write

### Requirement: Link lifecycle
Public availability SHALL follow the session's deletion state.

#### Scenario: Trash and restore
- **WHEN** the owner trashes the session then restores it
- **THEN** the link becomes unavailable immediately and the same URL works again after restoration

#### Scenario: Permanent deletion
- **WHEN** the owner permanently removes the trashed tasting
- **THEN** the old URL produces the same unavailable response as an unknown token
