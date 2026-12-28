# Spec Delta

## MODIFIED Requirements

### Requirement: Shared navigation drawer
Pages using the app header SHALL show a menu button and the configured home link on the left and language and account controls on the right. The menu SHALL open a full-height left drawer above a dimmed page.

#### Scenario: Member destinations
- **WHEN** a member opens the drawer on home
- **THEN** a leading X close action and the branded home link sit above three member destinations, Tasting history with a history icon, My teas with a leaf icon, then Account with an initial
- **AND** the brand closes the drawer and follows the same home link as the navbar
- **AND** the destinations navigate to `/`, `/collection` and `/account` respectively, closing the drawer and marking the current destination with a tinted rounded row and accessible current state
- **AND** the header has a hamburger icon and no duplicate My teas link, and the drawer omits Library and Trash
- **AND** Local drafts and legal links remain reachable separately from the three member destinations

#### Scenario: Drawer size and overflow
- **WHEN** a member opens the drawer at 1440 × 900
- **THEN** it occupies the left 300 px from top to bottom and the rest of the page is dimmed
- **WHEN** the viewport narrows or becomes shorter than the contents
- **THEN** the drawer fits within the visible width and scrolls vertically as needed to reach Close and every destination

#### Scenario: Guest and unresolved sessions
- **WHEN** a guest opens the drawer
- **THEN** Home and Start are available without private library or Account destinations
- **WHEN** session lookup is pending or fails
- **THEN** private destinations and guest start actions stay unavailable until resolved, with Retry session on failure

#### Scenario: Keyboard and touch navigation
- **WHEN** a user opens the drawer over a filtered list or edited tasting
- **THEN** focus moves inside and the underlying page is inert
- **WHEN** the user presses Escape, activates Close or taps the backdrop
- **THEN** the drawer closes, focus returns to its trigger and the page retains its filters, scroll position and edits
