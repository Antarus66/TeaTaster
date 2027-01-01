# Trace one aroma through consecutive infusions in 3D

## Why

When several infusions share an aroma, the viewer has to compare separate marks to follow its strength. A fine line can show where the aroma continues, while a break shows exactly where the tasting stops recording it.

## What Changes

- Use the selected **A · Fine lines, revision 2** (`pages-prototypes-aroma-links--a`). In Taste evolution 3D, draw a thin straight line in the wheel's own colors only while the viewer traces one aroma across all infusions of a tracked tasting.
- Join two occurrences of that aroma only when their actual infusion numbers are consecutive. Keep isolated marks visible and resume the line only at another consecutive pair. For Lemon in 1, 2, 5 and 6, draw only 1–2 and 5–6.
- Clear the lines when the trace ends or the viewer inspects one infusion or cell. Leave the ordinary overview, other aromas, 2D views and untracked tastings free of these lines. Use the existing trace controls.
- Follow the design, collection and aroma selections pinned to the tasting. A renamed wheel, a new default or a later publication must leave the saved trace intact. Preserve measured marks, inspection and the accessible table in live, owner and authorized public views.
- Compare permanent Storybook stories with the approved desktop and phone captures. Check the same design on different compatible collections and verify the affected gateway journeys.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` gains a conditional 3D connection between consecutive occurrences of the traced outer aroma.

## Impact

The [wheel catalog](../../../frontend/src/design-system/wheels/README.md) already separates a named wheel from its design and collection. Use the existing publication resolver and scene. The shared profile model pairs measured points by infusion number and published selection ID. The design system resolves ink for the displayed artwork and paints one fine line per pair.

Keep the registry metadata-only. Reuse existing designs, selection controls, component APIs, picker behavior and access rules. This change needs no new wheel, catalog row, vocabulary mapping, publication, backend, API, storage, flag or package change.

**Parallel implementation.** The wheel consolidation, named publications and vocabulary work are already present in `d41d9aef`. No prerequisite change remains. Verify pairing and the shared rendering contract first. Design-specific work in separate directories can then proceed independently. Coordinate shared projection and story edits with `add-sea-of-mist-profiles` and stage reuse with `add-tasting-history-profiles`. Keep history previews in 2D and coordinate overlapping panel tests with `refine-tasting-scroll-panels`.
