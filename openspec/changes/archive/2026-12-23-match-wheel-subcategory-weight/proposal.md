# Proposal

## Why

Bread, Cocoa, Lactic and Saccharine currently appear heavier than Sweets. Matching the two rings’ font weight lets the larger family names establish the hierarchy.

## What Changes

- Adopt the selected Option A, Matching weight (`pages-prototypes-subcategory--a`, revision 1). Change all subgroup labels from 650 to 400 on live, saved and shared wheels.
- Keep uppercase lettering, current sizes, fitted arc lengths, positions and colors. Preserve every selectable label and its interaction states.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` — Update Concentric wheel labels to require regular weight for both family and subgroup names.

## Impact

Reuse the existing design-system ArcLabel and shared wheel renderer. Update the label tests and permanent Storybook coverage, then verify both languages on phone and desktop. No catalog, stored tasting, API or dependency changes.
