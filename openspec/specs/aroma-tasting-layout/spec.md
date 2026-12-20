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
The selected aroma area SHALL remain visible at the bottom of the tasting screen and allow selected aromas to be removed.

#### Scenario: Selecting an aroma
- **WHEN** the user selects an aroma on the wheel
- **THEN** its chip appears in the bottom selection area and can be removed

#### Scenario: Selection exceeds available space
- **WHEN** selected chips exceed the space available for the selection area
- **THEN** the selection area stays at the bottom and all chips remain reachable through scrolling within that area without scrolling the page
