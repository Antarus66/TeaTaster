# Spec Delta

## ADDED Requirements

### Requirement: Application paper background
Every Tea Taster frontend page and its Storybook preview SHALL use the same local repeating paper texture as the tasting workspace over the semantic paper color.

#### Scenario: Consistent canvas
- **WHEN** a visitor navigates between guest, history, collection, live tasting, saved tasting, trash and public pages at desktop or phone size
- **THEN** the header and exposed page background retain the paper grain through loading, empty and error states
- **AND** cards, fields and dialogs retain their own legible surface colors

#### Scenario: Administration
- **WHEN** a visitor opens the administration login or an administrator opens a management screen through the gateway
- **THEN** the same paper grain appears over the active admin theme without changing the controls or access rules
