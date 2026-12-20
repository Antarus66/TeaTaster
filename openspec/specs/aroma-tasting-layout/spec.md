# aroma-tasting-layout Specification

## Purpose

Keep aroma selection and chosen aromas accessible together on a viewport-sized tasting screen.

## Requirements

### Requirement: Viewport-sized tasting screen
The tasting screen SHALL fit the visible viewport without document scrolling and adapt when the viewport changes size.

#### Scenario: Opening or resizing the tasting screen
- **WHEN** the user opens or resizes the tasting screen
- **THEN** the page fits the viewport without document scrolling and the aroma wheel remains within its available area

### Requirement: Transparent overlay header
The header SHALL remain fixed and transparent above the page content without increasing the page height.

#### Scenario: Viewing the tasting screen
- **WHEN** the tasting screen is displayed
- **THEN** the header overlays the content and its controls remain usable

### Requirement: Persistent selected aromas
The selected aroma area SHALL remain visible to the right of the wheel, or below it on portrait screens narrower than 600 CSS pixels, and allow selected aromas and inner descriptors to be removed. Each selected choice SHALL have one localized chip and a visibly heavier label with the same border as a hovered choice across all three rings in overview and zoom.

#### Scenario: Preview and selection
- **WHEN** a pointer hovers over an unselected choice
- **THEN** the choice shows a bold label, gold tint and thin brown border without changing picks
- **AND** moving away clears the preview
- **WHEN** the choice is selected
- **THEN** its label becomes extra bold and the border keeps the hover thickness even after the pointer moves away

#### Scenario: Wheel focus
- **WHEN** a taster clicks or taps a choice or zooms into a family
- **THEN** no blue focus rectangle or tap highlight appears
- **AND** keyboard navigation retains a visible focus indicator

#### Scenario: Selecting an aroma
- **WHEN** the user selects an aroma on the wheel
- **THEN** its chip appears in the selection area and can be removed

#### Scenario: Full-height wheel and infusion controls
- **WHEN** the viewport has room for a right panel
- **THEN** the tracking and save controls appear above the chip rows on the right
- **AND** the centered SVG fills the height between the header and an equal bottom margin whenever width permits, regardless of tracking state

#### Scenario: Stable centered wheel
- **WHEN** a taster adds or removes choices
- **THEN** the wheel stays centered on both viewport axes and keeps its diameter
- **AND** chips wrap into rows aligned with the vertical midpoint to the right of the wheel, with the narrow portrait layout retaining its rows below the wheel

#### Scenario: Selection exceeds available space
- **WHEN** selected chips exceed the space available for the selection area
- **THEN** the selection area stays in position and all chips remain reachable through scrolling within that area without scrolling the page

#### Scenario: Picking across rings
- **WHEN** a taster clicks or taps Лимон, Солодкий and Свіжий and picks Лимон again
- **THEN** Лимон returns to normal and its chip disappears while Солодкий and Свіжий remain bold with one chip each

#### Scenario: Changing language and size
- **WHEN** the taster switches between Ukrainian and English and resizes the window
- **THEN** selected labels stay bold and chips show the same choices in the active language without clipping or overlap on the wheel

#### Scenario: Removing a choice
- **WHEN** the taster removes a chip from any ring
- **THEN** its label immediately returns to normal weight and other selections stay bold

### Requirement: Printed wheel overview
The tasting screen SHALL reproduce the face of the card in `examples/tea-room-aroma-wheel-uk.jpg` as a true circle with the same clockwise order, muted sector colors, hairline dividers, uppercase radial typography, narrow family band, two inner descriptor rings, blush left semicircle and central framed Tea Room teapot.

#### Scenario: Ukrainian overview
- **WHEN** a taster opens the Ukrainian wheel
- **THEN** berries begin at twelve o’clock, flowers end at six, sweets finish at twelve, and all 120 aromas appear once in the outer band of 14 families
- **AND** the inner rings show all 10 taste and texture words and 12 character words in the positions shown on the card

#### Scenario: Nested and direct choices
- **WHEN** the overview shows sweets
- **THEN** caramel, coffee and dark chocolate are directly selectable at the same radial depth and the sugar and cocoa subgroup captions span their respective leaves

### Requirement: Aged paper background
The tasting page SHALL show warm ivory paper like the card with subtle grain and irregular translucent tea stains, keeping labels legible and controls operable.

#### Scenario: Paper behind the wheel
- **WHEN** a taster views the full circle
- **THEN** the paper continues through the unprinted areas and margins with visible tea marks away from dense lettering, without the photographed countertop or camera perspective

### Requirement: Wheel navigation
The wheel SHALL support magnifying a family and returning to the overview without selecting groups or losing picks.

#### Scenario: Narrow screen
- **WHEN** a taster focuses fruit on a phone, selects lemon and returns to the overview
- **THEN** fruit labels enlarge for inspection, lemon remains selected on return, and the header and selection chips remain usable without page scrolling
