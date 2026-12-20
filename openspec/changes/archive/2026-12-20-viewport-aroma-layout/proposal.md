# Proposal

## Why

The header currently adds to the page height and the fixed-size aroma wheel pushes the selected aromas out of view. A viewport-sized tasting screen keeps the wheel and selections accessible together.

## What Changes

- Overlay a transparent, fixed header without adding to document height.
- Size the aroma wheel to the available viewport space.
- Keep selected aroma chips in a bottom-aligned, accessible area without scrolling the page.

## Capabilities

### New Capabilities

- `aroma-tasting-layout`: Viewport-sized aroma selection screen with persistent access to selected aromas.

### Modified Capabilities

None.

## Impact

Shared header and layout, new degustation page, aroma wheel and selected aroma list. No API or data changes.
