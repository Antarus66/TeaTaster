# Make the Citrus 3D mesh optional

## Why

The connecting surface can obscure the individual petals in a multi-infusion tasting. Viewers want to see the petals first and reveal the surface when comparing layers.

## What Changes

- Start each Citrus profile workspace with the 3D mesh off.
- Add a localized Mesh checkbox after Names and Infusions in the right-aligned group on the bottom toolbar. It controls the connecting surface in the overview and the segment mesh when tracing an aroma.
- Use the approved right-aligned revision of Storybook story `tea-views-citrus-mesh--inline-checkbox` as the visual reference. Preserve the existing petals, contours, markers and aroma trace when the mesh is hidden.

## Capabilities

### Modified Capabilities

- `tasting-profiles` makes the existing Orange peel 3D mesh conditional and specifies its independent display control.

## Impact

The frontend design system owns the checkbox group, profile scene and Citrus painter. The live tasting, owner review and authorized public review share this presentation. The change needs a local display setting, localized labels and permanent Storybook and gateway coverage. Tasting records and API payloads retain their existing formats.
