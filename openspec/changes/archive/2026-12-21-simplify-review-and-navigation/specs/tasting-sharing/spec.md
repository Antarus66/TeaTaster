# Spec Delta

## MODIFIED Requirements

### Requirement: Public review presentation
A public tasting link SHALL provide the same count-free infusion rows, optional inline readings, responsive layout and fitted wheel as private review with a language control and no private chrome or mutation actions.

#### Scenario: Anonymous or signed-in visitor
- **WHEN** a visitor opens a public tasting, selects an infusion, changes language and rotates the screen
- **THEN** the displayed chips, highlights, tea details and measurements reflect only that public result, without zoom actions, repeated measurements or missing-value placeholders
- **AND** the page makes no session, private tasting, current wheel or draft requests, exposes no owner identity and leaves local drafts untouched
- **AND** navigation to private records, editing, sharing, trash and Taste again are absent

#### Scenario: Previously visible result becomes unavailable
- **WHEN** the owner trashes the result and the visitor returns to the page
- **THEN** revalidation replaces the review with the localized unavailable state
- **AND** restoration allows the same link to show the review again after revalidation
