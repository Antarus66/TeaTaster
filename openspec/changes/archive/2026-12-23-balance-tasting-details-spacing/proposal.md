# Proposal

## Why

Track infusions feels crowded beneath Notes. The line above Save tasting adds a second visual break where the landscape and button already separate the action from the form.

## What Changes

- Adopt approved B, revision 1, `pages-prototypes-details-spacing--b`. In the wide member form at heights of 781 px and above, give the Notes divider 18 px on each side, moving tracking down 12 px.
- Remove the line above Save tasting across wide layouts while preserving the button position in the reference view and the draft guidance.
- Keep short desktop tracking spacing, phone layouts, guest guidance, Selections and interactions unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` — Refine the compact live tasting details requirement for vertical spacing and the Save footer.

## Impact

Reuse shared Scroll styles and spacing tokens. Compare permanent Live tasting stories with the approved captures and verify responsive layout and browser journeys. No data, API or dependency changes.

**Parallel implementation.** No known prerequisites. This change owns the member form rules in `frontend/design-system/Scroll.module.css`, related layout checks and the temporary DetailsSpacingPrototype story. `refine-wheel-lettering` owns wheel rendering and typography stories and can proceed independently. Coordinate any shared edits to `frontend/stories/LiveTasting.stories.tsx` and merge separate requirements in `aroma-tasting-layout` during archive. Review combined screenshots by region.
