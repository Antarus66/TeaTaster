## MODIFIED Requirements

### Requirement: Shared application presentation
Every browser application screen and overlay SHALL use the same design-system colors, typography, controls and interaction states, including public results, private details, Trash and failure paths.

#### Scenario: Common shell
- **WHEN** a signed-in user moves from history to My teas, a tasting, its review and Trash
- **THEN** the brand, headings, actions, links, fields, panels and status messages use the same visual roles throughout
- **AND** history and My teas share the centered 880 px desktop list treatment with responsive side margins and expose their archives in right drawers
- **AND** the guest entrance and full-width workspace retain their distinct proportions

#### Scenario: Overlay and recovery parity
- **WHEN** a user opens the language picker, account menu, sign-in chooser, draft conflict prompt, assignment matrix, privacy drawer or purge confirmation
- **THEN** the surface, controls, separators, errors and focus indicators follow the common theme
- **AND** keyboard dismissal returns focus to the invoking control when it remains available
- **AND** retry, cancel and destructive actions keep their existing effects and remain reachable on short screens

#### Scenario: Public and unavailable results
- **WHEN** a visitor opens a public link with a loading, available or unavailable result
- **THEN** the language selector, content, status and wheel have the same appearance as their private counterparts
- **AND** no member navigation or account controls appear

#### Scenario: Preserve the wheel
- **WHEN** a user compares a live selection with its saved history and review
- **THEN** flavor colors follow the corresponding version, all wheel labels use the shared wheel typeface and the guest preview and Full wheel stay entirely visible without magnification controls

#### Scenario: Consistent labels across wheel views
- **WHEN** a user views the guest, live, saved or public wheel at desktop or phone size in either supported language
- **THEN** all wheel labels use Source Sans 3, with uppercase families and subgroups at weight 400 and larger family names
- **AND** choices use weight 450 at rest, 525 on unselected hover and 700 when selected, preserving sizes, orientation and arc fitting
- **AND** changing language preserves choice IDs, selection emphasis, keyboard focus behavior and read-only restrictions

#### Scenario: Consistent projection lettering and responsive tabs
- **WHEN** a viewer changes from Full wheel to either projection on a live, saved or shared tasting
- **THEN** the complete outer ring retains the original label font, size in wheel units, spacing, fitting and sector order before the camera transform
- **AND** the top tabs remain available without displacing navigation, language selection or applicable account actions
- **WHEN** English or Ukrainian controls would collide in a single header row
- **THEN** the three tabs move together into their own top row, leaving the full wheel fitted and the active panel independently scrollable without horizontal document scrolling
- **AND** a language, size or orientation change retains the chosen view, stable aroma identity, filters and in-progress edits

## ADDED Requirements

### Requirement: Privacy drawer
The system SHALL present the owner’s sharing and local recovery controls in one responsive side drawer using shared design controls in English and Ukrainian.

#### Scenario: Owner manages privacy
- **WHEN** an owner opens Privacy on a saved result at desktop or phone width
- **THEN** the drawer shows status, note consent and either creation or copy and revoke controls above draft status, expiry, sign-out preference and applicable removal controls
- **AND** the owner can reach each action by keyboard and touch without horizontal scrolling

#### Scenario: Confirm or recover
- **WHEN** the owner requests revocation or draft removal
- **THEN** an inline confirmation describes the loss, cancellation preserves state and focus returns to an available control
- **AND** pending actions prevent duplicate submissions, failure offers accessible recovery without false success, and Escape closes the drawer and restores focus

#### Scenario: Draft without a saved result
- **WHEN** a user has local work but no saved result
- **THEN** the same draft controls are reachable without creating a remote record or exposing sharing controls, with sign-out preferences limited to members
