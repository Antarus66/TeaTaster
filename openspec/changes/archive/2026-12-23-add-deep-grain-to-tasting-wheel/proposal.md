# Proposal

## Why

The colored bands hide much of the paper fibre that gives the tasting page its character. Stronger grain makes the wheel feel printed on the same sheet while preserving the colors people use to recognize aromas.

## What Changes

- Adopt **C · Deep grain**, revision 1, Storybook `pages-prototypes-wheel-paper--c`. Blend two aligned copies of the shared page tile into the colored annulus of live, saved and public wheels.
- Keep the existing segment colors, opacity, labels, emphasis, center, page background and hit targets. Keep the lighter preference documented for future review without adding a setting.
- Establish the shared design-system treatment first. Verify permanent desktop and phone stories against the [approved captures](design.md) in both languages before retiring the prototype.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` — require consistent paper grain on interactive and read-only wheels while preserving version-specific artwork and behavior.

## Impact

Frontend only. No changes to data, catalog versions, APIs, dependencies or persistence.

**Parallel implementation.** No known prerequisite change. This change owns the decorative treatment in `frontend/design-system/paper/`, its use in `AromaCircle.module.css`, and texture checks. Shared styling can start independently against the existing tile and SVG. `add-optional-aroma-intensity` owns gestures and intensity UI. `add-tasting-profile-views` owns view switching and profile layouts. Serialize any overlapping edits to AromaCircle, LiveTasting and Review stories, and affected board references with those changes. Keep this delta additive and check all three together when integrated.
