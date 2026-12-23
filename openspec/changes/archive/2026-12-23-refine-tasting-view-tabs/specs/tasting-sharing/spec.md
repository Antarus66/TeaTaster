# Spec Delta

## MODIFIED Requirements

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
