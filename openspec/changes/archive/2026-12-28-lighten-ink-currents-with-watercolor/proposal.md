# Proposal

## Why

Ink currents adds dark green lines and shadows even to pale aromas. Overlapping infusions make the center look heavy and obscure the relationship between each ribbon and its colored tip.

## What Changes

- Adopt **A · Watercolor** from `pages-prototypes-ink-currents--a`. In **2D Taste profile, revision 1**, broad translucent ribbons fade toward the center in each aroma’s own color. Coincident tips share the wash while every observation remains inspectable.
- In **3D Brush wakes, revision 2**, lift those ribbons into their recorded infusion layers. Keep the light edges and aroma color through tilt, rotation and a reversed transition. See the [approved desktop and phone examples](design.md#selected-design).
- Use this treatment only where the existing `brush` style renders these two views, including their Spring Mist previews. Preserve Full wheel, Ripple pools, all other styles, versioned colors, measurements, controls and access rules.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` gains the Watercolor appearance and continuity requirements for Ink currents and Brush wakes. The existing `tasting-styles` rules for gallery behavior and sample isolation continue to apply.

## Impact

The frontend design system owns the shared profile painter. Live tasting, eligible pinned reviews and gallery previews consume it through existing interfaces. Verify permanent Storybook examples and gateway journeys before retiring the study. No change to public component props, APIs, saved data, wheel editions, feature flags, dependencies or theme tokens is needed.

**Parallel implementation.** Brush painting and unit tests can start independently. Integration requires the separation owned by `replace-ripple-pools`. Verify that Ripple pools has its own flat renderer and sample path before changing the Ink currents stills. That change owns the shared-profile contract update in both specifications. Sync it before this change.

Watercolor owns the brush branch in `frontend/src/design-system/profile/`, its tests, brush examples and six localized profile and tower images. Serialize edits to `projection/paint.ts`, `styles/surfaces.ts`, profile stories, component documentation and shared browser tests with the respective owners of `replace-ripple-pools`, `add-glazed-cup-profiles` and `add-taste-evolution-guidance`. Their other artwork and guidance stay independent.
