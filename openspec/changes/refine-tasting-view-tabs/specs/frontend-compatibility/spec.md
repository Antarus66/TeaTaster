# Spec Delta

## MODIFIED Requirements

### Requirement: Responsive page layout
Guest home, member history, the tasting workspace, My teas and their menus SHALL adapt to available space in English and Ukrainian. Desktop measurements apply to the 1440 × 900 CSS pixel reference at default zoom. Other sizes SHALL reflow without horizontal document scrolling, clipped actions or overlapping targets.

#### Scenario: Desktop header
- **WHEN** a user opens any of these pages at the reference size
- **THEN** a 48 px header places the menu button and brand at the left and the globe and account control at the right, with 16 px outer insets
- **AND** the header retains its bottom rule except when the tasting view tabs are present, in which case only the tab group has a baseline

#### Scenario: Reflow and zoom
- **WHEN** a user resizes between 320 and 1920 CSS pixels wide, rotates a device or zooms a 1440 × 900 browser window to 200%
- **THEN** the header controls, page content and open editors remain reachable by keyboard and touch, with visible focus and no loss of entered values or selections
- **AND** wide filter labels and the infusion matrix scroll within their own regions while surrounding content fits the viewport width

#### Scenario: Short viewport and on-screen keyboard
- **WHEN** an on-screen keyboard reduces the available height during entry
- **THEN** the active field and any associated error can be brought into view, and submit, cancel or retry actions remain reachable by scrolling the page or the active panel as appropriate
