# Proposal

## Why

The tall tasting form competes with the fine detail of the wheel. Switching infusions on the right while entering brewing values on the left separates a choice from the fields it controls.

## What Changes

Adopt Storybook `pages-prototypes-tasting-details--c-2`, C2 revision 2.

- Compact the live form, put New tea beside the Tea label and align brewing values in a single editable column.
- In three columns, place tracking and the infusion stepper immediately above brewing on the left. Keep the wheel fixed and reserve the right panel for Selections grouped by infusion.
- Remove the manual Edit infusions action at every width. Correct individual occurrences with the wheel and chips. Keep the automatic assignment prompt when enabling tracking with unassigned picks.
- Preserve phone shortcuts, the switch between Details and Selections, and full touch targets.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` — Compact field layout, panel ownership and independent scrolling.
- `infusion-selection` — Responsive tracking placement, corrections and assignment entry.

## Impact

Frontend only. Drafts, saved tastings, wheel rendering, network contracts and dependencies stay unchanged. Extend shared controls first, then verify the integrated form through permanent bilingual Storybook examples and browser journeys.

**Parallel implementation.** No hard prerequisite. This change owns live form density, control placement and removal of the manual action in `frontend/pages/new-degustation.tsx`, `components/{Save,Metadata,Tracking}.tsx` under frontend, their layout, stories and tests. Serialize shared edits and reconcile overlapping requirements before integration and archive.

- `page-infusion-assignment-matrix` owns the dialog and paging. Its manual entry scenario conflicts with this decision. Keep its automatic path, coordinate Tracking, translations and journeys, and remove manual entry expectations from the merged contract.
- `style-tasting-workspace-as-hanging-scrolls` owns panel decoration. Preserve its artwork while giving this change precedence on placement, field layout and the Selections heading. Merge workspace regions and live stories together.
- `adopt-tea-taster-typography` owns font roles and `enable-whole-chip-removal` owns chip interactions. Both can proceed independently. Coordinate token generation, shared styles, browser fixtures and visual references after integration.
