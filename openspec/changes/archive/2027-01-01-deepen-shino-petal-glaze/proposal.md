# Deepen the Shino petal glaze

## Why

Pale Shino petals blend into the warm clay, especially in the almond and honey sectors. A deeper translucent wash makes each direction easier to follow while leaving the iron dots as the measured endpoints.

## What Changes

- Use the selected **A · Mineral wash**, revision 1, Storybook ID `tea-views-shino-petal-glaze--a`. Keep the soft edges, clear center, richer color through each petal and visible crackle underneath.
- Reduce color buildup in All infusions. Keep the existing dots, hit targets, aroma hues, labels, saved measurements and selection behavior.
- Use this finish wherever the shared Shino 2D painter already runs. Keep Full wheel, Kiln freckles 3D and other designs unchanged. The comparison checkbox belongs only to the study.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` — Refine Shino Painted Petals to distinguish the colored glaze from the ceramic and preserve the original marks.

## Impact

The frontend design system owns the change under `frontend/src/design-system/wheels/designs/Shino/profile/`. The existing `ProfileSurface` and `usePaintedPetals` contracts serve ProfileScene, history stills and gallery previews. No backend, API, storage, dependency, token or published palette changes are needed. Compare permanent Storybook coverage and the gateway journeys against the [approved renders](design.md#selected-design).

**Parallel implementation.** No hard prerequisites are known. This change owns the Shino 2D pigment, its tests and the Mineral wash story handoff. The infusion column in `add-taste-profile-infusion-controls`, saved cards in `add-tasting-history-profiles` and 3D traces in `trace-consecutive-aromas-in-3d` can proceed independently on their existing interfaces. Coordinate edits to ProfileScene stories and the Shino catalog row with `standardize-dian-hong-showcase` and `organize-wheel-design-catalog`. They retain ownership of the sample and index structure. Serialize edits to shared story files, destination lists and counts, then verify the combined catalog.
