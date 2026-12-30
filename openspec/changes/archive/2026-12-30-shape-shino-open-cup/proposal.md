# Proposal

## Why

Shino’s rounded top and repeated bulges can make the clay look coiled. When tastes cluster on one side, a nearly circular wall also hides which direction the infusion leans. An open cup gives the viewer a recognizable piece of teaware whose outline carries that information.

## What Changes

- Adopt **E · Open cup**, approved revision 1 of Storybook `tea-views-shino-contours--e`. See the [design and captured views](design.md#selected-design).
- Replace the domed top with a slightly flared, rolled lip that follows the last drawable infusion. Show the inside of the vessel as the viewer tilts it.
- Join the measured contours with one smooth, opaque wall. Let nearby tastes share a soft shoulder and pull the clay inward across empty sectors. Keep a fine fired edge at each measured level.
- Retain the warm crackle glaze, iron freckles at the actual taste points and matching wheel saucer. Use the same form for live, saved and authorized shared tastings and for the gallery’s fixed example.
- Keep the existing Shino edition, Full wheel, Painted Petals, controls and inspection behavior. The study’s comparison tabs and sample picker stay in Storybook.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` replaces the fluted, closed silhouette in Shino Painted Petals and Shino Kiln freckles with the directional open vessel, including sparse data and inspection through rotation.
- `tasting-styles` specifies the same open rim and contours in the Shino gallery preview.

## Impact

The design system owns this change in `frontend/src/design-system/wheels/designs/Shino/profile/kiln/`. Reuse the shared profile geometry, projection, scene, panel, controls, gallery and tokens. Preserve the renderer entry points, pinned coordinates and inspection contracts. No backend, API, saved data, edition, dependency or feature flag changes are needed.

**Parallel implementation.** No known hard prerequisite. Geometry and its tests can start independently of the gallery and page examples. The rim, interior shading and visibility checks share one mesh contract and should land together. This change owns Shino’s 3D renderer, its tests, the Shino story examples and their catalog links. Coordinate shared `ProfileScene` stories and `tasting-profiles` edits with `add-sea-of-mist-profiles` and `add-taste-profile-infusion-controls`. The latter owns the 2D controls and profile links already on upstream main. Preserve those additions when reconciling `frontend/stories/wheelCatalog/data/editions.ts` and `frontend/.storybook/wheels/originals.*` with the catalog maintained by `organize-wheel-design-catalog`. Serialize changes to those files and derive counts from the combined catalog.
