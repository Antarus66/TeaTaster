# Proposal

## Why

Selected aromas currently end flush with the wheel. Extending the whole segment makes picks easier to spot while preserving the original color and outline.

## What Changes

- Adopt the approved C3 revision 3, `pages-prototypes-wheel-border--c-3` in `frontend/stories/WheelBorderPrototype.stories.tsx`.
- Stretch each selected outer segment past the color edge by the distance from that edge to the dashed ring. Carry the fill, highlight and outline continuously to the new edge without a dividing line.
- Keep the dashed ring, labels, adjacent segments and inner rings fixed. Restore the normal edge on deselection.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` gains continuous outward emphasis for selected outer aromas in live and read-only views.

## Impact

The shared AromaCircle renderer, production Storybook coverage and wheel checks change together. Reuse existing design tokens and versioned colors. No changes to stored tastings, APIs or dependencies.

**Parallel implementation.** No hard prerequisites are known. This change owns sector geometry in `frontend/components/degustation/aroma-circle/AromaCircle.tsx` and corresponding stories and browser assertions. Serialize overlapping edits with `add-optional-aroma-intensity`, which owns gesture handling, and `add-tasting-profile-views`, which owns view switching and transition endpoints. Both can consume unchanged selection IDs. Coordinate shared fixture and baseline edits before integration.
