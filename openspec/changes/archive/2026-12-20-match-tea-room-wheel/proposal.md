# Proposal

## Why

The current wheel hides nested aromas until a taster zooms in. The Tea Room card ([reference withdrawn](../../../../docs/ip-audit.md#wheel-provenance)) shows every aroma together and lets the eye move inward from specific aromas to taste, texture and character.

## What Changes

- Reproduce the printed wheel on the tasting page, including its muted sectors, fine rules, radial labels, inner rings and teapot emblem. Add subtle tea stains to aged ivory paper.
- Show all 120 aromas together while keeping the hierarchy, family zoom and subgroup captions.
- Add the card’s 10 taste and texture descriptors and 12 character descriptors in Ukrainian and English. All 142 choices support bold selection and removable chips.
- Keep selections visible across zoom, resizing and language changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` covers the printed wheel, paper background and synchronized selection across all rings.

## Impact

Changes affect the tasting route, AromaCircle, chip presentation, wheel data, locale files and chart dependencies. Use React SVG with existing D3 geometry in place of sunburst-chart. Storage, history, authentication and other routes stay outside this change.
