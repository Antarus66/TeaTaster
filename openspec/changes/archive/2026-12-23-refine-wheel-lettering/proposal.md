# Proposal

## Why

Small wheel labels look crowded, especially when a selection combines a Black face with an outline. A clearer difference between regular, hover and selected letters should make a pick easy to find without closing the spaces inside letters.

## What Changes

- Adopt [Wheel lettering A, revision 1](http://127.0.0.1:6169/?path=/story/pages-prototypes-wheel-lettering--a) (`pages-prototypes-wheel-lettering--a`). Render uppercase families and subgroups in Lora 400 and individual aromas, characters and tastes in Source Sans 3.
- Use weights 450 at rest, 585 on hover and 720 when selected. Remove the letter outline while keeping the sector border, tint and focus feedback. Increase spacing and give short radial aromas more room.
- Apply these roles across English and Ukrainian guest, live, saved and public wheels, including the offline catalog. Keep existing wheel geometry, labels, versioned colors, chips and all non-wheel typography.
- Extend shared tokens and permanent Storybook examples first. Compare production to the selected [reference views](design.md) and check legibility, interaction and fallback before retiring the preview.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-tokens` — Replace the single Fira Sans Condensed role with locally supplied category and choice roles.
- `frontend-compatibility` — Use the pair consistently across wheel views and languages.
- `aroma-tasting-layout` — Define the three choice weights and keep sector feedback separate from letter strokes.
- `tasting-wheel` — Update the preserved choice weights and outer label fit while keeping the category hierarchy.

## Impact

Frontend only. No schema, API, saved data or catalog migration. Include font licenses and verify actual rendered glyphs, browser journeys and reviewed visual references.

**Parallel implementation.** No external prerequisites are known. This change owns wheel typography in `frontend/design-system/tokens/`, `components/degustation/aroma-circle/` under frontend, associated tests and wheel stories. Asset preparation and recording the reference can proceed independently. Verify shared roles before renderer work. `extract-scroll-panel-and-ink-landscapes` owns scrolls and artwork. `refine-infusion-assignment-dialog` owns the assignment UI. Both can proceed against unchanged wheel props. Serialize edits to `Components.md`, `LiveTasting.stories.tsx`, shared spec sections and visual references. Preserve each feature's changes and review combined boards after integration.
