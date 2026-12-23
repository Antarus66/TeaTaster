## MODIFIED Requirements

### Requirement: Shared application presentation
Every browser application screen and overlay SHALL use the same design-system colors, typography, controls and interaction states, including public results, private details, Trash and failure paths.

#### Scenario: Common shell
- **WHEN** a signed-in user moves from history to My teas, a tasting, its review and Trash
- **THEN** the brand, headings, actions, links, fields, panels and status messages use the same visual roles throughout
- **AND** history and My teas share the centered 880 px desktop list treatment with responsive side margins and expose their archives in right drawers
- **AND** the guest entrance and full-width workspace retain their distinct proportions

#### Scenario: Overlay and recovery parity
- **WHEN** a user opens the language picker, account menu, sign-in chooser, draft conflict prompt, assignment matrix, share dialog or purge confirmation
- **THEN** the surface, controls, separators, errors and focus indicators follow the common theme
- **AND** keyboard dismissal returns focus to the invoking control when it remains available
- **AND** retry, cancel and destructive actions keep their existing effects and remain reachable on short screens

#### Scenario: Public and unavailable results
- **WHEN** a visitor opens a public link with a loading, available or unavailable result
- **THEN** the language selector, content, status and wheel have the same appearance as their private counterparts
- **AND** no member navigation or account controls appear

#### Scenario: Preserve the wheel
- **WHEN** a user compares a live selection with its saved history and review
- **THEN** flavor colors follow the corresponding version, all wheel labels use the shared category and choice typefaces according to their roles and the entire wheel stays visible without magnification controls

#### Scenario: Consistent labels across wheel views
- **WHEN** a user views the guest, live, saved or public wheel at desktop or phone size in either supported language
- **THEN** families and subgroups use Lora 400 and choices use Source Sans 3 at 450 normally, 585 on interactive unselected hover and 720 when selected, preserving sizes, orientation and arc fitting
- **AND** changing language preserves choice IDs, selection emphasis, keyboard focus behavior and read-only restrictions
