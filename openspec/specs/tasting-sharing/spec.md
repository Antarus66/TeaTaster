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

### Requirement: Public review presentation
A public tasting link SHALL provide the same read-only Details and Selections panels, fitted historical wheel, count-free selectable rows, optional inline readings and responsive layout as private review. The header SHALL offer language selection without private navigation. The workspace SHALL omit owner actions and their reserved space.

#### Scenario: Anonymous or signed-in visitor
- **WHEN** a visitor opens a public tasting, selects an infusion, changes language and rotates the screen
- **THEN** the displayed chips, highlights, tea details and measurements reflect only that public result, without zoom actions, repeated measurements or missing-value placeholders
- **AND** the page makes no session, private tasting, current wheel or draft requests, exposes no owner identity and neither reads nor writes local drafts
- **AND** navigation to private records, editing, sharing, trash and Taste again are absent

#### Scenario: Previously visible result becomes unavailable
- **WHEN** the owner trashes the result and the visitor returns via window focus or page restoration
- **THEN** revalidation replaces the review with the localized unavailable state
- **AND** restoration allows the same link to show the review again after revalidation

#### Scenario: Shared layout on desktop and phone
- **WHEN** a visitor selects a numbered row on desktop, narrows the same page to phone width and switches between Details and Selections
- **THEN** the same infusion stays selected, with all rows and their readings available in Selections and only its choices highlighted on the wheel
- **AND** the phone pane uses the space freed by the absent owner footer
- **WHEN** the visitor opens an untracked result
- **THEN** a single read-only chip set and any session readings appear without infusion filters or owner controls
