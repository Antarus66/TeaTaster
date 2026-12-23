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
A public tasting link SHALL provide the same read-only Details and Selections panels, fitted historical wheel, count-free selectable rows, optional inline readings and responsive layout as private review. The header SHALL offer the same three view tabs and language selection without private navigation. The workspace SHALL omit owner actions and their reserved space.

#### Scenario: Anonymous or signed-in visitor
- **WHEN** a visitor opens a public tasting, selects an infusion, changes language and rotates the screen
- **THEN** the displayed chips, highlights, tea details and measurements reflect only that public result, without repeated measurements or missing-value placeholders, with zoom and reset available only for projections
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

#### Scenario: Anonymous inspection and revocation
- **WHEN** a visitor switches from Full wheel to Taste profile and 3D
- **THEN** the same public observations determine angles, heights and strengths with the same level 4 fallback, filters and display defaults as private review
- **AND** the visitor can trace, select individual infusions or All and rotate without an account, any new private data request or any route to scoring or editing
- **WHEN** revalidation reports the result unavailable during inspection
- **THEN** the plot, names, hints, controls and table disappear with the result and the localized unavailable state takes their place

### Requirement: Public aroma intensity
An available public tasting SHALL expose the same saved per-occurrence intensities and read-only badges as its private result. The public response SHALL contain only the visible saved groups, with no draft information, hidden assignments or additional account data.

#### Scenario: Anonymous review
- **WHEN** a visitor opens a public link to a tasting with Lemon at 4 in infusion 1 and at 2 in infusion 2
- **THEN** the public groups and read-only chips show both values on their respective occurrences, and any unrated aroma remains plain
- **AND** changing language or filtering the wheel keeps those values intact without an intensity editor, private request or draft access

#### Scenario: Access follows the tasting
- **WHEN** a shared tasting is trashed or permanently deleted
- **THEN** the public link reveals no result or intensities under the existing availability rules
- **WHEN** a trashed tasting is restored
- **THEN** the original link shows its original strengths again
