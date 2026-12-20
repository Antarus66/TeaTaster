# Design

## Context

The shared layout renders a sticky MUI app bar in document flow. The tasting page renders a 700px sunburst with 25px padding and a 600px-wide chip list. The chart library accepts numeric width and height, so CSS alone does not resize its drawing.

## Goals / Non-Goals

**Goals:** Maintain usable header, chart and selections across viewport changes, including mobile browser viewport changes.

**Non-Goals:** Changing aroma selection, chart navigation, authentication or other page content.

## Decisions

- Use a transparent fixed header with appropriate foreground contrast and stacking order. Account for header controls in the tasting layout so the chart is not obstructed; review shared-layout effects on the home page.
- Give the tasting page a dynamic viewport-height flex or grid layout. Measure the available chart region with ResizeObserver and size the square sunburst to fit its width and height, allowing for chart labels and padding. This addresses viewport and selection-area changes that fixed dimensions or viewport-width-only CSS cannot.
- Anchor the chip area to the bottom using the page layout. Cap its height and allow internal scrolling when needed, preserving access to every selection while preventing document scrolling. Respect safe-area insets.
- Keep chart event handlers and localization intact when resizing; avoid unnecessary chart recreation when selection state alone changes.

## Risks / Trade-offs

- [Very small viewports and many chips compete for space] → Cap the chip area and check wheel visibility and usability on narrow and short screens.
- [A transparent header can reduce contrast or overlap other pages] → Verify header controls and affected pages against their backgrounds.
- [Sunburst labels extend beyond the SVG] → Reserve padding and test the rendered chart at small sizes.
